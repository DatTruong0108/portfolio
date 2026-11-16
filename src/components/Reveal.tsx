"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.22, 0.7, 0.2, 1] as const;
const DURATION = 0.75;

interface RevealProps {
  children: ReactNode;
  delay?: number; // seconds
  className?: string;
}

// Fades content up with a short blur release the first time it enters the viewport.
// The hidden initial state is rendered into the static HTML, so globals.css forces
// [data-reveal] visible when JavaScript is off or reduced motion is requested.
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: 20, filter: "blur(7px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -8% 0px" }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : {
              duration: DURATION,
              ease: EASE_OUT,
              delay,
              filter: { duration: DURATION, ease: "linear", delay },
            }
      }
    >
      {children}
    </motion.div>
  );
}
