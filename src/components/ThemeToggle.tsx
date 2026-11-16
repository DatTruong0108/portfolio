"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";
// Shared with the pre-paint script in layout.tsx, which applies the stored theme before first paint.
const STORAGE_KEY = "theme";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

// Must cover the 280ms colour transition in globals.css (html.theme-switching).
const SWITCHING_CLASS = "theme-switching";
const SWITCH_MS = 280;
let switchTimer = 0;

const getTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const getServerTheme = (): Theme => "dark";

export function ThemeToggle({ toLightLabel, toDarkLabel }: { toLightLabel: string; toDarkLabel: string }) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
  const isDark = theme === "dark";

  const toggle = () => {
    const next: Theme = isDark ? "light" : "dark";
    const root = document.documentElement;
    // Colours transition only during the switch; under reduced motion the swap stays instant.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.clearTimeout(switchTimer);
      root.classList.add(SWITCHING_CLASS);
      void root.offsetWidth; // commit the transition rules before the colours change
      switchTimer = window.setTimeout(() => root.classList.remove(SWITCHING_CLASS), SWITCH_MS + 60);
    }
    root.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage unavailable (private mode, blocked): the choice lasts for this page view only.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? toLightLabel : toDarkLabel}
      className="js-only grid h-11 w-11 place-items-center rounded border border-line text-ink-muted transition-colors hover:border-leaf hover:text-leaf"
    >
      {/* strokeWidth 1.6 (lucide defaults to 2): the heavier weight reads as a different
          icon family next to the thin hairlines and mono type. */}
      {isDark ? (
        <Moon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
      )}
    </button>
  );
}
