import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SplitText } from "@/components/motion";
import { CoinDot, Supergraphic21 } from "@/components/brand";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  link?: { to: string; label: string };
  align?: "left" | "center";
  /** Close the headline with the coin (one per page). */
  coin?: boolean;
  /** Heading id, for the wiki contents list and #links. */
  id?: string;
  className?: string;
}

/** Section opener: overline, display title, optional lede and "see all" link. Adapts to `.on-dark`. */
export function SectionHeader({ eyebrow, title, description, link, align = "left", coin, id, className }: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-6 md:mb-14",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className={cn("max-w-3xl", align === "center" && "mx-auto")}>
        {eyebrow && <div className='eyebrow mb-4'>{eyebrow}</div>}
        <div id={id} className='scroll-mt-28'>
          <SplitText
            text={title}
            className='display text-[clamp(2.25rem,9vw,3rem)] text-foreground md:text-6xl'
            suffix={coin ? <CoinDot /> : undefined}
          />
        </div>
        {description && <p className='lede mt-4'>{description}</p>}
      </div>
      {link && (
        <Link to={link.to} className='btn-link group inline-flex shrink-0 items-center gap-2 self-start md:self-auto'>
          {link.label}
          <ArrowRight className='h-4 w-4 transition-transform duration-300 ease-brand group-hover:translate-x-1' />
        </Link>
      )}
    </div>
  );
}

interface CtaBandProps {
  title: string;
  description?: string;
  action: { label: string; href: string; external?: boolean };
  className?: string;
}

/**
 * Solid Bitcoin Orange band for short, loud moments (manual ch. 08): black text, the dark button
 * (main action on orange) and the 21 in black at the edge, both digits whole.
 */
export function CtaBand({ title, description, action, className }: CtaBandProps) {
  const button = (
    <>
      {action.label} <ArrowRight className='h-4 w-4' />
    </>
  );
  return (
    <section className={cn("relative isolate overflow-hidden bg-bitcoin py-16 text-ink-800 md:py-20", className)}>
      <Supergraphic21 tone='black' className='-z-10 right-[4%] top-[-10%] hidden h-[120%] w-auto xl:block' parallax={false} />
      <div className='wrap'>
        <div className='max-w-xl'>
          <SplitText text={title} className='display text-[clamp(2.25rem,9vw,3rem)] text-ink-800 md:text-6xl' />
          {description && <p className='mt-4 text-lg text-ink-800/80'>{description}</p>}
          <div className='mt-8'>
            {action.external ? (
              <a href={action.href} target='_blank' rel='noopener noreferrer' className='btn btn-md btn-dark'>
                {button}
              </a>
            ) : (
              <Link to={action.href} className='btn btn-md btn-dark'>
                {button}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Wiki article section: an h2 with an id (for the "En esta página" list and #links), divided from the previous one. */
export function ArticleSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className='border-t border-gray-200 pt-10 first:border-0 first:pt-0'>
      <h2 id={id} className='mb-6 scroll-mt-28 text-3xl font-black tracking-tight text-ink-800'>
        {title}
      </h2>
      {children}
    </section>
  );
}
