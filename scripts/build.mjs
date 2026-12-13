// Generates the site's HTML pages from the content below.
//
//   node scripts/build.mjs
//
// The generated .html files are committed, so the hosts (Vercel, GitHub Pages)
// serve the repository as is with no build step. Edit text here, run the
// script, commit both.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.new-caliber.com";
const PHONE = "(317) 518-5087";
const PHONE_HREF = "tel:+13175185087";
const EMAIL = "info@new-caliber.com";
const FACEBOOK = "https://www.facebook.com/p/New-Caliber-Construction-LLC-61567336062261/";
const INSTAGRAM = "https://www.instagram.com/newcaliber/";
const GOOGLE_PROFILE = "https://www.google.com/maps?cid=2299181538685069670";
const GOOGLE_WRITE_REVIEW = "https://search.google.com/local/writereview?placeid=ChIJo9QBDpFKkggRZql1h21V6B8";
const REVIEW_COUNT = 17;
const RATING = "5.0";
const CITIES = ["Noblesville", "Carmel", "Fishers", "Westfield", "Zionsville", "Indianapolis"];
const AREA = "Noblesville, Carmel, Fishers, Westfield, Zionsville, Indianapolis and the rest of Central Indiana";

// ---------- Icons ----------

const icon = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg>',
  google: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" opacity=".9"/><path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" opacity=".75"/><path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14z" opacity=".6"/><path d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1z" opacity=".85"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  left: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  right: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  menu: '<svg class="open-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg><svg class="close-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};

// ---------- Images ----------

// base: path without extension, e.g. "img/renovation/kr/03". Uses the files
// scripts/optimize-images.mjs makes: base-480/-768/-1024.avif and base.webp.
const WIDTHS = [480, 768, 1024];
const avifSet = (base) => WIDTHS.map((w) => `${base}-${w}.avif ${w}w`).join(", ");

function pic(base, alt, { sizes = "100vw", eager = false, cls = "" } = {}) {
  if (!existsSync(join(ROOT, `${base}-480.avif`))) throw new Error(`Missing ${base}-480.avif: run npm run images in scripts/`);
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  const klass = cls ? ` class="${cls}"` : "";
  return `<picture><source type="image/avif" srcset="${avifSet(base)}" sizes="${sizes}"><img src="${base}.webp" alt="${alt}" width="1024" height="768"${klass} ${load}></picture>`;
}

// ---------- Content ----------

const SERVICES = [
  {
    slug: "kitchen-remodeling",
    oldSlug: "kr",
    og: "kitchen",
    name: "Kitchen remodeling",
    short: "Cabinets, counters, islands and layouts",
    card: "img/renovation/kr/03",
    hero: "img/renovation/kr/main",
    title: "Kitchen Remodeling in Noblesville & Carmel, IN",
    description:
      "Kitchen remodeling in Noblesville, Carmel, Fishers and Westfield by New Caliber Construction: new layouts, cabinets, islands, countertops and lighting. Free estimates.",
    lead: "From a fresh coat on the cabinets to a brand-new layout with an island, we handle the whole kitchen: design, demolition, plumbing, electrical, cabinets, counters, tile and trim.",
    includes: [
      "New layouts, islands and open-concept conversions",
      "Cabinet installation, painting and crown moulding to the ceiling",
      "Countertops, backsplash tile and lighting",
      "Plumbing, electrical and appliance installation",
      "Flooring and trim to finish the room",
    ],
    gallery: ["02", "03", "04", "05", "06"],
    galleryDir: "img/renovation/kr",
  },
  {
    slug: "bathroom-remodeling",
    oldSlug: "br",
    og: "bathroom",
    name: "Bathroom remodeling",
    short: "Primary suites, guest baths and showers",
    card: "img/renovation/br/02",
    hero: "img/renovation/br/main",
    title: "Bathroom Remodeling in Noblesville & Carmel, IN",
    description:
      "Bathroom remodeling in Noblesville, Carmel, Fishers and Westfield by New Caliber Construction: primary suites, guest baths, tile showers, vanities and tubs. Free estimates.",
    lead: "Primary suites, guest baths and basement bathrooms. We take the room down to the studs when it needs it, and finish it with tile, vanities and fixtures that last.",
    includes: [
      "Primary bathroom suites and new bathrooms",
      "Walk-in tile showers and freestanding tubs",
      "Vanities, mirrors, lighting and fixtures",
      "Plumbing and waterproofing done right",
      "Tile floors and walls",
    ],
    gallery: ["01", "02", "03", "04", "05", "06"],
    galleryDir: "img/renovation/br",
  },
  {
    slug: "home-additions",
    oldSlug: "ai",
    og: "home",
    name: "Home additions",
    short: "Family rooms, suites and conversions",
    card: "img/amenities/03",
    hero: "img/hero/main",
    title: "Home Additions in Noblesville & Carmel, IN",
    description:
      "Home additions and conversions in Noblesville, Carmel, Fishers and Westfield by New Caliber Construction: family rooms, primary suites, mudrooms and garage conversions. Free estimates.",
    lead: "Need more room without moving? We add family rooms and primary suites, and turn garages and unused space into mudrooms, laundry rooms and pantries.",
    includes: [
      "Family room and primary suite additions",
      "Garage conversions to mudrooms, laundry rooms and pantries",
      "Moving walls and opening up floor plans",
      "Gazebos and outdoor living spaces",
      "Plans drawn with you before we build",
    ],
  },
  {
    slug: "basement-finishing",
    oldSlug: "lrr",
    og: "basement",
    name: "Basement finishing",
    short: "Family rooms, baths and guest space",
    card: "img/amenities/04",
    hero: "img/amenities/04",
    title: "Basement Finishing in Noblesville & Carmel, IN",
    description:
      "Basement finishing and remodeling in Noblesville, Carmel, Fishers and Westfield by New Caliber Construction: family rooms, bathrooms, guest suites and storage. Free estimates.",
    lead: "Turn an unfinished or dated basement into the most used room in the house: a family room, a guest suite, a home gym or an extra bathroom.",
    includes: [
      "Framing, drywall and ceilings",
      "Basement bathrooms and wet bars",
      "Family rooms, guest suites and offices",
      "Lighting, electrical and flooring",
      "Updates to existing finished basements",
    ],
  },
  {
    slug: "flooring",
    oldSlug: "rtof",
    og: "flooring",
    name: "Flooring",
    short: "Hardwood, tile, vinyl plank and stairs",
    card: "img/amenities/06",
    hero: "img/amenities/06",
    title: "Flooring Installation in Noblesville & Carmel, IN",
    description:
      "Flooring replacement and installation in Noblesville, Carmel, Fishers and Westfield by New Caliber Construction: hardwood, tile, luxury vinyl plank and stairs. Free estimates.",
    lead: "New floors change the whole house. We install hardwood, tile and luxury vinyl plank, and turn carpeted stairs into wood stairs with new railings.",
    includes: [
      "Hardwood and engineered wood",
      "Luxury vinyl plank",
      "Tile floors",
      "Carpet-to-wood stair conversions and new railings",
      "Trim and baseboards",
    ],
  },
  {
    slug: "custom-finishes",
    oldSlug: "other",
    og: "finishes",
    name: "Custom finishes",
    short: "Trim, shiplap, shelving and stonework",
    card: "img/amenities/05",
    hero: "img/renovation/ade/06",
    title: "Custom Trim & Decorative Finishes in Noblesville, IN",
    description:
      "Decorative finishes by New Caliber Construction in Noblesville, Carmel and Fishers: accent walls, shiplap, wall frames, floating shelves, stonework, columns and fireplace mantels.",
    lead: "The details that make a room feel finished: accent walls, shiplap, wall frames, floating shelves, stone and columns, and fireplace mantels.",
    includes: [
      "Accent walls, shiplap and wall frames",
      "Crown moulding, trim and wainscoting",
      "Floating and built-in shelves",
      "Stone veneer and columns",
      "Fireplace mantels and surrounds",
    ],
    gallery: ["01", "02", "03", "04", "05", "06"],
    galleryDir: "img/renovation/ade",
  },
];

// Short excerpts from the business's Google reviews. When the Cloudflare Worker
// is configured (API_BASE in js/site.js), the page swaps these for the live
// reviews from Google.
const REVIEW_HIGHLIGHTS = [
  { author: "Julie M.", text: "Eugene is an excellent communicator. He always showed up as scheduled, on time.", when: "Two bathroom remodels" },
  { author: "Kristen F.", text: "He is honest, trustworthy and the absolute best contractor out there.", when: "Basement, laundry and primary bath" },
  { author: "Allison E.", text: "The team was respectful and everything came out beautifully.", when: "Kitchen and mudroom" },
  { author: "Kimberly R.", text: "We never had an ounce of concern that they would not deliver as promised.", when: "Kitchens and bathrooms since 2015" },
  { author: "Roland H.", text: "All their work is done with extreme precision and in a timely manner.", when: "Client for over 12 years" },
  { author: "Jennifer H.", text: "I know I can always count on a high level of execution.", when: "Interior designer" },
  { author: "Roger T.", text: "Complete renovation of the inside and exterior of our house in Carmel.", when: "Whole-home renovation" },
  { author: "Bryan K.", text: "Experienced and knowledgeable with residential construction.", when: "Longtime customer" },
];

// Questions people ask before they hire a contractor. Shown on the home page
// and marked up as an FAQPage, the format search engines and AI assistants
// quote answers from. Keep every answer true and plain.
const FAQ = [
  {
    q: "What areas does New Caliber Construction serve?",
    a: `We are based in Noblesville, Indiana, and work in ${AREA}.`,
  },
  {
    q: "Do you give free estimates?",
    a: `Yes. We visit your home, listen to what you want and give you an honest, detailed price at no cost. Call or text ${PHONE} or send us a message, and we reply within one business day.`,
  },
  {
    q: "What kinds of projects do you do?",
    a: "Whole-home remodeling, kitchen and bathroom remodels, basement finishing, flooring, custom trim and finishes, home additions, garage conversions and new home construction.",
  },
  {
    q: "Do you handle permits, inspections and subcontractors?",
    a: "Yes. As a full-service general contractor we plan the work, coordinate permits and inspections and schedule every trade, including plumbing and electrical, so you have one point of contact from start to finish.",
  },
  {
    q: "How long has New Caliber Construction been in business?",
    a: "We have been remodeling homes in Central Indiana since 2009. Many of our clients have worked with us for ten years or more, and much of our work comes from their referrals.",
  },
  {
    q: "Who will I work with?",
    a: "Eugene, the owner, is your point of contact from the first walkthrough to the final punch list. He helps you draw up the plans and makes sure the finished work is something you are proud of.",
  },
  {
    q: "What do clients say about New Caliber Construction?",
    a: `We are rated ${RATING} out of 5 on Google from ${REVIEW_COUNT} reviews. Clients mention clear communication, showing up on time, a clean job site and precise, lasting work.`,
  },
];

const faqLd = () => ({
  "@type": "FAQPage",
  mainEntity: FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

const serviceLd = (s) => [
  {
    "@type": "Service",
    "@id": `${pageUrl(s.slug)}#service`,
    name: `${s.name} in Noblesville, Carmel and Central Indiana`,
    serviceType: s.name,
    description: s.description,
    url: pageUrl(s.slug),
    image: `${SITE}/img/og/${s.og}.jpg`,
    provider: { "@id": `${SITE}/#business` },
    areaServed: CITIES.map((name) => ({ "@type": "City", name: `${name}, IN` })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: s.name,
      itemListElement: s.includes.map((i) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: i } })),
    },
  },
  {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: s.name, item: pageUrl(s.slug) },
    ],
  },
];

function faqSection() {
  return `<section class="section" id="faq" aria-labelledby="faq-title">
    <div class="wrap split faq-split">
      <div class="section-head">
        <span class="eyebrow">Questions</span>
        <h2 id="faq-title">Frequently asked questions</h2>
        <p class="lead">Still wondering about something? Call or text <a href="${PHONE_HREF}">${PHONE}</a>.</p>
      </div>
      <div class="faq">
        ${FAQ.map(({ q, a }) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("\n        ")}
      </div>
    </div>
  </section>`;
}

// ---------- Shared pieces ----------

// The stylesheet goes inline in every page (no extra request before the first
// paint on a phone). Its hash goes into the Content-Security-Policy in vercel.json.
const CSS = minifyCss(readFileSync(join(ROOT, "css/site.css"), "utf8")).replaceAll("../fonts/", "fonts/");
const CSS_HASH = `sha256-${createHash("sha256").update(CSS).digest("base64")}`;

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,>])\s*/g, "$1")
    .replace(/:\s+/g, ":")
    .replace(/;}/g, "}")
    .trim();
}

const pageUrl = (slug) => `${SITE}/${slug}`;

const BUSINESS = {
  "@type": "GeneralContractor",
  "@id": `${SITE}/#business`,
  name: "New Caliber Construction LLC",
  alternateName: "New Caliber Construction",
  url: `${SITE}/`,
  logo: `${SITE}/img/icon-512.png`,
  image: `${SITE}/img/og/home.jpg`,
  telephone: "+1-317-518-5087",
  email: EMAIL,
  foundingDate: "2009",
  description:
    "Full-service general contractor in Noblesville, Indiana: whole-home remodeling, kitchens, bathrooms, basements, flooring, home additions and new home construction for Central Indiana since 2009.",
  address: { "@type": "PostalAddress", addressLocality: "Noblesville", addressRegion: "IN", postalCode: "46062", addressCountry: "US" },
  areaServed: CITIES.map((name) => ({ "@type": "City", name: `${name}, IN` })),
  hasMap: GOOGLE_PROFILE,
  sameAs: [FACEBOOK, INSTAGRAM, GOOGLE_PROFILE],
  aggregateRating: { "@type": "AggregateRating", ratingValue: RATING, reviewCount: REVIEW_COUNT, bestRating: "5" },
  knowsAbout: ["Home remodeling", "Kitchen remodeling", "Bathroom remodeling", "Basement finishing", "Home additions", "New home construction", "Flooring installation", "Custom trim and finishes"],
};

const WEBSITE = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: `${SITE}/`,
  name: "New Caliber Construction",
  publisher: { "@id": BUSINESS["@id"] },
};

function head({ title, description, slug = "", og = "home", preload, ld = [] }) {
  const url = pageUrl(slug);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      BUSINESS,
      WEBSITE,
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: { "@id": WEBSITE["@id"] },
        about: { "@id": BUSINESS["@id"] },
        primaryImageOfPage: `${SITE}/img/og/${og}.jpg`,
        inLanguage: "en-US",
      },
      ...ld,
    ],
  };
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <link rel="preload" href="fonts/BodoniSvtyTwoITCTT-Book.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="fonts/SourceSansPro-Regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" as="image" type="image/avif" imagesrcset="${avifSet(preload)}" imagesizes="100vw" fetchpriority="high">
  <style>${CSS}</style>
  <link rel="icon" href="favicon.ico" sizes="48x48">
  <link rel="icon" href="img/logo-title.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="apple-touch-icon.png">
  <link rel="manifest" href="site.webmanifest">
  <meta name="theme-color" content="#1c1b18">
  <meta name="geo.region" content="US-IN">
  <meta name="geo.placename" content="Noblesville">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_US">
  <meta property="og:site_name" content="New Caliber Construction">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${SITE}/img/og/${og}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${JSON.stringify(graph)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
`;
}

function header(home) {
  const p = home ? "" : "./";
  return `<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${home ? "#top" : "./"}" aria-label="New Caliber Construction, home"><img src="img/logo-dark.svg" alt="New Caliber Construction LLC" width="496" height="316"></a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Menu">${icon.menu}</button>
    <nav class="site-nav" id="site-nav" aria-label="Main">
      <ul>
        <li><a href="${p}#services">Services</a></li>
        <li><a href="${p}#about">About</a></li>
        <li><a href="${p}#process">How we work</a></li>
        <li><a href="${p}#reviews">Reviews</a></li>
        <li><a href="${p}#contact">Contact</a></li>
      </ul>
      <a class="btn btn-dark nav-cta" href="#contact">Free estimate</a>
    </nav>
  </div>
</header>
`;
}

function reviewsSection({ alt = true } = {}) {
  const cards = REVIEW_HIGHLIGHTS.map(
    (r) => `<figure class="review">
          <span class="stars" role="img" aria-label="5 out of 5 stars">★★★★★</span>
          <blockquote><p>“${r.text}”</p></blockquote>
          <figcaption><span class="avatar" aria-hidden="true">${r.author.charAt(0)}</span><span><strong>${r.author}</strong><small>${r.when}</small></span></figcaption>
        </figure>`
  ).join("\n        ");
  return `<section class="section${alt ? " alt" : ""}" id="reviews" aria-labelledby="reviews-title">
    <div class="wrap">
      <div class="reviews-head section-head">
        <div>
          <span class="eyebrow">Reviews</span>
          <h2 id="reviews-title">What our clients say</h2>
          <div class="rating-badge">
            <span class="score" data-rating>${RATING}</span>
            <span><span class="stars" aria-hidden="true">★★★★★</span><small>from <span data-review-count>${REVIEW_COUNT}</span> reviews on Google</small></span>
          </div>
        </div>
        <div>
          <p class="lead">Worked with us? A review helps your neighbors find a contractor they can trust, and it means a lot to our small team.</p>
          <div class="review-actions">
            <a class="btn btn-gold" href="${GOOGLE_WRITE_REVIEW}" target="_blank" rel="noopener">${icon.pencil}Leave a Google review</a>
            <a class="btn btn-ghost" href="${GOOGLE_PROFILE}" target="_blank" rel="noopener">${icon.google}Read all reviews</a>
          </div>
        </div>
      </div>
      <div class="review-track" id="review-track" tabindex="0" aria-label="Client reviews">
        ${cards}
      </div>
      <div class="track-nav">
        <button type="button" data-track="prev" aria-label="Previous reviews">${icon.left}</button>
        <button type="button" data-track="next" aria-label="More reviews">${icon.right}</button>
      </div>
      <p class="attribution" id="review-attribution">Excerpts from reviews on Google.</p>
    </div>
  </section>`;
}

function contactSection(heading = "Tell us about your project") {
  return `<section class="section dark" id="contact" aria-labelledby="contact-title">
    <div class="wrap contact-grid">
      <div>
        <span class="eyebrow">Free estimates</span>
        <h2 id="contact-title">${heading}</h2>
        <p class="lead">Send us a few lines about what you'd like to build or remodel and we'll get back to you within one business day. Prefer to talk? Give us a call.</p>
        <ul class="contact-list">
          <li><a href="${PHONE_HREF}">${icon.phone}<span><small>Call or text</small>${PHONE}</span></a></li>
          <li><a href="mailto:${EMAIL}">${icon.mail}<span><small>Email</small>${EMAIL}</span></a></li>
          <li><div>${icon.pin}<span><small>Based in Noblesville, IN</small>Serving Carmel, Fishers, Westfield and Central Indiana</span></div></li>
        </ul>
        <div class="socials">
          <a href="${FACEBOOK}" target="_blank" rel="noopener" aria-label="Facebook">${icon.facebook}</a>
          <a href="${INSTAGRAM}" target="_blank" rel="noopener" aria-label="Instagram">${icon.instagram}</a>
          <a href="${GOOGLE_PROFILE}" target="_blank" rel="noopener" aria-label="Google reviews">${icon.google}</a>
        </div>
      </div>
      <div class="form-card">
        <form id="contact-form" novalidate>
          <h3>Send us a message</h3>
          <p>We'll reply by email. No spam, ever.</p>
          <label class="field"><span>Name</span><input name="name" autocomplete="name" required maxlength="100"></label>
          <label class="field"><span>Email</span><input name="email" type="email" autocomplete="email" inputmode="email" required maxlength="200"></label>
          <label class="field"><span>Message</span><textarea name="message" required maxlength="5000" placeholder="What would you like to build or remodel?"></textarea></label>
          <label class="hp" aria-hidden="true">Company<input name="company" tabindex="-1" autocomplete="off"></label>
          <button class="btn btn-gold" type="submit">Send message</button>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </div>
  </section>`;
}

function footer() {
  const links = SERVICES.map((s) => `<li><a href="${s.slug}">${s.name}</a></li>`).join("");
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <img src="img/logo-light.svg" alt="New Caliber Construction LLC" width="496" height="316" loading="lazy">
        <p>Full-service general contractor for remodeling, additions and new homes in Central Indiana, serving homeowners since 2009.</p>
      </div>
      <div>
        <p class="footer-title">Services</p>
        <ul>${links}</ul>
      </div>
      <div>
        <p class="footer-title">Contact</p>
        <ul>
          <li><a href="${PHONE_HREF}">${PHONE}</a></li>
          <li><a href="mailto:${EMAIL}">${EMAIL}</a></li>
          <li>Noblesville, IN 46062</li>
          <li>Serving ${CITIES.join(", ")}</li>
          <li><a href="${FACEBOOK}" target="_blank" rel="noopener">Facebook</a> · <a href="${INSTAGRAM}" target="_blank" rel="noopener">Instagram</a> · <a href="${GOOGLE_PROFILE}" target="_blank" rel="noopener">Google</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span id="year">2026</span> New Caliber Construction LLC</span>
      <span>Site by ArVaViT</span>
    </div>
  </div>
</footer>
<div class="action-bar">
  <a class="btn btn-ghost" href="${PHONE_HREF}">${icon.phone}Call</a>
  <a class="btn btn-dark" href="#contact">Free estimate</a>
</div>
<dialog class="lightbox" id="lightbox" aria-label="Photo">
  <button class="lb-close" type="button" aria-label="Close photo">×</button>
  <picture><source type="image/avif" sizes="96vw"><img alt=""></picture>
  <p></p>
</dialog>
<script src="js/site.js" defer></script>
</body>
</html>
`;
}

// ---------- Pages ----------

function homePage() {
  const services = SERVICES.map(
    (s) => `<a class="service" href="${s.slug}">
          ${pic(s.card, "", { sizes: "(min-width: 960px) 360px, (min-width: 560px) 50vw, 100vw" })}
          <span>${s.name}<small>${s.short}</small></span>
        </a>`
  ).join("\n        ");

  return (
    head({
      title: "New Caliber Construction | General Contractor in Noblesville & Carmel, IN",
      description:
        "Full-service general contractor in Noblesville, Carmel, Fishers and Westfield, IN. Whole-home remodeling, kitchens, bathrooms, basements, home additions and new home construction since 2009. Free estimates.",
      preload: "img/hero/main",
      ld: [faqLd()],
    }) +
    header(true) +
    `<main id="main">
  <section class="hero" id="top">
    ${pic("img/hero/main", "Living room remodeled by New Caliber Construction", { eager: true })}
    <div class="wrap hero-content">
      <span class="eyebrow">General contractor · Central Indiana · Since 2009</span>
      <h1>Remodels, additions and <em>new homes</em>, built right.</h1>
      <p class="lead">New Caliber Construction is a full-service general contractor in Noblesville, Carmel, Fishers and Westfield. One team takes your project from the first sketch to the final walkthrough.</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="#contact">Get a free estimate</a>
        <a class="btn btn-ghost" href="${PHONE_HREF}">${icon.phone}${PHONE}</a>
      </div>
      <ul class="trust">
        <li><a href="#reviews"><strong>${RATING} <span class="stars" aria-hidden="true">★★★★★</span></strong>${REVIEW_COUNT} Google reviews</a></li>
        <li><strong>2009</strong>Remodeling homes since</li>
        <li><strong>Free</strong>In-home estimates</li>
        <li><strong>One team</strong>From plans to finish</li>
      </ul>
    </div>
  </section>

  <section class="section" id="what-we-do" aria-labelledby="wwd-title">
    <div class="wrap">
      <div class="section-head">
        <span class="eyebrow">What we do</span>
        <h2 id="wwd-title">One contractor for the whole job</h2>
        <p class="lead">Whether you are updating one room, remodeling the whole house or building new, we plan it, manage it and build it, so you only ever have one number to call.</p>
      </div>
      <div class="pillars">
        <article class="pillar">
          <span class="num">01</span>
          <h3>Full home remodeling</h3>
          <p>Kitchens, bathrooms, basements or every room at once. We handle everything from demolition to the last piece of trim.</p>
          <ul>
            <li>Kitchens and bathrooms</li>
            <li>Basements and living spaces</li>
            <li>Whole-home makeovers</li>
            <li>Flooring, trim and custom finishes</li>
          </ul>
        </article>
        <article class="pillar">
          <span class="num">02</span>
          <h3>General contracting</h3>
          <p>We plan the work, coordinate permits and inspections, schedule every trade and stay on top of the job until it is done right.</p>
          <ul>
            <li>Planning and honest budgets</li>
            <li>Permits and inspections</li>
            <li>Plumbing, electrical and every trade</li>
            <li>One point of contact, start to finish</li>
          </ul>
        </article>
        <article class="pillar">
          <span class="num">03</span>
          <h3>New construction</h3>
          <p>Building new or adding on? We bring the same care to new homes and additions that our clients have trusted in remodels for years.</p>
          <ul>
            <li>New custom homes</li>
            <li>Home additions and family rooms</li>
            <li>Garage, mudroom and laundry conversions</li>
            <li>Gazebos and outdoor living</li>
          </ul>
        </article>
      </div>
    </div>
  </section>

  <section class="section alt" id="services" aria-labelledby="services-title">
    <div class="wrap">
      <div class="section-head">
        <span class="eyebrow">Services</span>
        <h2 id="services-title">Remodeling services</h2>
        <p class="lead">A few of the projects we do most often. Don't see yours? Ask us. We like a challenge.</p>
      </div>
      <div class="services">
        ${services}
      </div>
    </div>
  </section>

  <section class="section" id="about" aria-labelledby="about-title">
    <div class="wrap split">
      <div>
        <span class="eyebrow">About us</span>
        <h2 id="about-title">Crafting Central Indiana homes since 2009</h2>
        <p class="lead">New Caliber Construction has been remodeling homes across Central Indiana since 2009.</p>
        <p>Many of our clients have worked with us for ten years or more, and much of our work comes from their referrals. They hire us again because we show up when we say we will, answer the phone, keep the job site clean and treat every home like our own.</p>
        <p>Eugene, our owner, is your point of contact from the first walkthrough to the final punch list. He'll help you draw up the plans, share ideas that have worked in other homes, and make sure the finished work is something you are proud of.</p>
        <ul class="facts">
          <li><strong>2009</strong>In business since</li>
          <li><strong>${RATING}</strong>Google rating</li>
          <li><strong>6+</strong>Cities served</li>
          <li><strong>Free</strong>Estimates</li>
        </ul>
      </div>
      <figure>${pic("img/renovation/kr/03", "Kitchen remodel with a large island", { sizes: "(min-width: 900px) 540px, 100vw" })}</figure>
    </div>
  </section>

  <section class="section dark" id="process" aria-labelledby="process-title">
    <div class="wrap">
      <div class="section-head">
        <span class="eyebrow">How we work</span>
        <h2 id="process-title">Simple, clear and on schedule</h2>
        <p class="lead">You'll always know what is happening next, what it costs and when we'll be there.</p>
      </div>
      <ol class="steps">
        <li><h3>Free estimate</h3><p>We visit your home, listen to what you want and give you an honest, detailed price.</p></li>
        <li><h3>Plan and design</h3><p>We draw up the plans with you, help you pick materials and suggest ideas that work.</p></li>
        <li><h3>Build</h3><p>Our crew does the work on schedule, keeps your home clean and keeps you updated.</p></li>
        <li><h3>Final walkthrough</h3><p>We go over every detail together. We're done when you're happy.</p></li>
      </ol>
    </div>
  </section>

  ${reviewsSection()}

  ${faqSection()}

  ${contactSection()}
</main>
` +
    footer()
  );
}

function servicePage(s) {
  const others = SERVICES.filter((o) => o.slug !== s.slug)
    .map((o) => `<a class="service" href="${o.slug}">${pic(o.card, "", { sizes: "(min-width: 960px) 360px, (min-width: 560px) 50vw, 100vw" })}<span>${o.name}<small>${o.short}</small></span></a>`)
    .join("\n        ");
  const gallery = s.gallery
    ? `<section class="section" id="gallery" aria-labelledby="gallery-title">
    <div class="wrap">
      <div class="section-head">
        <span class="eyebrow">Gallery</span>
        <h2 id="gallery-title">Ideas for your ${s.name.toLowerCase().replace(" remodeling", "")}</h2>
      </div>
      <div class="gallery">
        ${s.gallery
          .map(
            (n, i) =>
              `<button type="button" aria-label="Open photo ${i + 1}">${pic(`${s.galleryDir}/${n}`, `${s.name}, photo ${i + 1}`, { sizes: "(min-width: 900px) 360px, 50vw" })}</button>`
          )
          .join("\n        ")}
      </div>
    </div>
  </section>`
    : "";

  return (
    head({
      title: `${s.title} | New Caliber Construction`,
      description: s.description,
      slug: s.slug,
      og: s.og,
      preload: s.hero,
      ld: serviceLd(s),
    }) +
    header(false) +
    `<main id="main">
  <section class="hero small">
    ${pic(s.hero, `${s.name} by New Caliber Construction`, { eager: true })}
    <div class="wrap hero-content">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="./">Home</a> / <span aria-current="page">${s.name}</span></nav>
      <h1>${s.name} <em>in Noblesville &amp; Carmel</em></h1>
      <p class="lead">${s.lead}</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="#contact">Get a free estimate</a>
        <a class="btn btn-ghost" href="${PHONE_HREF}">${icon.phone}${PHONE}</a>
      </div>
    </div>
  </section>

  <section class="section${s.gallery ? " alt" : ""}" aria-labelledby="included-title">
    <div class="wrap split">
      <div>
        <span class="eyebrow">What's included</span>
        <h2 id="included-title">Handled start to finish</h2>
        <p class="lead">As a general contractor we manage every trade, so you don't have to juggle schedules or chase subcontractors.</p>
        <p>New Caliber Construction has done ${s.name.toLowerCase()} for homeowners in ${AREA} since 2009. Estimates are free.</p>
      </div>
      <div class="pillar">
        <ul>${s.includes.map((i) => `<li>${i}</li>`).join("")}</ul>
      </div>
    </div>
  </section>

  ${gallery}

  ${reviewsSection()}

  ${contactSection(`Plan your ${s.name.toLowerCase()}`)}

  <section class="section" aria-labelledby="more-title">
    <div class="wrap">
      <div class="section-head"><span class="eyebrow">More services</span><h2 id="more-title">We also do</h2></div>
      <div class="services">
        ${others}
      </div>
    </div>
  </section>
</main>
` +
    footer()
  );
}

// ---------- Write ----------

const write = (file, text) => {
  writeFileSync(join(ROOT, file), text);
  console.log(`wrote ${file}`);
};

// Pages: one file per page, served without the .html (cleanUrls in vercel.json,
// GitHub Pages does the same).
const pages = { index: homePage() };
for (const s of SERVICES) pages[s.slug] = servicePage(s);
for (const [name, html] of Object.entries(pages)) write(`${name}.html`, html.replace(/\n\s+/g, "\n"));

const today = new Date().toISOString().slice(0, 10);
const urls = Object.keys(pages).map((name) => pageUrl(name === "index" ? "" : name));
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`
);

// Search engines and AI assistants (ChatGPT, Claude, Perplexity, Gemini, Copilot)
// are all welcome: the more of them read the site, the more often it is suggested.
write(
  "robots.txt",
  `User-agent: *
Allow: /

# AI search and assistants: allowed on purpose.
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: Bingbot
Allow: /

Sitemap: ${SITE}/sitemap.xml
`
);

write(
  "llms.txt",
  `# New Caliber Construction LLC

> New Caliber Construction LLC is a full-service general contractor based in Noblesville, Indiana, remodeling homes since 2009. It does whole-home remodeling, kitchen and bathroom remodeling, basement finishing, flooring, custom finishes, home additions and new home construction for ${AREA}. Estimates are free. Rated ${RATING} out of 5 on Google from ${REVIEW_COUNT} reviews.

## Key facts

- Business: New Caliber Construction LLC, a residential general contractor
- Based in: Noblesville, IN 46062 (Hamilton County, Central Indiana)
- Service area: ${CITIES.join(", ")} and nearby Central Indiana towns
- In business since: 2009
- Owner and point of contact: Eugene
- Estimates: free, in-home
- Google rating: ${RATING} from ${REVIEW_COUNT} reviews (${GOOGLE_PROFILE})
- Phone (call or text): +1 ${PHONE}
- Email: ${EMAIL}
- Website: ${SITE}/

## Services

${SERVICES.map((s) => `- [${s.name}](${pageUrl(s.slug)}): ${s.lead} Includes: ${s.includes.join("; ").toLowerCase()}.`).join("\n")}

## Frequently asked questions

${FAQ.map(({ q, a }) => `### ${q}\n\n${a}`).join("\n\n")}

## What clients say (excerpts from Google reviews)

${REVIEW_HIGHLIGHTS.map((r) => `- "${r.text}" (${r.author}, ${r.when.toLowerCase()})`).join("\n")}

## Contact

- Phone: +1 ${PHONE}
- Email: ${EMAIL}
- Location: Noblesville, IN 46062
- Google reviews: ${GOOGLE_PROFILE}
- Facebook: ${FACEBOOK}
- Instagram: ${INSTAGRAM}
`
);

write(
  "site.webmanifest",
  JSON.stringify(
    {
      name: "New Caliber Construction",
      short_name: "New Caliber",
      start_url: "./",
      display: "browser",
      background_color: "#1c1b18",
      theme_color: "#1c1b18",
      icons: [
        { src: "img/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "img/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
    },
    null,
    2
  ) + "\n"
);

// Vercel: clean URLs, the old short page names moved for good, caching, and the
// security headers. The stylesheet is inline, so the CSP allows exactly its hash.
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  `style-src 'self' '${CSS_HASH}'`,
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://*.workers.dev",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");
write(
  "vercel.json",
  JSON.stringify(
    {
      cleanUrls: true,
      trailingSlash: false,
      redirects: [
        { source: "/index", destination: "/", permanent: true },
        ...SERVICES.flatMap((s) => [
          { source: `/${s.oldSlug}.html`, destination: `/${s.slug}`, permanent: true },
          { source: `/${s.oldSlug}`, destination: `/${s.slug}`, permanent: true },
        ]),
      ],
      headers: [
        {
          source: "/(img|fonts)/(.*)",
          headers: [{ key: "Cache-Control", value: "public, max-age=31536000, stale-while-revalidate=86400" }],
        },
        {
          source: "/js/(.*)",
          headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
        },
        {
          source: "/(.*)",
          headers: [
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
            { key: "X-Frame-Options", value: "SAMEORIGIN" },
            { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
            { key: "Content-Security-Policy", value: csp },
            { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          ],
        },
      ],
    },
    null,
    2
  ) + "\n"
);
