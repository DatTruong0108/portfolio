"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, type Transition, type Variants } from "motion/react";
import { Menu, X } from "lucide-react";
import type { SectionId } from "@/data/portfolio";
import { ThemeToggle } from "@/components/ThemeToggle";

interface HeaderProps {
  handle: string;
  sections: { id: SectionId; label: string }[];
  themeLabels: { toLight: string; toDark: string };
}

const MOBILE_NAV_ID = "mobile-nav";
const EASE_OUT = [0.22, 0.7, 0.2, 1] as const;
const INSTANT: Transition = { duration: 0 };

// Panel: height + opacity. Links: short stagger in, faster reverse stagger out.
const panelVariants: Variants = {
  open: {
    height: "auto",
    opacity: 1,
    transition: { duration: 0.28, ease: EASE_OUT, staggerChildren: 0.04, delayChildren: 0.06 },
  },
  closed: {
    height: 0,
    opacity: 0,
    transition: { duration: 0.2, ease: EASE_OUT, staggerChildren: 0.02, staggerDirection: -1 },
  },
};

const linkVariants: Variants = {
  open: { opacity: 1, y: 0, transition: { duration: 0.22, ease: EASE_OUT } },
  closed: { opacity: 0, y: -6, transition: { duration: 0.14 } },
};

// Reduced motion: same end states, no time. (A variant's own transition beats the
// component's transition prop, so it has to be replaced inside the variants.)
const withoutMotion = (variants: Variants): Variants =>
  Object.fromEntries(Object.entries(variants).map(([name, target]) => [name, { ...(target as object), transition: INSTANT }]));
const PANEL_INSTANT = withoutMotion(panelVariants);
const LINK_INSTANT = withoutMotion(linkVariants);

type Section = HeaderProps["sections"][number];

function SectionLink({ section, isCurrent, onClick }: { section: Section; isCurrent: boolean; onClick?: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <a
      href={`#${section.id}`}
      aria-current={isCurrent ? "true" : undefined}
      className="nav-link touch-target text-ink-muted transition-colors hover:text-sea-text"
      onClick={onClick}
    >
      {section.label}
    </a>
  );
}

const ICON_TRANSITION: Transition = { duration: 0.24, ease: EASE_OUT };

export function Header({ handle, sections, themeLabels }: HeaderProps) {
  const [currentId, setCurrentId] = useState<SectionId | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pendingTargetRef = useRef<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  // Scroll spy: the section crossing the middle band of the viewport is current.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setCurrentId(entry.target.id as SectionId);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sections]);

  // The header's bottom border only appears once the page has scrolled.
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  const indexedSections = sections.filter((section) => section.id !== "home");
  const currentIndex = indexedSections.findIndex((section) => section.id === currentId);
  // Panel links jump after the panel has finished closing: Chrome drops a fragment scroll
  // that starts while the tapped link's container is still animating out.
  const onPanelLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    pendingTargetRef.current = event.currentTarget.hash.slice(1);
    setIsMenuOpen(false);
  };
  const jumpToPendingTarget = () => {
    const id = pendingTargetRef.current;
    pendingTargetRef.current = null;
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    history.pushState(null, "", `#${id}`);
    target.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      <header
        data-scrolled={isScrolled}
        className="site-header fixed inset-x-0 top-0 z-40 border-b border-line/60 bg-canvas/80 backdrop-blur-md"
      >
        {/* Mobile: [logo ... theme menu], then the animated menu panel. md+: the inner row
            dissolves (md:contents) so logo, nav and controls share one line. */}
        <div className="mx-auto max-w-6xl px-5 sm:px-8 md:flex md:h-16 md:items-center md:gap-6">
          <div className="flex h-14 items-center justify-between gap-4 md:contents">
            <a
              href="#home"
              className="touch-target shrink-0 text-sm tracking-tight text-ink transition-colors hover:text-sea-text md:mr-auto"
            >
              <span className="text-ink-muted">~/</span>
              {handle}
            </a>
            <div className="flex items-center gap-2 md:order-last">
              <ThemeToggle toLightLabel={themeLabels.toLight} toDarkLabel={themeLabels.toDark} />
              <button
                type="button"
                className="menu-toggle h-11 w-11 place-items-center rounded border border-line text-ink-muted transition-colors hover:border-leaf hover:text-leaf"
                aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMenuOpen}
                aria-controls={MOBILE_NAV_ID}
                onClick={() => setIsMenuOpen((open) => !open)}
              >
                {/* lucide ships whole icons, so the three bars can no longer fold into the X
                    one by one. Menu and X stay stacked in one cell and cross-fade with a
                    counter-rotation over the same 0.24s — no mount/unmount, no layout shift. */}
                <span className="relative grid h-4 w-4 place-items-center">
                  <motion.span
                    className="absolute inset-0 grid place-items-center"
                    initial={false}
                    animate={isMenuOpen ? { opacity: 0, rotate: -90 } : { opacity: 1, rotate: 0 }}
                    transition={shouldReduceMotion ? INSTANT : ICON_TRANSITION}
                  >
                    <Menu className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  </motion.span>
                  <motion.span
                    className="absolute inset-0 grid place-items-center"
                    initial={false}
                    animate={isMenuOpen ? { opacity: 1, rotate: 0 } : { opacity: 0, rotate: 90 }}
                    transition={shouldReduceMotion ? INSTANT : ICON_TRANSITION}
                  >
                    <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  </motion.span>
                </span>
              </button>
            </div>
          </div>

          {/* Static row: the desktop nav, and the whole mobile nav when JavaScript never runs.
              Once html[data-js] is set, globals.css hides it below md in favour of the panel. */}
          {/* overflow-x-auto is for the no-JS row below md, where six links do not fit at 360px.
              It must stop at md: a non-visible overflow on one axis computes the other to auto,
              and the 44px .touch-target hit areas overflow the 20px line box, so the nav grew a
              vertical scrollbar and clipped its own hit areas. */}
          <nav
            aria-label="Sections"
            className="site-nav -mx-5 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8 md:mx-0 md:overflow-visible md:p-0"
          >
            <ul className="flex gap-5 text-sm md:gap-6">
              {sections.map((section) => (
                <li key={section.id}>
                  <SectionLink section={section} isCurrent={currentId === section.id} />
                </li>
              ))}
            </ul>
          </nav>

          {/* Mobile panel: mounted only while open, so AnimatePresence can play its exit. */}
          <AnimatePresence initial={false} onExitComplete={jumpToPendingTarget}>
            {isMenuOpen && (
              <motion.nav
                key="mobile-nav"
                id={MOBILE_NAV_ID}
                aria-label="Sections"
                className="overflow-hidden md:hidden"
                variants={shouldReduceMotion ? PANEL_INSTANT : panelVariants}
                initial={shouldReduceMotion ? false : "closed"}
                animate="open"
                exit="closed"
              >
                <ul className="site-nav-panel border-t border-line/60 pt-2 pb-3 text-sm">
                  {sections.map((section) => (
                    <motion.li key={section.id} variants={shouldReduceMotion ? LINK_INSTANT : linkVariants}>
                      <SectionLink section={section} isCurrent={currentId === section.id} onClick={onPanelLinkClick} />
                    </motion.li>
                  ))}
                </ul>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Decorative duplicate of the nav for wide screens; hidden from assistive tech and the tab order. */}
      <aside
        className="rail-index fixed top-1/2 left-6 z-30 hidden -translate-y-1/2 min-[1440px]:block"
        aria-hidden="true"
      >
        <div className="rail-track">
          <span
            className="rail-marker"
            style={{
              transform: `translateY(calc(${Math.max(currentIndex, 0)} * var(--rail-item)))`,
              opacity: currentIndex >= 0 ? 1 : 0,
            }}
          />
          {indexedSections.map((section, index) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              tabIndex={-1}
              className="rail-item"
              data-current={currentId === section.id}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <span className="rail-label">{section.label}</span>
            </a>
          ))}
        </div>
      </aside>
    </>
  );
}
