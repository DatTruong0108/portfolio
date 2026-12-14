"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

const EASE_OUT = [0.22, 0.7, 0.2, 1] as const;
const DURATION = 0.25; // seconds: the ceiling for any reveal
const MAX_DELAY = 0.1; // a stagger must never keep content hidden for long
const OFFSET_Y = 10; // px

interface RevealProps {
  children: ReactNode;
  delay?: number; // seconds, capped at MAX_DELAY
  className?: string;
}

// Fades content up a few pixels the first time it enters the viewport. Opacity and translate
// only: no filter, so a fast scroll never shows a smeared section. Never wrap the hero in this:
// its start state (opacity 0) is rendered into the static HTML and only hydration lifts it, so
// anything above the fold would be blank until the JS bundle ran. globals.css forces
// [data-reveal] visible when JavaScript is off or reduced motion is requested.
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: OFFSET_Y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -10% 0px" }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { duration: DURATION, ease: EASE_OUT, delay: Math.min(delay, MAX_DELAY) }
      }
    >
      {children}
    </motion.div>
  );
}
