"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Movement beyond this is a drag; below it, the pointer-up is an ordinary click.
const DRAG_THRESHOLD_PX = 6;
const SCROLL_SETTLE_MS = 90;

interface CarouselState {
  railRef: RefObject<HTMLUListElement | null>;
  count: number;
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  getCentredIndex: () => number;
  goTo: (index: number) => void;
}

const CarouselContext = createContext<CarouselState | null>(null);

function useCarousel() {
  const state = useContext(CarouselContext);
  if (!state) throw new Error("Carousel parts must render inside <ProjectCarousel>");
  return state;
}

const getSlides = (rail: HTMLUListElement | null) =>
  rail ? (Array.from(rail.children) as HTMLElement[]) : [];

function isEditableTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

export function ProjectCarousel({ count, children }: { count: number; children: ReactNode }) {
  const railRef = useRef<HTMLUListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const getCentredIndex = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return 0;
    // The first and last cards can never reach the centre (no room beyond them), so the
    // scroll ends map to them explicitly; otherwise pick the card nearest the centre.
    const maxScrollLeft = rail.scrollWidth - rail.clientWidth;
    if (rail.scrollLeft <= 1) return 0;
    if (rail.scrollLeft >= maxScrollLeft - 1) return rail.children.length - 1;
    const centre = rail.scrollLeft + rail.clientWidth / 2;
    let closest = 0;
    let closestDistance = Infinity;
    getSlides(rail).forEach((slide, index) => {
      const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - centre);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = index;
      }
    });
    return closest;
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const rail = railRef.current;
      const slides = getSlides(rail);
      const slide = slides[Math.max(0, Math.min(slides.length - 1, index))];
      if (!rail || !slide) return;
      rail.scrollTo({
        left: slide.offsetLeft - (rail.clientWidth - slide.offsetWidth) / 2,
        behavior: shouldReduceMotion ? "auto" : "smooth",
      });
    },
    [shouldReduceMotion],
  );

  // Arrow keys also browse while the projects section fills the middle of the viewport.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (isEditableTarget(event.target)) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const section = railRef.current?.closest("section");
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const middle = window.innerHeight / 2;
      if (rect.top > middle || rect.bottom < middle) return;
      event.preventDefault();
      goTo(getCentredIndex() + (event.key === "ArrowRight" ? 1 : -1));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goTo, getCentredIndex]);

  const value = useMemo(
    () => ({ railRef, count, activeIndex, setActiveIndex, getCentredIndex, goTo }),
    [count, activeIndex, getCentredIndex, goTo],
  );

  return <CarouselContext.Provider value={value}>{children}</CarouselContext.Provider>;
}

export function CarouselRail({ label, children }: { label: string; children: ReactNode }) {
  const { railRef, setActiveIndex, getCentredIndex, goTo } = useCarousel();

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    let isPointerDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let maxDistance = 0;
    let shouldSuppressClick = false;
    let settleTimer = 0;

    const onPointerMove = (event: PointerEvent) => {
      if (!isPointerDown) return;
      const deltaX = event.clientX - startX;
      maxDistance = Math.max(maxDistance, Math.abs(deltaX));
      if (maxDistance <= DRAG_THRESHOLD_PX) return;
      if (!rail.hasAttribute("data-dragging")) {
        rail.setAttribute("data-dragging", "");
        window.getSelection()?.removeAllRanges();
      }
      rail.scrollLeft = startScrollLeft - deltaX;
    };

    const onPointerUp = () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("pointercancel", onPointerUp);
      if (maxDistance > DRAG_THRESHOLD_PX) {
        shouldSuppressClick = true;
        rail.removeAttribute("data-dragging");
        goTo(getCentredIndex());
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      // Touch keeps native scrolling and snap; drag is for mouse and pen.
      if (event.button !== 0 || event.pointerType === "touch") return;
      isPointerDown = true;
      maxDistance = 0;
      shouldSuppressClick = false;
      startX = event.clientX;
      startScrollLeft = rail.scrollLeft;
      // Deliberately NOT rail.setPointerCapture(): capturing retargets the follow-up click
      // to the rail, closest("[data-open]") returns null and cards stop opening.
      // Document-level listeners track the drag instead.
      document.addEventListener("pointermove", onPointerMove);
      document.addEventListener("pointerup", onPointerUp);
      document.addEventListener("pointercancel", onPointerUp);
    };

    // Capture phase, so a drag's trailing click never reaches the modal's opener.
    const onClickCapture = (event: MouseEvent) => {
      if (!shouldSuppressClick) return;
      shouldSuppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      goTo(getCentredIndex() + (event.key === "ArrowRight" ? 1 : -1));
    };

    const onScroll = () => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => setActiveIndex(getCentredIndex()), SCROLL_SETTLE_MS);
    };

    rail.addEventListener("pointerdown", onPointerDown);
    rail.addEventListener("click", onClickCapture, true);
    rail.addEventListener("keydown", onKeyDown);
    rail.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      onPointerUp();
      window.clearTimeout(settleTimer);
      rail.removeEventListener("pointerdown", onPointerDown);
      rail.removeEventListener("click", onClickCapture, true);
      rail.removeEventListener("keydown", onKeyDown);
      rail.removeEventListener("scroll", onScroll);
    };
  }, [railRef, setActiveIndex, getCentredIndex, goTo]);

  return (
    // Without JavaScript this is a natively scrollable, focusable list.
    <ul ref={railRef} className="rail" tabIndex={0} aria-label={label}>
      {children}
    </ul>
  );
}

export function CarouselControls({ previousLabel, nextLabel }: { previousLabel: string; nextLabel: string }) {
  const { count, activeIndex, goTo } = useCarousel();
  const buttonClass =
    "grid h-11 w-11 place-items-center rounded border border-line text-ink-muted transition-colors hover:border-sea hover:text-sea disabled:cursor-default disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink-muted";

  return (
    <div className="js-only flex items-center gap-2">
      <button
        type="button"
        className={buttonClass}
        aria-label={previousLabel}
        disabled={activeIndex === 0}
        onClick={() => goTo(activeIndex - 1)}
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
      </button>
      <button
        type="button"
        className={buttonClass}
        aria-label={nextLabel}
        disabled={activeIndex === count - 1}
        onClick={() => goTo(activeIndex + 1)}
      >
        <ChevronRight className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
      </button>
    </div>
  );
}

interface CarouselDotsProps {
  titles: string[];
  groupLabel: string;
  goToLabel: string;
}

// Clickable dots plus a "02 / 06" counter. Each dot is a 44x44 button around the small bar,
// so hit areas meet but never overlap.
export function CarouselDots({ titles, groupLabel, goToLabel }: CarouselDotsProps) {
  const { count, activeIndex, goTo } = useCarousel();
  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    <div className="js-only mt-3 flex items-center">
      {/* min-w-0 + flex-wrap: the nine 44px buttons are 396px wide, more than a phone row
          (335px at 375px). A flex item cannot shrink below its content without min-w-0, so the
          group pushed the page wider; now the dots wrap onto a second row instead. */}
      <div role="group" aria-label={groupLabel} className="flex min-w-0 flex-wrap">
        {titles.map((title, index) => (
          <button
            key={title}
            type="button"
            className="flex h-11 w-11 items-center"
            aria-label={`${goToLabel} ${title}`}
            aria-current={index === activeIndex ? "true" : undefined}
            onClick={() => goTo(index)}
          >
            <span
              data-active={index === activeIndex}
              className="h-1 w-3 rounded-full bg-line transition-all duration-300 data-[active=true]:w-8 data-[active=true]:bg-sea"
            />
          </button>
        ))}
      </div>
      <span className="shrink-0 text-xs text-ink-muted tabular-nums" aria-hidden="true">
        {pad(activeIndex + 1)} / {pad(count)}
      </span>
    </div>
  );
}
