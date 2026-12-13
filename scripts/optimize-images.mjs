// Turns the master photos in photos/ into the small files the site serves.
//
//   cd scripts && npm install && npm run images
//
// For every photos/<path>.jpg it writes:
//   img/<path>-480.avif, -768.avif, -1024.avif   responsive AVIF (what phones load)
//   img/<path>.webp                               480px WebP for the few browsers without AVIF
// and for the photos used as a page's main picture (OG below):
//   img/og/<name>.jpg                             1200x630 JPEG for link previews
//
// Quality: AVIF 42 scores about 60 on SSIMULACRA2 against the masters (no
// visible loss on a phone) at a third less than AVIF 50. Tested 2026-12-12 at
// equal quality: AVIF was ~30% smaller than JPEG XL and ~40% smaller than
// mozjpeg, so AVIF stays the format (Edge does not show JPEG XL either).
//
// photos/ is not deployed. To add or replace a photo, drop a JPEG (any size,
// 4:3 works best) into photos/, run this script and then `npm run build`.

import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "photos");
const OUT = join(ROOT, "img");
const WIDTHS = [480, 768, 1024];

// Main pictures of the pages, shown when a page is shared in a text or on Facebook.
const OG = {
  "hero/main": "home",
  "renovation/kr/main": "kitchen",
  "renovation/br/main": "bathroom",
  "amenities/04": "basement",
  "amenities/06": "flooring",
  "renovation/ade/06": "finishes",
};

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : /\.(jpe?g|png)$/i.test(name) ? [p] : [];
  });
}

let total = 0;
for (const file of walk(SRC)) {
  const base = relative(SRC, file).replace(/\.[^.]+$/, "");
  const out = join(OUT, base);
  mkdirSync(dirname(out), { recursive: true });
  const img = () => sharp(file).rotate();
  for (const w of WIDTHS) {
    const info = await img().resize({ width: w, withoutEnlargement: true }).avif({ quality: 42, effort: 9 }).toFile(`${out}-${w}.avif`);
    total += info.size;
  }
  total += (await img().resize({ width: 480, withoutEnlargement: true }).webp({ quality: 50, effort: 6 }).toFile(`${out}.webp`)).size;
  if (OG[base]) {
    mkdirSync(join(OUT, "og"), { recursive: true });
    await img().resize(1200, 630, { fit: "cover" }).jpeg({ quality: 60, mozjpeg: true }).toFile(join(OUT, "og", `${OG[base]}.jpg`));
  }
  console.log(`img/${base}`);
}
console.log(`${Math.round(total / 1024)} KiB of image files written`);

// Icons for phones' home screens and for search results, from the white logo
// on the site's dark color.
for (const [name, size] of [["apple-touch-icon.png", 180], ["img/icon-512.png", 512], ["img/icon-192.png", 192], ["favicon.ico", 48]]) {
  const logo = await sharp(join(OUT, "logo-light.svg"), { density: 600 })
    .trim()
    .resize(Math.round(size * 0.84), Math.round(size * 0.84), { fit: "inside" })
    .toBuffer();
  const png = await sharp({ create: { width: size, height: size, channels: 4, background: "#1c1b18" } })
    .composite([{ input: logo, gravity: "center" }])
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
  writeFileSync(join(ROOT, name), name.endsWith(".ico") ? ico(png, size) : png);
  console.log(name);
}

// A .ico file holding one PNG image.
function ico(png, size) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(1, 2); // type: icon
  head.writeUInt16LE(1, 4); // one image
  head.writeUInt8(size, 6);
  head.writeUInt8(size, 7);
  head.writeUInt16LE(1, 10); // color planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(png.length, 14);
  head.writeUInt32LE(22, 18); // offset of the image
  return Buffer.concat([head, png]);
}
