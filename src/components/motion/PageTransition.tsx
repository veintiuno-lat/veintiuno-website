import React from "react";
import { motion, useReducedMotion } from "framer-motion";

interface PageTransitionProps {
  children: React.ReactNode;
}

const ease = [0.22, 1, 0.36, 1] as const;

/** Manual "Enter" motion: slide up and fade in. Exit is a quick fade so navigation feels instant. */
const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease } }}
      exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.15 } }}
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
