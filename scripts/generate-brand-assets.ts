#!/usr/bin/env tsx
/**
 * One-shot generator for static brand assets that ship in `public/`, built from the brand kit
 * (brand/kit/logo) so icons use the real THE BOLD FONT numerals, never live text:
 *  - favicon.svg / favicon.ico (32)      - apple-touch-icon.png (180, square, opaque)
 *  - icon-192.png / icon-512.png         - icon-maskable-512.png (numerals inside the 80% circle)
 *  - logo.png (512, JSON-LD logo)        - og-default.jpg (1200x630, logotype + tagline on aurora)
 *
 * Re-run only when the brand mark changes: `pnpm tsx scripts/generate-brand-assets.ts`
 */
import fs from "fs";
import path from "path";
import sharp from "sharp";

const root = process.cwd();
const publicDir = path.join(root, "public");
const kit = path.join(root, "brand/kit/logo");
const read = (p: string) => fs.readFileSync(path.join(kit, p), "utf8");

const icon = read("icon/veintiuno-icon-primary.svg");
// Square, opaque variant (iOS and maskable icons apply their own corner/crop).
const square = icon.replace('rx="14"', 'rx="0"');
// Maskable: shrink the numerals so they sit inside the centered 80% safe circle.
const maskable = square.replace(
  /<g transform="translate\(13 15\.5\) scale\(\.556\)">/,
  '<g transform="translate(18.6 19.9) scale(.42)">'
);

const inner = (svg: string) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/<title>.*?<\/title>/, "");
const logoNeg = inner(read("primary/veintiuno-logo-primary-negative-rgb.svg"));

// Aurora at the manual's strength (.26 / .2 / .13), logotype on the darkest third, tagline below.
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <radialGradient id="a1" cx="20%" cy="30%" r="60%"><stop offset="0" stop-color="#F7931A" stop-opacity=".26"/><stop offset=".7" stop-color="#F7931A" stop-opacity="0"/></radialGradient>
    <radialGradient id="a2" cx="80%" cy="70%" r="60%"><stop offset="0" stop-color="#FFA940" stop-opacity=".2"/><stop offset=".7" stop-color="#FFA940" stop-opacity="0"/></radialGradient>
    <radialGradient id="a3" cx="50%" cy="100%" r="80%"><stop offset="0" stop-color="#FFD93D" stop-opacity=".13"/><stop offset=".7" stop-color="#FFD93D" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0A0A0A"/>
  <rect width="1200" height="630" fill="url(#a1)"/><rect width="1200" height="630" fill="url(#a2)"/><rect width="1200" height="630" fill="url(#a3)"/>
  <g transform="translate(180 250) scale(1.4893)">${logoNeg}</g>
  <text x="600" y="420" text-anchor="middle" font-family="Space Grotesk, Inter, Helvetica, Arial, sans-serif" font-size="30" font-weight="600" letter-spacing="6" fill="#D4D4D4">COMUNIDADES BITCOIN EN LATINOAMÉRICA</text>
</svg>`;

const png = (svg: string, size: number, file: string) =>
  sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png().toFile(path.join(publicDir, file));

async function main() {
  fs.writeFileSync(path.join(publicDir, "favicon.svg"), icon);
  await png(icon, 32, "favicon.ico"); // 32x32 PNG named .ico: every browser that still asks reads it
  await png(square, 180, "apple-touch-icon.png");
  await png(square, 192, "icon-192.png");
  await png(square, 512, "icon-512.png");
  await png(maskable, 512, "icon-maskable-512.png");
  await png(icon, 512, "logo.png");
  await sharp(Buffer.from(og)).jpeg({ quality: 86, progressive: true }).toFile(path.join(publicDir, "og-default.jpg"));
  console.log("Brand assets written to public/");
}

main().catch((err) => {
  console.error("Failed to generate brand assets:", err);
  process.exit(1);
});
