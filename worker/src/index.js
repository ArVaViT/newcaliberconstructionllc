// New Caliber Construction API: a Cloudflare Worker with two routes.
//
//   POST /contact  sends the website's contact form to the business by email (Resend)
//   GET  /reviews  returns the business's Google rating and latest reviews (Places API),
//                  cached for a day so the free tiers are never exceeded
//
// Configuration lives in wrangler.toml (vars) and in secrets:
//   wrangler secret put RESEND_API_KEY
//   wrangler secret put GOOGLE_PLACES_API_KEY   (optional, only for /reviews)

const MAX = { name: 100, email: 200, message: 5000 };
const EMAIL_RE = /^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[a-z]{2,}$/i;
const REVIEWS_TTL_SECONDS = 24 * 60 * 60;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const allowed = allowedOrigin(origin, env);
    const cors = {
      "Access-Control-Allow-Origin": allowed || "null",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    let res;
    if (url.pathname === "/contact" && request.method === "POST") {
      res = allowed ? await contact(request, env) : json({ ok: false, error: "Origin not allowed." }, 403);
    } else if (url.pathname === "/reviews" && request.method === "GET") {
      res = await reviews(env, ctx);
    } else if (url.pathname === "/" && request.method === "GET") {
      res = json({ ok: true, service: "new-caliber-api" });
    } else {
      res = json({ ok: false, error: "Not found." }, 404);
    }

    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(cors)) out.headers.set(k, v);
    return out;
  },
};

function allowedOrigin(origin, env) {
  const list = String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return list.includes(origin) ? origin : "";
}

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ---------- POST /contact ----------

async function contact(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }

  // Bots fill the hidden "company" field or submit within a second of the page
  // loading. Pretend it worked so they don't retry.
  if (body.company || (typeof body.elapsed === "number" && body.elapsed < 1500)) {
    return json({ ok: true });
  }

  if (env.CONTACT_LIMITER) {
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const { success } = await env.CONTACT_LIMITER.limit({ key: ip });
    if (!success) return json({ ok: false, error: "Too many messages. Please try again in a minute." }, 429);
  }

  const name = String(body.name || "").trim().replace(/\s+/g, " ");
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();
  const page = String(body.page || "").slice(0, 200);

  if (!name || name.length > MAX.name) return json({ ok: false, error: "Please enter your name." }, 400);
  if (!EMAIL_RE.test(email) || email.length > MAX.email)
    return json({ ok: false, error: "Please enter a valid email address." }, 400);
  if (!message || message.length > MAX.message)
    return json({ ok: false, error: "Please enter a message (up to 5,000 characters)." }, 400);

  if (!env.RESEND_API_KEY || !env.MAIL_TO || !env.MAIL_FROM) {
    console.error("contact: RESEND_API_KEY, MAIL_TO or MAIL_FROM is not configured");
    return json({ ok: false, error: "The form is not set up yet." }, 503);
  }

  const subject = `New website inquiry from ${name}`;
  const text = `${message}\n\n---\nName: ${name}\nEmail: ${email}\nSent from: ${page || "website"}\n\nReply to this email to answer ${name} directly.`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1c1b18">
    <p style="white-space:pre-wrap;margin:0 0 20px">${escapeHtml(message)}</p>
    <hr style="border:0;border-top:1px solid #ddd">
    <p style="margin:12px 0 0"><strong>Name:</strong> ${escapeHtml(name)}<br>
    <strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a><br>
    <strong>Sent from:</strong> ${escapeHtml(page || "website")}</p>
    <p style="color:#666;font-size:13px">Reply to this email to answer ${escapeHtml(name)} directly.</p>
  </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: env.MAIL_TO.split(",").map((s) => s.trim()),
      reply_to: email,
      subject,
      text,
      html,
    }),
  });

  if (!res.ok) {
    console.error("contact: Resend returned", res.status, await res.text());
    return json({ ok: false, error: "We couldn't send your message." }, 502);
  }
  return json({ ok: true });
}

// ---------- GET /reviews ----------

async function reviews(env, ctx) {
  if (!env.GOOGLE_PLACES_API_KEY || !env.GOOGLE_PLACE_ID) {
    return json({ ok: false, error: "Reviews are not configured." }, 503);
  }

  const cache = caches.default;
  const cacheKey = new Request(`https://cache.internal/reviews/${env.GOOGLE_PLACE_ID}`);
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(env.GOOGLE_PLACE_ID)}`, {
    headers: {
      "X-Goog-Api-Key": env.GOOGLE_PLACES_API_KEY,
      "X-Goog-FieldMask": "rating,userRatingCount,reviews,googleMapsUri",
    },
  });
  if (!res.ok) {
    console.error("reviews: Places API returned", res.status, await res.text());
    return json({ ok: false, error: "Reviews are unavailable." }, 502);
  }
  const place = await res.json();
  const body = {
    ok: true,
    rating: place.rating ?? null,
    count: place.userRatingCount ?? null,
    url: place.googleMapsUri ?? null,
    reviews: (place.reviews || [])
      .filter((r) => (r.rating ?? 0) >= 4 && (r.originalText?.text || r.text?.text))
      .map((r) => ({
        author: r.authorAttribution?.displayName || "Google user",
        authorUrl: r.authorAttribution?.uri || null,
        rating: r.rating,
        when: r.relativePublishTimeDescription || "",
        text: r.originalText?.text || r.text?.text || "",
      })),
  };

  const out = json(body, 200, { "Cache-Control": `public, max-age=${REVIEWS_TTL_SECONDS}` });
  ctx.waitUntil(cache.put(cacheKey, out.clone()));
  return out;
}
