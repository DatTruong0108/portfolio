"use client";

import { useEffect, useSyncExternalStore } from "react";
import { motion, useMotionTemplate, useMotionValue } from "motion/react";

const ENABLED_QUERY = "(pointer: fine) and (prefers-reduced-motion: no-preference)";
const LERP_PER_FRAME = 0.14;
const SETTLE_DISTANCE_PX = 0.5;

function subscribeToQuery(onChange: () => void) {
  const query = window.matchMedia(ENABLED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const getIsEnabled = () => window.matchMedia(ENABLED_QUERY).matches;
const getIsEnabledOnServer = () => false;

// Ambient glow that trails the pointer, plus the per-card --cx/--cy tracking used by
// .card-glow. Never rendered on touch or under reduced motion.
export function CursorSpotlight() {
  const isEnabled = useSyncExternalStore(subscribeToQuery, getIsEnabled, getIsEnabledOnServer);
  return isEnabled ? <SpotlightLayer /> : null;
}

function SpotlightLayer() {
  // Motion values write straight to the DOM; a pointermove never re-renders React.
  const x = useMotionValue(window.innerWidth / 2);
  const y = useMotionValue(window.innerHeight * 0.25);
  const background = useMotionTemplate`radial-gradient(140px circle at ${x}px ${y}px, var(--glow-tight), transparent 70%), radial-gradient(460px circle at ${x}px ${y}px, var(--glow-soft), var(--glow-soft-edge) 42%, transparent 72%)`;

  useEffect(() => {
    let targetX = x.get();
    let targetY = y.get();
    let frame = 0;

    // Ease toward the pointer; stop the loop once it has caught up.
    const tick = () => {
      const nextX = x.get() + (targetX - x.get()) * LERP_PER_FRAME;
      const nextY = y.get() + (targetY - y.get()) * LERP_PER_FRAME;
      x.set(nextX);
      y.set(nextY);
      const isSettled =
        Math.abs(targetX - nextX) < SETTLE_DISTANCE_PX && Math.abs(targetY - nextY) < SETTLE_DISTANCE_PX;
      frame = isSettled ? 0 : requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!frame) frame = requestAnimationFrame(tick);

      const card = event.target instanceof Element ? event.target.closest<HTMLElement>(".card-glow") : null;
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--cx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--cy", `${event.clientY - rect.top}px`);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(frame);
    };
  }, [x, y]);

  return <motion.div className="layer-spot" style={{ background }} aria-hidden="true" />;
}
