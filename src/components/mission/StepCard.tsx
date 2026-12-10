import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StepCardProps {
  step: number | string;
  title: string;
  /** Section id, for the contents list and #links. */
  id?: string;
  logo?: string;
  logoAlt?: string;
  children: React.ReactNode;
  className?: string;
}

/** One numbered step of a guide: big gray numeral, title, logo, then the body. */
const StepCard: React.FC<StepCardProps> = ({ step, title, id, logo, logoAlt, children, className }) => {
  const reduce = useReducedMotion();

  return (
    <motion.article
      id={id}
      aria-labelledby={id && `${id}-title`}
      initial={{ opacity: 0, y: reduce ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn("card scroll-mt-28 p-5 md:p-10", className)}
    >
      <header className='mb-8 flex items-center gap-4 border-b border-gray-200 pb-6 md:gap-6'>
        <span aria-hidden='true' className='font-display text-6xl leading-none text-gray-200 md:text-7xl'>
          {String(step).padStart(2, "0")}
        </span>
        <h2 id={id && `${id}-title`} className='min-w-0 flex-1 text-2xl font-black tracking-tight text-ink-800 md:text-4xl'>
          <span className='sr-only'>Paso {step}: </span>
          {title}
        </h2>
        {logo && (
          <img
            src={logo}
            alt={logoAlt ?? title}
            loading='lazy'
            decoding='async'
            className='h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-gray-200 md:h-14 md:w-14'
          />
        )}
      </header>

      <div className='flex flex-col gap-5 text-lg leading-relaxed text-gray-700 [&_strong]:font-semibold [&_strong]:text-ink-800'>
        {children}
      </div>
    </motion.article>
  );
};

export default StepCard;
