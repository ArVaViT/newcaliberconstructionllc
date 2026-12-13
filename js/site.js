// New Caliber Construction site script. No dependencies.

// URL of the Cloudflare Worker in ./worker (no trailing slash), for example
// "https://new-caliber-api.example.workers.dev". While it is empty the contact
// form falls back to opening the visitor's email app, and the reviews section
// keeps the highlights written into the page.
const API_BASE = "";

const BUSINESS_EMAIL = "Newcaliberco@gmail.com";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function setupHeader() {
  const header = $(".site-header");
  if (!header) return;
  const toggle = $(".nav-toggle", header);
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const close = () => {
    header.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  };
  toggle?.addEventListener("click", () => {
    const open = header.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$(".site-nav a", header).forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => e.key === "Escape" && close());
}

function setupReveal() {
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );
  $$(".section-head, .pillar, .service, .steps li, .split > *, .gallery button").forEach((el) => {
    el.classList.add("reveal");
    io.observe(el);
  });
}

// ---------- Reviews ----------

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function starString(n) {
  const full = Math.round(Number(n) || 0);
  return "★".repeat(full) + "☆".repeat(Math.max(0, 5 - full));
}

function reviewCard(r) {
  const name = r.author || "Google user";
  const initial = esc(name.trim().charAt(0).toUpperCase() || "G");
  const who = r.authorUrl
    ? `<a href="${esc(r.authorUrl)}" target="_blank" rel="noopener">${esc(name)}</a>`
    : `<strong>${esc(name)}</strong>`;
  const paras = esc(r.text || "")
    .split(/\n+/)
    .filter(Boolean)
    .map((p) => `<p>${p}</p>`)
    .join("");
  return `<figure class="review">
    <span class="stars" role="img" aria-label="${Number(r.rating) || 5} out of 5 stars">${starString(r.rating)}</span>
    <blockquote class="clamp">${paras}</blockquote>
    <figcaption><span class="avatar" aria-hidden="true">${initial}</span><span>${who}<small>${esc(r.when || "Google review")}</small></span></figcaption>
  </figure>`;
}

async function loadLiveReviews() {
  const track = $("#review-track");
  if (!track || !API_BASE) return;
  try {
    const res = await fetch(`${API_BASE}/reviews`, { headers: { Accept: "application/json" } });
    if (!res.ok) return;
    const data = await res.json();
    if (!Array.isArray(data.reviews) || data.reviews.length === 0) return;
    track.innerHTML = data.reviews.map(reviewCard).join("");
    if (data.rating) $$("[data-rating]").forEach((el) => (el.textContent = Number(data.rating).toFixed(1)));
    if (data.count) $$("[data-review-count]").forEach((el) => (el.textContent = data.count));
    const attr = $("#review-attribution");
    if (attr) attr.textContent = "Reviews from Google Maps.";
  } catch {
    // Keep the highlights already in the page.
  }
}

function setupTrackNav() {
  const track = $("#review-track");
  if (!track) return;
  $$("[data-track]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const dir = btn.dataset.track === "next" ? 1 : -1;
      const card = $(".review", track);
      const step = card ? card.getBoundingClientRect().width + 18 : track.clientWidth * 0.8;
      track.scrollBy({ left: dir * step, behavior: "smooth" });
    })
  );
}

// ---------- Gallery lightbox ----------

function setupGallery() {
  const dialog = $("#lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const img = $("img", dialog);
  const caption = $("p", dialog);
  $$(".gallery button").forEach((btn) =>
    btn.addEventListener("click", () => {
      const thumb = $("img", btn);
      img.src = btn.dataset.full || thumb.currentSrc || thumb.src;
      img.alt = thumb.alt;
      caption.textContent = thumb.alt;
      dialog.showModal();
    })
  );
  $(".lb-close", dialog).addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
}

// ---------- Contact form ----------

function setupContactForm() {
  const form = $("#contact-form");
  if (!form) return;
  const status = $(".form-status", form);
  const button = $("button[type=submit]", form);
  const started = Date.now();

  const setStatus = (msg, kind) => {
    status.textContent = msg;
    status.className = `form-status ${kind || ""}`;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      message: String(data.get("message") || "").trim(),
      company: String(data.get("company") || ""), // honeypot, people leave it empty
      elapsed: Date.now() - started,
      page: location.pathname,
    };

    if (!API_BASE) {
      const subject = `Website inquiry from ${payload.name}`;
      const body = `${payload.message}\n\n${payload.name}\n${payload.email}`;
      location.href = `mailto:${BUSINESS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus("Your email app should open with your message ready to send.", "ok");
      return;
    }

    button.disabled = true;
    const label = button.textContent;
    button.textContent = "Sending…";
    setStatus("");
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) throw new Error(out.error || "Something went wrong.");
      form.innerHTML = `<div class="form-done" role="status">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3 3 6-6.5"/></svg>
        <h3>Thank you, ${esc(payload.name.split(" ")[0])}!</h3>
        <p>Your message is on its way. We usually reply within one business day.</p>
      </div>`;
    } catch (err) {
      setStatus(`${err.message} Please call (317) 518-5087 or email ${BUSINESS_EMAIL}.`, "err");
      button.disabled = false;
      button.textContent = label;
    }
  });
}

const year = $("#year");
if (year) year.textContent = new Date().getFullYear();
setupHeader();
setupReveal();
setupTrackNav();
loadLiveReviews();
setupGallery();
setupContactForm();
