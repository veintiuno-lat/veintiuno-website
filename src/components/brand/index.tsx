import React from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Brand primitives from the VEINTIUNO.LAT manual (brand/index.html). Geometry is copied from
 * the kit SVGs (brand/kit/logo); letters use currentColor so one component serves the
 * positive (Black on light) and negative (white on dark) versions. The coin is always orange.
 */

const ease = [0.22, 1, 0.36, 1] as const;

/** Lines with accents or Ñ can't be set in THE BOLD FONT; they use Inter Black instead. */
export const hasAccents = (text: string) => /[ÁÉÍÓÚÜÑáéíóúüñ¿¡]/.test(text);
export const displayClass = (text: string) => (hasAccents(text) ? "display-alt" : "display");

// ---------------------------------------------------------------------------
// Glyphs
// ---------------------------------------------------------------------------

const VEINTIUNO = [
  "M37.44,0h14.32l-20,59.2h-12.8L0,0h14.24l11.28,36.32L37.44,0Z",
  "M89.04,14h-24.16v8.88h19.6v13.52h-19.6v9.28h24.16v13.52h-37.68V.56l37.68-.08v13.52Z",
  "M109.52,59.2h-13.52V.4h13.52v58.8Z",
  "M151.36.48h13.52v58.72h-14.64l-19.2-34.24v34.24h-13.52V.64h14.72l19.12,34.16V.48Z",
  "M206,.24v13.52h-11.28v45.44h-13.52V13.76h-11.2V.24h36Z",
  "M225.28,59.2h-13.52V.4h13.52v58.8Z",
  "M255.6,59.2c-2.99,0-5.81-.55-8.48-1.64-2.67-1.09-5.04-2.65-7.12-4.68-2.13-2.13-3.77-4.53-4.92-7.2-1.15-2.67-1.75-5.52-1.8-8.56V.4h13.52v36.64c0,2.35.88,4.4,2.64,6.16,1.76,1.65,3.84,2.48,6.24,2.48,1.17,0,2.29-.24,3.36-.72,1.07-.48,2-1.12,2.8-1.92s1.41-1.73,1.84-2.8c.43-1.07.64-2.21.64-3.44V.4h13.52v36.32c.05,3.04-.49,5.92-1.64,8.64-1.15,2.72-2.72,5.09-4.72,7.12-2,2.03-4.35,3.64-7.04,4.84-2.69,1.2-5.56,1.83-8.6,1.88h-.24Z",
  "M319.76.48h13.52v58.72h-14.64l-19.2-34.24v34.24h-13.52V.64h14.72l19.12,34.16V.48Z",
  "M366.04.4c4.05,0,7.85.77,11.42,2.32,3.57,1.55,6.69,3.64,9.35,6.28,2.66,2.64,4.77,5.75,6.31,9.32,1.54,3.57,2.32,7.39,2.32,11.44s-.77,7.87-2.32,11.44c-1.54,3.57-3.65,6.68-6.31,9.32-2.66,2.64-5.78,4.73-9.35,6.28-3.57,1.55-7.38,2.32-11.42,2.32s-7.86-.77-11.42-2.32c-3.57-1.55-6.67-3.64-9.31-6.28-2.64-2.64-4.73-5.75-6.27-9.32-1.54-3.57-2.32-7.39-2.32-11.44s.77-7.87,2.32-11.44c1.54-3.57,3.63-6.68,6.27-9.32,2.64-2.64,5.74-4.73,9.31-6.28,3.57-1.55,7.38-2.32,11.42-2.32ZM366.08,45.6c2.19,0,4.24-.41,6.16-1.24,1.92-.83,3.6-1.96,5.04-3.4,1.44-1.44,2.57-3.12,3.4-5.04.83-1.92,1.24-3.97,1.24-6.16s-.41-4.24-1.24-6.16c-.83-1.92-1.96-3.6-3.4-5.04s-3.12-2.57-5.04-3.4c-1.92-.83-3.97-1.24-6.16-1.24s-4.24.41-6.16,1.24c-1.92.83-3.6,1.96-5.04,3.4s-2.57,3.12-3.4,5.04c-.83,1.92-1.24,3.97-1.24,6.16s.41,4.24,1.24,6.16c.83,1.92,1.96,3.6,3.4,5.04,1.44,1.44,3.12,2.57,5.04,3.4,1.92.83,3.97,1.24,6.16,1.24Z",
];
const LAT = [
  "M473.03,58.99h-34.96V.19h13.52v45.28h21.44v13.52Z",
  "M512.15,58.99l-2.32-7.12h-18.48l-2.4,7.12h-14.32L494.63.27h12.8l18.96,58.72h-14.24ZM495.99,38.35h9.52l-4.64-14.24-4.88,14.24Z",
  "M564.07.03v13.52h-11.28v45.44h-13.52V13.55h-11.2V.03h36Z",
];
const COIN =
  "M429.82,47.34c-2.06,8.24-10.4,13.26-18.65,11.2-8.24-2.06-13.26-10.4-11.2-18.65,2.05-8.24,10.4-13.26,18.64-11.21,8.24,2.06,13.26,10.41,11.2,18.65Z";
const BTC =
  "M421.68,41.43c.31-2.05-1.25-3.15-3.38-3.88l.69-2.77-1.69-.42-.67,2.7c-.44-.11-.9-.21-1.35-.32l.68-2.72-1.69-.42-.69,2.77c-.37-.08-.73-.17-1.08-.25h0s-2.33-.59-2.33-.59l-.45,1.8s1.25.29,1.23.3c.68.17.81.62.79.98l-.79,3.16s.11.03.18.06c-.06-.01-.12-.03-.18-.04l-1.1,4.43c-.08.21-.3.52-.77.4.02.02-1.23-.31-1.23-.31l-.84,1.93,2.2.55c.41.1.81.21,1.2.31l-.7,2.81,1.69.42.69-2.78c.46.13.91.24,1.35.35l-.69,2.76,1.69.42.7-2.8c2.88.54,5.04.33,5.95-2.28.73-2.1-.04-3.31-1.55-4.09,1.1-.25,1.93-.98,2.16-2.48ZM417.82,46.84c-.52,2.1-4.05.96-5.2.68l.93-3.72c1.14.29,4.81.85,4.27,3.04ZM418.34,41.4c-.48,1.91-3.41.94-4.37.7l.84-3.37c.95.24,4.02.68,3.53,2.67Z";
/** THE BOLD FONT "2" and "1", outlined (font units, flipped by the group transform). */
const NUM_2 =
  "M47 0H540V169H303C342 199 374 226 401 250C428 273 453 299 476 326C497 351 513 377 524 404C535 430 540 458 540 489C540 524 534 556 521 585C508 614 491 640 468 663C445 686 419 703 390 716C361 729 329 735 294 735C259 735 227 729 198 716C169 703 143 686 120 663C98 642 80 616 67 585C54 554 47 522 47 489H217C217 510 225 528 240 543C255 558 273 565 294 565C315 565 333 558 348 543C363 528 370 510 370 489C370 474 363 457 349 438C333 418 314 398 291 378C264 354 236 331 206 309C189 296 156 270 105 233C102 230 98 227 91 222C84 217 80 214 77 212C74 210 69 206 62 201C55 196 50 192 47 190Z";
const NUM_1 = "M332 1V483V653V738H163V653H40V483H163V1Z";

function Numerals() {
  return (
    <g transform='matrix(.08 0 0 -.08 0 59.2)'>
      <path transform='translate(-47 0)' d={NUM_2} />
      <path transform='translate(521.75 0)' d={NUM_1} />
    </g>
  );
}

function CoinGlyph() {
  return (
    <>
      <path fill='#F7931A' d={COIN} />
      <path fill='#FFFFFF' d={BTC} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Logos
// ---------------------------------------------------------------------------

interface LogoProps extends React.SVGProps<SVGSVGElement> {
  /** Play the manual's logo intro: letters rise 10 units and fade in, the coin drops last and settles once. */
  intro?: boolean;
  title?: string;
}

/** Primary logotype VEINTIUNO.LAT (9.5 : 1). Letters take currentColor. */
export function Logo({ intro, title = "Veintiuno.lat", className, ...props }: LogoProps) {
  const reduce = useReducedMotion();
  const animate = intro && !reduce;
  const letters = [...VEINTIUNO, ...LAT];
  return (
    <svg viewBox='0 0 564.07 59.2' role='img' aria-label={title} className={cn("h-auto overflow-visible", className)} {...props}>
      <g fill='currentColor'>
        {letters.map((d, i) =>
          animate ? (
            <motion.path
              key={i}
              d={d}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.035, ease }}
            />
          ) : (
            <path key={i} d={d} />
          )
        )}
      </g>
      {animate ? (
        <motion.g
          initial={{ y: -48, opacity: 0 }}
          animate={{ y: [-48, 0, -5, 0], opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5, times: [0, 0.55, 0.78, 1], ease: "easeOut" }}
        >
          <CoinGlyph />
        </motion.g>
      ) : (
        <CoinGlyph />
      )}
    </svg>
  );
}

/** Short logo 21.LAT (avatars, tight spaces, the header on phones). */
export function LogoShort({ title = "21.lat", className, ...props }: Omit<LogoProps, "intro">) {
  return (
    <svg viewBox='0 0 236.9 59.2' role='img' aria-label={title} className={cn("h-auto", className)} {...props}>
      <g fill='currentColor'>
        <Numerals />
      </g>
      <g transform='translate(-327.2 0)'>
        <CoinGlyph />
        <g fill='currentColor'>
          {LAT.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>
    </svg>
  );
}

/** App icon: black rounded square, orange 21. */
export function LogoIcon({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox='0 0 64 64' aria-hidden='true' className={className} {...props}>
      <rect width='64' height='64' rx='14' fill='#171717' />
      <g transform='translate(13 15.5) scale(.556)' fill='#F7931A'>
        <Numerals />
      </g>
    </svg>
  );
}

/** The coin with ₿. Closes a display headline; one per layout. Never rotated, outlined or recolored. */
export function Coin({ className }: { className?: string }) {
  return (
    <svg viewBox='399.5 28.2 30.8 30.8' aria-hidden='true' className={cn("inline-block", className)}>
      <CoinGlyph />
    </svg>
  );
}

/**
 * The coin as the full stop of a display headline: sits on the baseline, 0.52 of cap height.
 * Use inside the heading, right after the last word.
 */
export function CoinDot({ className }: { className?: string }) {
  return <Coin className={cn("ml-[0.06em] h-[0.37em] w-[0.37em] align-baseline", className)} />;
}

/** Solid dot for bullets and list markers. */
export function Dot({ className }: { className?: string }) {
  return <span aria-hidden='true' className={cn("inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-bitcoin", className)} />;
}

// ---------------------------------------------------------------------------
// Backgrounds
// ---------------------------------------------------------------------------

/**
 * The 21 supergraphic at architectural scale. Both digits always stay readable: it may be
 * trimmed top or bottom by up to a fifth, never cut into the 1, never the 2 alone. Size it by
 * width (the whole width stays inside the format); `parallax` drifts it slower than the page.
 */
export function Supergraphic21({
  className,
  parallax = true,
  tone = "white",
}: {
  className?: string;
  parallax?: boolean;
  tone?: "white" | "black" | "orange";
}) {
  const ref = React.useRef<SVGSVGElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref as unknown as React.RefObject<HTMLElement>, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", reduce || !parallax ? "-6%" : "10%"]);
  const fill = tone === "white" ? "rgba(255,255,255,0.07)" : tone === "black" ? "#171717" : "#F7931A";
  return (
    <motion.svg
      ref={ref}
      viewBox='0 0 68.3 59.2'
      aria-hidden='true'
      className={cn("pointer-events-none absolute select-none", className)}
      style={{ y }}
      fill={fill}
    >
      <Numerals />
    </motion.svg>
  );
}

/** Aurora on Ink. `grid` adds the 24-unit network grid, faded toward the edges. */
export function Aurora({ className, grid = true }: { className?: string; grid?: boolean }) {
  return (
    <div aria-hidden='true' className={cn("aurora absolute inset-0 -z-20", className)}>
      {grid && (
        <div className='grid-dots-light absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black_10%,transparent_75%)]' />
      )}
    </div>
  );
}
