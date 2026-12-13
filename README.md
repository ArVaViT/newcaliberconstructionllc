# New Caliber Construction website

Website of New Caliber Construction LLC, a general contractor in Noblesville, Indiana:
**https://www.new-caliber.com**

Plain HTML, CSS and JavaScript. No framework and no build step on the host.

## Layout

```
index.html, kitchen-remodeling.html, ...   generated pages (committed, served as is)
scripts/build.mjs                   page content and templates: edit text here
scripts/optimize-images.mjs         turns photos/ into the small AVIF/WebP files in img/
css/site.css                        all styles, mobile first (inlined into every page by the build)
js/site.js                          menu, reviews, gallery, contact form (API_BASE at the top)
photos/                             master photos (JPEG), not deployed
img/                                generated photos, logos and icons
llms.txt, robots.txt, sitemap.xml   generated for search engines and AI assistants
vercel.json                         generated: clean URLs, redirects, caching, CSP
worker/                             Cloudflare Worker: contact form email and Google reviews
```

## Edit the site

1. Change the text in `scripts/build.mjs` (services, reviews highlights, contact details).
2. Run `node scripts/build.mjs`. It rewrites the `.html` pages, `sitemap.xml`, `robots.txt`,
   `llms.txt` and `vercel.json` (the stylesheet's CSP hash lives there).
3. Preview with `npx serve .` (it serves `/kitchen-remodeling` like Vercel does) and open the URL it prints.
4. Commit everything.

## Photos

Phones load 480 to 1024 px AVIF files picked by screen size; browsers without AVIF get
a 768 px WebP. To add or replace a photo, put the JPEG in `photos/` (4:3 works best,
any size), then:

```
cd scripts && npm install && npm run images && npm run build
```

Images and fonts are cached for a year, so give a replaced photo a new file name.

Page URLs have no `.html` (`/kitchen-remodeling`). The old short names (`/kr.html`, ...)
redirect permanently through `vercel.json`.

## Branches and deploys

| Branch | Where it goes |
|---|---|
| `dev` | GitHub Pages preview (workflow `.github/workflows/pages-preview.yml`), not indexed by search engines |
| `main` | Production on Vercel, https://www.new-caliber.com |

Work on `dev`, review the preview with the owner, then merge `dev` into `main`.

## Contact form and reviews (worker/)

The form posts to a small Cloudflare Worker that emails the message to the business
with [Resend](https://resend.com) (free: 3,000 emails a month). Replies go straight
to the visitor because the email's Reply-To is their address. Until the Worker is set
up, `API_BASE` in `js/site.js` is empty and the form opens the visitor's email app instead.

The Worker can also serve the latest Google reviews (`GET /reviews`, Places API,
cached a day). Without it the page shows the short review highlights from
`scripts/build.mjs`.

Setup, once:

1. **Resend**: create an account, add the sending domain `mail.new-caliber.com`, and add the DNS
   records it shows (DKIM and SPF on that subdomain only, so Google Workspace mail is
   untouched) in Vercel > Domains > new-caliber.com > DNS. Create an API key.
2. **Cloudflare**: `cd worker && npx wrangler login && npx wrangler deploy`,
   then `npx wrangler secret put RESEND_API_KEY`.
3. Optional, live Google reviews: in Google Cloud, enable "Places API (New)", create an
   API key restricted to that API, then `npx wrangler secret put GOOGLE_PLACES_API_KEY`.
4. Put the Worker URL (e.g. `https://new-caliber-api.<account>.workers.dev`) in
   `API_BASE` in `js/site.js` and in `connect-src` in `scripts/build.mjs` (the CSP),
   rebuild and push.

Deployed to Cloudflare account Colin99delahunty@gmail.com's Account:
https://new-caliber-api.colin99delahunty.workers.dev (contact form live; live reviews
need a Places API key secret and `LIVE_REVIEWS` in `js/site.js` turned on).

`worker/wrangler.toml` holds the inbox (`MAIL_TO`), the sender (`MAIL_FROM`), the
allowed site origins and the Google Place ID. Spam protection: a hidden honeypot field,
a minimum fill time and a limit of 5 messages a minute per IP.

Test locally: `cd worker && npx wrangler dev`, with a `worker/.dev.vars` file holding
`RESEND_API_KEY=...` (gitignored).

## Google reviews links

- Leave a review: https://search.google.com/local/writereview?placeid=ChIJo9QBDpFKkggRZql1h21V6B8
- Profile: https://www.google.com/maps?cid=2299181538685069670
