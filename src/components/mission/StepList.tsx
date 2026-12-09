import React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  number?: string | number;
  title: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
}

interface StepListProps {
  steps: Step[];
  className?: string;
  /** Show connecting vertical line between steps */
  connector?: boolean;
}

const pad = (n: string | number) => String(n).padStart(2, "0");
const ease = [0.22, 1, 0.36, 1] as const;

/** Compact numbered steps: cards on a thin gray rail, Orange Text numerals. */
const StepList: React.FC<StepListProps> = ({ steps, className, connector = true }) => {
  const reduce = useReducedMotion();

  const containerVariants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduce ? 0 : 0.06 } },
  };
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
  };

  return (
    <motion.ol
      className={cn("relative space-y-3", className)}
      initial='hidden'
      whileInView='visible'
      viewport={{ once: true, amount: 0.15 }}
      variants={containerVariants}
    >
      {connector && <div aria-hidden='true' className='absolute bottom-8 left-[2.75rem] top-8 w-px bg-gray-300 md:left-[3.25rem]' />}

      {steps.map((step, idx) => (
        <motion.li key={idx} variants={itemVariants} className='card relative flex items-start gap-4 p-5 md:gap-6 md:p-6'>
          {/* Solid badge hides the rail behind it */}
          <div className='relative flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white md:h-14 md:w-14'>
            {step.number !== undefined ? (
              <span className='font-display text-2xl leading-none text-orange-text md:text-3xl'>{pad(step.number)}</span>
            ) : (
              <span className='text-orange-text'>{step.icon ?? <Check className='h-6 w-6' />}</span>
            )}
          </div>

          <div className='min-w-0 flex-1 pt-1'>
            <h3 className='flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-ink-800 md:text-2xl'>
              {step.number !== undefined && step.icon && (
                <span aria-hidden='true' className='text-gray-500 [&_svg]:h-5 [&_svg]:w-5'>
                  {step.icon}
                </span>
              )}
              {step.title}
            </h3>
            {step.description && <div className='mt-1.5 leading-relaxed text-gray-600'>{step.description}</div>}
          </div>
        </motion.li>
      ))}
    </motion.ol>
  );
};

export default StepList;
