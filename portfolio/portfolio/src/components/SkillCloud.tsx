"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

const CHIP_SELECTOR = "[data-skill-chip]";
const HIDE_DELAY_MS = 180;
const GAP_PX = 12;
const HEADER_CLEARANCE_PX = 72; // keep bubbles below the fixed header

interface BubbleProject {
  id: string;
  title: string;
  org: string;
}

interface ActiveSkill {
  chipId: string;
  label: string;
  projectIds: string[];
  shouldFocusFirst: boolean;
}

interface SkillCloudProps {
  projects: BubbleProject[];
  bubblesId: string; // the chips' aria-controls target
  bubblesLabel: string;
  children: ReactNode;
}

// Wraps the server-rendered skill chips. A chip is a <button data-skill-chip> carrying
// data-label and data-projects; skills without projects render as plain, unfocusable chips.
export function SkillCloud({ projects, bubblesId, bubblesLabel, children }: SkillCloudProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef(0);
  const [active, setActive] = useState<ActiveSkill | null>(null);

  const cancelHide = () => window.clearTimeout(hideTimerRef.current);
  const hide = useCallback(() => {
    window.clearTimeout(hideTimerRef.current);
    setActive(null);
  }, []);
  const scheduleHide = () => {
    cancelHide();
    hideTimerRef.current = window.setTimeout(hide, HIDE_DELAY_MS);
  };

  const show = (chip: HTMLElement, shouldFocusFirst: boolean) => {
    cancelHide();
    const projectIds = (chip.dataset.projects ?? "").split(",").filter(Boolean);
    if (!projectIds.length) return;
    setActive((current) =>
      current?.chipId === chip.id && !shouldFocusFirst
        ? current
        : { chipId: chip.id, label: chip.dataset.label ?? "", projectIds, shouldFocusFirst },
    );
  };

  // Mirror the active skill onto the server-rendered chips.
  useEffect(() => {
    const chips = wrapRef.current?.querySelectorAll<HTMLElement>(CHIP_SELECTOR) ?? [];
    chips.forEach((chip) => {
      const isActive = chip.id === active?.chipId;
      chip.dataset.active = String(isActive);
      chip.setAttribute("aria-expanded", String(isActive));
    });
  }, [active]);

  // Place the bubbles: above the chip when there is room inside the cloud and below the
  // header, otherwise below; flip back up if below would leave the viewport. Horizontally
  // clamped so they never cross the cloud's edges.
  const place = useCallback((chipId: string) => {
    const wrap = wrapRef.current;
    const layer = layerRef.current;
    const chip = document.getElementById(chipId);
    if (!wrap || !layer || !chip) return;

    const wrapRect = wrap.getBoundingClientRect();
    const chipRect = chip.getBoundingClientRect();
    const height = layer.offsetHeight;
    const width = layer.offsetWidth;

    const fitsAbove =
      chipRect.top - wrapRect.top >= height + GAP_PX && chipRect.top - GAP_PX - height >= HEADER_CLEARANCE_PX;
    const fitsBelowViewport = chipRect.bottom + GAP_PX + height <= window.innerHeight;
    const fitsAboveViewport = chipRect.top - GAP_PX - height >= HEADER_CLEARANCE_PX;
    let placeAbove = fitsAbove || (!fitsBelowViewport && fitsAboveViewport);
    let viewportTop = placeAbove ? chipRect.top - GAP_PX - height : chipRect.bottom + GAP_PX;
    if (!fitsBelowViewport && !fitsAboveViewport) {
      // A tall stack on a short screen fits on neither side: take the roomier side and slide
      // the stack back inside the visible viewport, overlapping the chip if it must.
      placeAbove = chipRect.top - HEADER_CLEARANCE_PX > window.innerHeight - chipRect.bottom;
      viewportTop = placeAbove ? chipRect.top - GAP_PX - height : chipRect.bottom + GAP_PX;
      viewportTop = Math.max(HEADER_CLEARANCE_PX, Math.min(viewportTop, window.innerHeight - height - GAP_PX));
    }

    const left = Math.max(0, Math.min(chipRect.left - wrapRect.left, wrapRect.width - width));
    const top = viewportTop - wrapRect.top;

    layer.style.left = `${left}px`;
    layer.style.top = `${top}px`;
    layer.dataset.placement = placeAbove ? "above" : "below";
    layer.style.visibility = "visible";
  }, []);

  // Before paint, so the bubbles never flash in the wrong place.
  useLayoutEffect(() => {
    if (!active) return;
    place(active.chipId);
    if (active.shouldFocusFirst) layerRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [active, place]);

  // Scrolling moves the chip: re-place while keyboard focus is in the cloud (focusing a chip
  // near the viewport edge scrolls the page itself), otherwise drop the bubbles.
  // A pointer press anywhere outside the cloud also dismisses them (touch has no hover-out).
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const onScroll = () => {
      if (wrapRef.current?.contains(document.activeElement)) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => place(active.chipId));
      } else {
        hide();
      }
    };
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!(event.target instanceof Node) || !wrapRef.current?.contains(event.target)) hide();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [active, hide, place]);

  useEffect(() => () => window.clearTimeout(hideTimerRef.current), []);

  const chipFrom = (target: EventTarget) =>
    target instanceof Element ? target.closest<HTMLElement>(CHIP_SELECTOR) : null;
  const isInLayer = (target: EventTarget | null) =>
    target instanceof Node && !!layerRef.current?.contains(target);

  const onPointerOver = (event: PointerEvent<HTMLDivElement>) => {
    // Touch has no hover: a tap fires pointerover then click, and click handles it.
    if (event.pointerType === "touch") return;
    const chip = chipFrom(event.target);
    if (chip) show(chip, false);
    else if (isInLayer(event.target)) cancelHide();
  };

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const chip = chipFrom(event.target);
    if (chip) show(chip, false);
    else if (isInLayer(event.target)) cancelHide();
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!(event.relatedTarget instanceof Node) || !wrapRef.current?.contains(event.relatedTarget)) hide();
  };

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const chip = chipFrom(event.target);
    if (!chip) return;
    // event.detail === 0: activated from the keyboard, so move focus into the bubbles.
    // A pointer click only ever opens: it follows the hover that already opened them, so
    // toggling here would close them again (and hide them entirely on touch).
    show(chip, event.detail === 0);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const chip = chipFrom(event.target);
    if (chip && event.key === "ArrowDown") {
      event.preventDefault();
      show(chip, true);
      return;
    }
    if (!active) return;
    const activeChip = document.getElementById(active.chipId);
    if (event.key === "Escape") {
      event.preventDefault();
      hide();
      activeChip?.focus();
      return;
    }
    if (event.key !== "Tab" || !isInLayer(event.target)) return;
    const bubbles = Array.from(layerRef.current?.querySelectorAll<HTMLElement>("button") ?? []);
    if (event.shiftKey && event.target === bubbles[0]) {
      event.preventDefault();
      activeChip?.focus();
    } else if (!event.shiftKey && event.target === bubbles[bubbles.length - 1]) {
      // The bubbles live at the end of the cloud; continue to the chip after the active one.
      const chips = Array.from(wrapRef.current?.querySelectorAll<HTMLElement>(CHIP_SELECTOR) ?? []);
      const next = chips[chips.findIndex((item) => item.id === active.chipId) + 1];
      if (next) {
        event.preventDefault();
        next.focus();
      } else {
        hide();
      }
    }
  };

  return (
    <div
      ref={wrapRef}
      className="relative"
      onPointerOver={onPointerOver}
      onPointerLeave={scheduleHide}
      onFocus={onFocus}
      onBlur={onBlur}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      {children}
      {active && (
        <div
          key={active.chipId}
          ref={layerRef}
          id={bubblesId}
          role="group"
          aria-label={`${bubblesLabel} ${active.label}`}
          className="bubble absolute z-20 flex w-56 flex-col gap-2"
          style={{ visibility: "hidden" }}
        >
          {active.projectIds.map((id) => {
            const project = projects.find((item) => item.id === id);
            if (!project) return null;
            return (
              <button
                key={id}
                type="button"
                data-open={id}
                data-return-focus={active.chipId}
                className="rounded border border-leaf/60 bg-raised material px-3 py-2.5 text-left text-xs leading-snug text-ink transition-colors hover:border-leaf hover:text-leaf-text"
              >
                {project.title}
                <span className="mt-1 block text-ink-muted">{project.org}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
