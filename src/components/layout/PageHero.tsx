import React, { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SplitText } from "@/components/motion";
import { Aurora, Supergraphic21 } from "@/components/brand";
import Breadcrumbs, { type Crumb } from "@/components/Breadcrumbs";

export interface HeroStat {
  value: React.ReactNode;
  label: string;
}

interface PageHeroProps {
  badge?: React.ReactNode;
  title: string;
  subtitle?: React.ReactNode;
  /** Background photo, under an Ink scrim. Defaults to the aurora. */
  image?: string;
  icon?: React.ReactNode;
  stats?: HeroStat[];
  crumbs?: Crumb[];
  /** Right-side visual (globe, card stack…). Switches to two columns on desktop. */
  aside?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  size?: "md" | "lg";
  /** Index of the word that takes the fire gradient (default: last). -1 for none. */
  fireWord?: number;
}

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Shared dark hero: aurora (or photo with scrim) + the 21 supergraphic at 7% white, display
 * headline with one fire word. Parallax: background and numerals drift slower than the content,
 * which lifts and fades as it leaves. All movement is off with prefers-reduced-motion.
 */
const PageHero: React.FC<PageHeroProps> = ({
  badge,
  title,
  subtitle,
  image,
  icon,
  stats,
  crumbs,
  aside,
  children,
  className,
  size = "md",
  fireWord,
}) => {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "25%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-12%"]);
  const contentOpacity = useTransform(scrollYProgress, [0.2, 0.9], [1, reduce ? 1 : 0]);

  const words = title.split(" ");
  const fire = fireWord ?? words.length - 1;
  // Long single words (LATINOAMÉRICA) still have to fit a 320 px screen.
  const longest = Math.max(...words.map((w) => w.length));
  const titleSize =
    longest > 11 ? "text-[9.5vw] sm:text-6xl lg:text-7xl" : longest > 8 ? "text-[11vw] sm:text-6xl lg:text-7xl" : "text-[13vw] sm:text-7xl lg:text-8xl";

  return (
    <section
      ref={ref}
      className={cn(
        "on-dark relative isolate flex items-center overflow-hidden bg-ink-950",
        size === "lg" ? "min-h-[calc(100svh-72px)] py-20" : "py-16 md:py-24",
        className
      )}
    >
      <motion.div className='absolute inset-0 -z-20' style={{ y: bgY }}>
        {image ? (
          <>
            <img src={image} alt='' className='h-full w-full scale-110 object-cover' />
            <div className='scrim absolute inset-0' />
            <div className='absolute inset-0 bg-ink-950/40' />
          </>
        ) : (
          <Aurora />
        )}
      </motion.div>
      {!image && <Supergraphic21 className='right-[2%] top-[10%] -z-10 w-[min(62vw,40rem)]' />}

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className={cn("wrap relative", aside && "grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]")}
      >
        <div className='max-w-3xl'>
          {crumbs && <Breadcrumbs items={crumbs} className='mb-8' />}
          {badge && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className='eyebrow mb-6'>
              {badge}
            </motion.div>
          )}
          {icon && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.05, ease }} className='mb-6 flex'>
              {icon}
            </motion.div>
          )}
          <SplitText
            as='h1'
            text={title}
            className={cn("display text-white", titleSize)}
            wordClassName={(_, i) => (i === fire ? "fire" : undefined)}
            delay={0.1}
          />
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease }}
              className='mt-6 max-w-2xl text-lg leading-relaxed text-gray-300 md:text-xl'
            >
              {subtitle}
            </motion.p>
          )}
          {children && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4, ease }}
              className='mt-8 flex flex-wrap gap-3'
            >
              {children}
            </motion.div>
          )}
          {stats && stats.length > 0 && (
            <motion.dl
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5, ease }}
              className='mt-10 flex flex-wrap gap-x-7 gap-y-4 border-t border-white/15 pt-6 sm:gap-x-10'
            >
              {stats.map((s) => (
                <div key={s.label}>
                  <dd className='font-display text-4xl leading-none text-white md:text-5xl'>{s.value}</dd>
                  <dt className='mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400 sm:text-xs sm:tracking-[0.2em]'>{s.label}</dt>
                </div>
              ))}
            </motion.dl>
          )}
        </div>
        {aside && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease }} className='relative'>
            {aside}
          </motion.div>
        )}
      </motion.div>
    </section>
  );
};

export default PageHero;
