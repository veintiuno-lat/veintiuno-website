# VEINTIUNO.LAT brand kit

Brand Manual v1.0, December 2026. `index.html` is the source of truth; everything else here is generated from it.

| Path | What it is |
| --- | --- |
| `index.html` | The whole manual as one web page. Open it in a browser. |
| `manual/` | The same manual, one page per chapter (`01-brand-foundation.html` … `17-files-and-governance.html`). |
| `pdf/veintiuno-brand-manual.pdf` | The whole manual, A4 landscape. |
| `pdf/NN-*.pdf` | One PDF per chapter. |
| `kit/logo/primary/` | VEINTIUNO.LAT logotype: positive, negative, on orange, one-color black and white, small-size versions with the solid dot. |
| `kit/logo/stacked/` | Three-line logotype: VEINTI / UNO● / LAT. |
| `kit/logo/short/` | 21.LAT short logotype, plus the one-word 21LAT variation. |
| `kit/logo/icon/` | App icon (primary, orange, light) and round avatars. |
| `kit/logo/seal/` | La Cruzada Bitcoiner seal. |
| `kit/graphics/` | The 21 supergraphic (orange, black, white) and the coin. |
| `kit/color/` | `veintiuno-tokens.css` (CSS variables) and `veintiuno-colors.json` (HEX, RGB, CMYK, use). |
| `kit/fonts/` | THE BOLD FONT (WOFF). |
| `kit/index.html` | Every kit file with a preview and download links. |

## Files

- SVG is the master: outlined paths, no live text, RGB. Use it whenever the tool accepts it.
- PNGs are transparent (icons and avatars have their own background) and carry their width in the name, at 1×, 2× and 4×: `veintiuno-logo-primary-positive-rgb-1200.png` is 1200 px wide.
- `-rgb` files use the brand colors. `-1c` files are one ink, with the ₿ cut out of the coin. `onorange-rgb` is the one-color black version, meant for orange backgrounds.
- Pick the version by background (chapter 03), keep 1 X of clear space (X = the coin's diameter) and respect the minimum sizes (chapter 03).

## Fonts

- THE BOLD FONT: display lines without accents or Ñ. Confirm its license before sending the font file to third parties.
- Inter (900, uppercase headings) and Space Grotesk (body) are free on Google Fonts: <https://fonts.google.com/specimen/Inter>, <https://fonts.google.com/specimen/Space+Grotesk>.

## Rebuild

After changing `index.html`, from the repo root:

```bash
node brand/build-kit.mjs
```

It regenerates `kit/`, `manual/`, `pdf/` and `veintiuno-brand-kit.zip`. It needs the repo's `sharp` and `puppeteer`, and `zip`.
