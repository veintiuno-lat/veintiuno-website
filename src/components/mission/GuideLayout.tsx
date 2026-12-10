import React from "react";
import { useActiveSection } from "@/hooks/use-active-section";
import { AlertTriangle, Info, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import { displayClass } from "@/components/brand";
import { Reveal } from "@/components/motion";

export interface TocItem {
  id: string;
  label: string;
}

/**
 * Wiki body: content column + sticky "En esta página" on desktop (scroll-spy via useActiveSection).
 * Ids go on the section wrappers, so a long step stays current while you read it.
 */
export function GuideLayout({ toc, children, className }: { toc: TocItem[]; children: React.ReactNode; className?: string }) {
  const active = useActiveSection(toc.map((t) => t.id));

  return (
    <section className={cn("bg-gray-50 py-16 md:py-24", className)}>
      <div className='wrap grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_13rem]'>
        <div className='min-w-0 space-y-20 md:space-y-24'>{children}</div>
        <aside className='hidden lg:block'>
          <nav aria-label='En esta página' className='toc sticky top-28'>
            <p className='mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500'>En esta página</p>
            <ul>
              {toc.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={active === id}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </section>
  );
}

/** A titled block of the wiki body. The id lives on the wrapper (anchor + TOC tracking). */
export function GuideSection({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className='scroll-mt-28'>
      <Reveal>
        {eyebrow && <div className='eyebrow mb-4'>{eyebrow}</div>}
        <h2 id={`${id}-title`} className={cn(displayClass(title), "text-[clamp(2rem,8vw,3rem)] text-ink-800")}>
          {title}
        </h2>
      </Reveal>
      {children && <div className='mt-8'>{children}</div>}
    </section>
  );
}

const tones = {
  tip: { box: "border-teal-500/40 bg-teal-50", chip: "chip-teal", Icon: Lightbulb },
  warning: { box: "border-coral-500/40 bg-coral-50", chip: "chip-coral", Icon: AlertTriangle },
  note: { box: "border-gray-200 bg-white", chip: "", Icon: Info },
} as const;

/** Tip (teal), warning (coral) or note (neutral) box for guide steps. */
export function Callout({ tone = "note", label, children }: { tone?: keyof typeof tones; label: string; children: React.ReactNode }) {
  const { box, chip, Icon } = tones[tone];
  return (
    <aside className={cn("rounded-xl border p-4 md:p-6", box)}>
      <span className={cn("chip mb-3", chip)}>
        <Icon aria-hidden='true' className='h-3.5 w-3.5' />
        {label}
      </span>
      <div className='text-base leading-relaxed text-gray-700 md:text-lg'>{children}</div>
    </aside>
  );
}
