"use client";

import { useEffect, useRef } from "react";

const DURATION_MS = 700;
const FRAME_MS = 38;
const GLYPHS = "/\\|_-=<>{}[]#$*+";

// Survives re-renders, StrictMode's double effect and remounts: the decode plays once per page load.
let hasDecoded = false;

interface DecodeTextProps {
  text: string;
  caretClassName?: string; // optional caret, revealed once the text has settled
}

// Renders the final text (so it is in the static HTML) and, once after hydration, scrambles
// it into place by writing the text node directly. Skipped under reduced motion.
export function DecodeText({ text, caretClassName }: DecodeTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    const showCaret = () => caretRef.current?.setAttribute("data-ready", "");
    if (!element) return;
    if (hasDecoded || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hasDecoded = true;
      showCaret();
      return;
    }
    hasDecoded = true;

    const start = performance.now();
    let lastPaint = 0;
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, (now - start) / DURATION_MS);
      if (progress === 1) {
        element.textContent = text;
        showCaret();
        return;
      }
      if (now - lastPaint >= FRAME_MS) {
        lastPaint = now;
        const settled = Math.floor(progress * text.length);
        element.textContent = Array.from(text, (char, index) =>
          char === " " || index < settled ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        ).join("");
      }
      frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(frame);
      element.textContent = text;
      showCaret();
    };
  }, [text]);

  return (
    <>
      <span ref={ref}>{text}</span>
      {caretClassName && <span ref={caretRef} className={caretClassName} aria-hidden="true" />}
    </>
  );
}
