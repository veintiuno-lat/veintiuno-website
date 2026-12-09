#!/usr/bin/env node
/**
 * Builds the brand kit from brand/index.html, the single source of truth.
 *   kit/      logo SVG + PNG (1x 2x 4x), graphics, color tokens, fonts
 *   manual/   one web page per chapter
 *   pdf/      whole manual + one PDF per chapter (A4 landscape)
 *   veintiuno-brand-kit.zip
 * Run from the repo root: node brand/build-kit.mjs
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import sharp from 'sharp';
import puppeteer from 'puppeteer';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8');
const out = (...p) => path.join(DIR, ...p);
for (const d of ['kit', 'manual', 'pdf']) fs.rmSync(out(d), { recursive: true, force: true });

// ---------- logo geometry, read from the manual's <defs> ----------
const group = (id) => {
  const m = html.match(new RegExp(`<g id="${id}"[^>]*>([\\s\\S]*?)\\n  </g>`));
  if (!m) throw new Error(`missing #${id}`);
  return m[1].trim();
};
const G = { veinti: group('g-veinti'), uno: group('g-uno'), lat: group('g-lat'), n21: group('g-21') };
const [coinD, btcD] = [...group('g-coin').matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
const sealBody = html.match(/<symbol id="seal" viewBox="0 0 200 200">([\s\S]*?)<\/symbol>/)[1];

const BLACK = '#171717', ORANGE = '#F7931A', WHITE = '#FFFFFF';
const fill = (c, body) => `<g fill="${c}">${body}</g>`;
// coin modes: 'fill' = orange coin with ₿ in color b · 'solid' = plain dot · 'knock' = ₿ cut out (one color)
const coin = ({ c, b, mode }) =>
  mode === 'solid' ? `<path fill="${c}" d="${coinD}"/>`
  : mode === 'knock' ? `<mask id="kb" maskUnits="userSpaceOnUse" x="390" y="20" width="50" height="50"><rect x="390" y="20" width="50" height="50" fill="#fff"/><path fill="#000" d="${btcD}"/></mask><path fill="${c}" mask="url(#kb)" d="${coinD}"/>`
  : `<path fill="${c}" d="${coinD}"/><path fill="${b}" d="${btcD}"/>`;

const LOGOS = {
  primary: { vb: [0, 0, 564.07, 59.2], body: (s) => fill(s.l, G.veinti + G.uno + G.lat) + coin(s) },
  stacked: { vb: [0, 0, 225.3, 205.6], body: (s) => fill(s.l, G.veinti) + `<g transform="translate(-233.28 73.2)">${fill(s.l, G.uno)}${coin(s)}</g><g transform="translate(-438.07 146.4)">${fill(s.l, G.lat)}</g>` },
  short: { vb: [0, 0, 236.9, 59.2], body: (s) => fill(s.l, G.n21) + `<g transform="translate(-327.2 0)">${coin(s)}${fill(s.l, G.lat)}</g>` },
  '21lat': { vb: [0, 0, 202.3, 59.2], body: (s) => fill(s.l, G.n21) + `<g transform="translate(-361.77 0)">${fill(s.l, G.lat)}</g>` },
};
const STYLES = {
  'positive-rgb': { l: BLACK, c: ORANGE, b: WHITE, mode: 'fill' },
  'negative-rgb': { l: WHITE, c: ORANGE, b: WHITE, mode: 'fill' },
  'onorange-rgb': { l: BLACK, c: BLACK, mode: 'knock' },
  'black-1c': { l: BLACK, c: BLACK, mode: 'knock' },
  'white-1c': { l: WHITE, c: WHITE, mode: 'knock' },
  'small-positive-rgb': { l: BLACK, c: ORANGE, mode: 'solid' },
  'small-negative-rgb': { l: WHITE, c: ORANGE, mode: 'solid' },
};
const svg = (vb, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}"><title>${title}</title>${body}</svg>\n`;

// [folder, file base, viewBox, title, body, png widths]
const assets = [];
const add = (folder, base, vb, title, body, widths) => assets.push({ folder, base, vb, title, body, widths });
for (const [name, styles, widths] of [
  ['primary', Object.keys(STYLES), [600, 1200, 2400]],
  ['stacked', ['positive-rgb', 'negative-rgb', 'onorange-rgb', 'black-1c', 'white-1c'], [300, 600, 1200]],
  ['short', ['positive-rgb', 'negative-rgb', 'onorange-rgb', 'black-1c', 'white-1c'], [300, 600, 1200]],
]) for (const st of styles) add(name, `veintiuno-logo-${name}-${st}`, LOGOS[name].vb, `VEINTIUNO.LAT ${name} logotype, ${st}`, LOGOS[name].body(STYLES[st]), widths);
for (const [st, l] of [['positive-rgb', BLACK], ['negative-rgb', WHITE]])
  add('short', `veintiuno-logo-21lat-${st}`, LOGOS['21lat'].vb, `21LAT, ${st}`, LOGOS['21lat'].body({ l }), [300, 600, 1200]);

for (const [v, bg, fg] of [['primary', BLACK, ORANGE], ['orange', ORANGE, BLACK], ['light', WHITE, BLACK]])
  add('icon', `veintiuno-icon-${v}`, [0, 0, 64, 64], `VEINTIUNO.LAT icon, ${v}`, `<rect width="64" height="64" rx="14" fill="${bg}"/><g transform="translate(13 15.5) scale(.556)">${fill(fg, G.n21)}</g>`, [32, 180, 512, 1024]);
for (const [v, bg, fg] of [['primary', BLACK, ORANGE], ['orange', ORANGE, BLACK]])
  add('icon', `veintiuno-avatar-${v}`, [0, 0, 64, 64], `VEINTIUNO.LAT avatar, ${v}`, `<circle cx="32" cy="32" r="32" fill="${bg}"/><g transform="translate(15.6 17.7) scale(.48)">${fill(fg, G.n21)}</g>`, [400, 800]);

const sealShort = `<g transform="translate(50 87.5) scale(${(100 / 236.9).toFixed(5)})">${LOGOS.short.body(STYLES['negative-rgb'])}</g>`;
add('seal', 'veintiuno-seal-black-rgb', [0, 0, 200, 200], 'La Cruzada Bitcoiner seal', sealBody.replace(/<svg x="50"[\s\S]*?<\/svg>/, sealShort), [400, 800, 1600]);

for (const [c, n] of [[ORANGE, 'orange-rgb'], [BLACK, 'black-1c'], [WHITE, 'white-1c']])
  add('../graphics', `veintiuno-21-${n}`, [0, 0, 68.3, 59.2], `21 supergraphic, ${n}`, fill(c, G.n21), [300, 600, 1200]);
add('../graphics', 'veintiuno-coin-rgb', [399.5, 28.2, 30.8, 30.8], 'Bitcoin coin', coin(STYLES['positive-rgb']), [64, 128, 256]);

for (const a of assets) {
  const dir = out('kit', 'logo', a.folder);
  fs.mkdirSync(dir, { recursive: true });
  const file = svg(a.vb, a.title, a.body);
  fs.writeFileSync(path.join(dir, `${a.base}.svg`), file);
  for (const w of a.widths) {
    await sharp(Buffer.from(file), { density: Math.min(2400, (72 * w) / a.vb[2]) })
      .resize({ width: w }).png().toFile(path.join(dir, `${a.base}-${w}.png`));
  }
}

// ---------- color, type, fonts ----------
const seen = new Set();
const swatches = [...html.matchAll(/<button class="sw[^"]*" data-hex="([^"]+)"><i[^>]*><\/i><span><b>([^<]+)<\/b>((?:<em>[^<]*<\/em>)*)([^<]*)<\/span>/g)]
  .map(([, hex, name, ems, note]) => {
    const e = [...ems.matchAll(/<em>([^<]*)<\/em>/g)].map((m) => m[1]);
    const rgb = e.find((x) => x.startsWith('RGB')), cmyk = e.find((x) => x.startsWith('CMYK'));
    return { name, hex, ...(rgb && { rgb: rgb.slice(4) }), ...(cmyk && { cmyk: cmyk.slice(5) }), note: note.trim() };
  }).filter((s) => !seen.has(s.name + s.hex) && seen.add(s.name + s.hex));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
fs.mkdirSync(out('kit', 'color'), { recursive: true });
fs.writeFileSync(out('kit', 'color', 'veintiuno-colors.json'), JSON.stringify({ colors: swatches }, null, 2) + '\n');
const vars = [...new Map(swatches.map((s) => [slug(s.name), s.hex])).entries()];
fs.writeFileSync(out('kit', 'color', 'veintiuno-tokens.css'),
  `/* VEINTIUNO.LAT brand tokens, from the brand manual (chapters 04 and 05) */\n:root {\n` +
  vars.map(([n, h]) => `  --vu-${n}: ${h};`).join('\n') +
  `\n  --vu-font-display: "THE BOLD FONT", "Inter", system-ui, sans-serif; /* accent-free lines only */\n` +
  `  --vu-font-head: "Inter", system-ui, sans-serif; /* 900, uppercase */\n` +
  `  --vu-font-body: "Space Grotesk", "Inter", system-ui, sans-serif;\n` +
  `  --vu-gradient-fire: linear-gradient(135deg, #F7931A, #FFA940, #FFD93D);\n}\n`);
fs.mkdirSync(out('kit', 'fonts'), { recursive: true });
fs.copyFileSync(path.join(DIR, '..', 'public', 'fonts', 'THEBOLDFONT.woff'), out('kit', 'fonts', 'THEBOLDFONT.woff'));

// ---------- kit index page: every file with a preview and download links ----------
const bgFor = (n) => /negative|white/.test(n) ? '#171717' : /onorange/.test(n) ? '#F7931A' : '#F5F5F5';
const sections = [['Primary logotype', 'logo/primary'], ['Stacked logotype', 'logo/stacked'], ['21.LAT and 21LAT', 'logo/short'], ['Icon and avatar', 'logo/icon'], ['Seal', 'logo/seal'], ['Graphics', 'graphics']]
  .map(([t, d]) => {
    const files = fs.readdirSync(out('kit', d));
    const cards = files.filter((f) => f.endsWith('.svg')).map((f) => {
      const b = f.slice(0, -4);
      const pngs = files.filter((x) => x.startsWith(b + '-') && /-\d+\.png$/.test(x)).sort((x, y) => parseInt(x.slice(b.length + 1)) - parseInt(y.slice(b.length + 1)));
      return `<figure><div style="background:${bgFor(b)}"><img src="${d}/${f}" alt="${b}"></div><figcaption><b>${b}</b><a href="${d}/${f}" download>SVG</a>${pngs.map((x) => `<a href="${d}/${x}" download>PNG ${x.slice(b.length + 1, -4)}</a>`).join('')}</figcaption></figure>`;
    }).join('');
    return `<h2>${t}</h2><div class="g">${cards}</div>`;
  }).join('');
fs.writeFileSync(out('kit', 'index.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VEINTIUNO.LAT brand kit files</title>
<style>body{margin:0 auto;max-width:1200px;padding:32px 24px 80px;font:15px/1.5 system-ui,sans-serif;color:#171717;background:#FAFAFA}h1{font-size:28px;margin:0 0 6px}h2{font-size:16px;text-transform:uppercase;letter-spacing:.06em;margin:40px 0 12px}p{color:#525252;max-width:70ch}a{color:#A85A00}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}figure{margin:0;background:#fff;border:1px solid #E5E5E5;border-radius:14px;overflow:hidden}figure div{height:130px;display:grid;place-items:center;padding:18px}figure img{max-width:100%;max-height:94px}
figcaption{padding:10px 12px 12px;font-size:12.5px;display:flex;flex-wrap:wrap;gap:4px 10px}figcaption b{width:100%;font-family:ui-monospace,Menlo,monospace;font-weight:500;font-size:11.5px;word-break:break-all}</style></head><body>
<h1>VEINTIUNO.LAT brand kit</h1><p>Every logo and graphic as SVG (the master) and transparent PNG; the number is the PNG width in pixels. <code>-1c</code> files are one ink with the ₿ cut out. Rules for using them are in the <a href="../index.html">brand manual</a>.</p>
${sections}
<h2>Color and fonts</h2><p><a href="color/veintiuno-tokens.css" download>veintiuno-tokens.css</a> · <a href="color/veintiuno-colors.json" download>veintiuno-colors.json</a> · <a href="fonts/THEBOLDFONT.woff" download>THEBOLDFONT.woff</a> (confirm its license before sending it to third parties) · Inter and Space Grotesk from <a href="https://fonts.google.com/specimen/Inter">Google Fonts</a>.</p>
</body></html>\n`);

// ---------- one page per chapter ----------
const head = html.slice(0, html.indexOf('<body>'));
const sprite = html.slice(html.indexOf('<!-- ============ LOGO SOURCE'), html.indexOf('<div class="shell">'));
const rail = html.match(/<nav class="rail"[\s\S]*?<\/nav>/)[0];
const footer = html.match(/<footer[\s\S]*?<\/footer>/)[0];
const tail = html.slice(html.indexOf('<div id="toast"'));
const chapters = [...rail.matchAll(/<a href="#([^"]+)"><b>(\d+)<\/b>([^<]+)<\/a>/g)].map(([, id, n, name]) => ({
  id, n, name: name.replace('&amp;', '&'), file: `${n}-${slug(name.replace('&amp;', 'and'))}`,
  body: html.match(new RegExp(`<section id="${id}">[\\s\\S]*?</section>`))[0],
}));
fs.mkdirSync(out('manual'), { recursive: true });
chapters.forEach((c, i) => {
  let r = rail.replace('<ol>', '<ol>\n    <li><a href="../index.html"><b>↩</b>Full manual</a></li>');
  for (const o of chapters) r = r.replace(`<a href="#${o.id}">`, `<a href="${o.file}.html"${o === c ? ' aria-current="page"' : ''}>`);
  const prev = chapters[i - 1], next = chapters[i + 1];
  const pager = `<nav class="pager">${prev ? `<a href="${prev.file}.html">← ${prev.n} ${prev.name}</a>` : '<span></span>'}${next ? `<a href="${next.file}.html">${next.n} ${next.name} →</a>` : ''}</nav>`;
  fs.writeFileSync(out('manual', `${c.file}.html`),
    head.replace(/<title>[^<]*<\/title>/, `<title>${c.n} ${c.name} · VEINTIUNO.LAT Brand Manual</title>`) +
    `<body>\n${sprite}<div class="shell">\n${r}\n<main>\n${c.body}\n${pager}\n${footer}\n</main>\n</div>\n${tail}`);
});

// ---------- PDFs ----------
fs.mkdirSync(out('pdf'), { recursive: true });
const browser = await puppeteer.launch();
const page = await browser.newPage();
const footerTemplate = `<div style="width:100%;font:8px Helvetica,Arial,sans-serif;color:#737373;padding:0 12mm;display:flex;justify-content:space-between"><span>VEINTIUNO.LAT Brand Manual v1.0</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`;
const toPdf = async (src, dest) => {
  await page.goto(pathToFileURL(src).href, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 8000))]));
  await page.pdf({ path: dest, printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate });
};
await toPdf(path.join(DIR, 'index.html'), out('pdf', 'veintiuno-brand-manual.pdf'));
for (const c of chapters) await toPdf(out('manual', `${c.file}.html`), out('pdf', `${c.file}.pdf`));
await browser.close();

// ---------- zip ----------
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'vu-kit-'));
const root = path.join(stage, 'veintiuno-brand-kit');
for (const p of ['index.html', 'README.md', 'manual', 'pdf', 'kit']) fs.cpSync(path.join(DIR, p), path.join(root, p), { recursive: true });
fs.rmSync(out('veintiuno-brand-kit.zip'), { force: true });
execFileSync('zip', ['-qr', '-X', out('veintiuno-brand-kit.zip'), 'veintiuno-brand-kit'], { cwd: stage });
fs.rmSync(stage, { recursive: true, force: true });
console.log(`${assets.length} logo files, ${chapters.length} chapters, ${chapters.length + 1} PDFs, zip done`);
