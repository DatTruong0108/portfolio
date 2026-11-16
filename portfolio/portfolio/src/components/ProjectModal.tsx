"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, X } from "lucide-react";
import type { ModalCopy, Project } from "@/data/portfolio";

const TITLE_ID = "project-modal-title";
// `summary` is a tab stop too: without it the trap cannot reach the "more details" toggle.
const FOCUSABLE = 'a[href], button:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

interface ProjectModalProps {
  projects: Project[];
  copy: ModalCopy;
}

// Any element with data-open="<project id>" opens this modal: project cards, experience
// tags and skill bubbles. data-return-focus="<element id>" overrides where focus returns.
export function ProjectModal({ projects, copy }: ProjectModalProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const project = projects.find((item) => item.id === openId);

  const close = useCallback(() => setOpenId(null), []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const opener = event.target.closest<HTMLElement>("[data-open]");
      if (!opener?.dataset.open) return;
      // Transient openers (skill bubbles) name a stable element to return focus to.
      const returnTarget = opener.dataset.returnFocus ? document.getElementById(opener.dataset.returnFocus) : null;
      openerRef.current = returnTarget ?? opener;
      setOpenId(opener.dataset.open);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // While open: lock page scroll, make everything else inert, focus the close button,
  // trap Tab, close on Esc. On close: undo all of it and return focus to the opener.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!openId || !dialog) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const background = Array.from(document.body.children).filter(
      (element): element is HTMLElement => element instanceof HTMLElement && element !== dialog,
    );
    background.forEach((element) => element.setAttribute("inert", ""));
    dialog.querySelector<HTMLElement>("[data-close]")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      background.forEach((element) => element.removeAttribute("inert"));
      root.style.overflow = previousOverflow;
      openerRef.current?.focus();
    };
  }, [openId, close]);

  if (!project) return null;

  // Headline outcomes first (see Project.highlights); the rest sit behind a native <details>.
  const visibleHighlights = project.highlights.slice(0, copy.highlightsVisible);
  const moreHighlights = project.highlights.slice(copy.highlightsVisible);
  const renderHighlight = (highlight: string) => (
    <li key={highlight} className="flex gap-3 text-sm leading-relaxed text-ink">
      <span className="shrink-0 text-leaf" aria-hidden="true">
        –
      </span>
      <span>{highlight}</span>
    </li>
  );

  return createPortal(
    <div ref={dialogRef} className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby={TITLE_ID}>
      <div className="sheet-backdrop absolute inset-0" onClick={close} aria-hidden="true" />
      <div className="pointer-events-none relative flex h-full w-full items-end justify-center sm:items-center sm:p-6">
        <div className="sheet material-lg pointer-events-auto relative flex max-h-[92svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-xl border border-line bg-surface sm:max-h-[86svh] sm:rounded-xl">
          <button
            type="button"
            data-close=""
            onClick={close}
            aria-label={copy.close}
            className="absolute top-3 right-3 z-10 grid h-11 w-11 place-items-center rounded border border-line bg-surface text-ink-muted transition-colors hover:border-leaf hover:text-leaf"
          >
            <X className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
          </button>

          <div className="sheet-body overflow-y-auto p-7 sm:p-9">
            <p className="mb-3 pr-12 text-xs text-ink-muted">
              {project.org} · {project.period}
            </p>
            <h2 id={TITLE_ID} className="pr-12 text-[clamp(1.4rem,3.6vw,2rem)] leading-tight text-ink">
              {project.title}
            </h2>
            <p className="mt-3 text-sm text-sea-text">{project.role}</p>
            <p className="mt-5 max-w-[78ch] text-body text-ink-muted">{project.tagline}</p>

            {project.stats && project.stats.length > 0 && (
              <ul
                aria-label={copy.statsLabel}
                className="material-sm mt-7 grid gap-px overflow-hidden rounded border border-line/60 bg-line/60 sm:grid-flow-col sm:auto-cols-fr"
              >
                {project.stats.map((stat) => (
                  <li key={stat} className="bg-surface px-4 py-3 text-sm leading-snug text-ink">
                    {stat}
                  </li>
                ))}
              </ul>
            )}

            <section className="mt-8" aria-labelledby={`${TITLE_ID}-highlights`}>
              <h3 id={`${TITLE_ID}-highlights`} className="mono-label mb-4 text-sm font-normal text-ink-muted">
                {copy.highlightsHeading}
              </h3>
              <ul className="max-w-[78ch] space-y-3">{visibleHighlights.map(renderHighlight)}</ul>

              {moreHighlights.length > 0 && (
                <details className="group mt-3 max-w-[78ch]">
                  <summary className="touch-target inline-flex cursor-pointer list-none items-center gap-2 rounded text-sm text-sea-text transition-colors hover:text-leaf-text [&::-webkit-details-marker]:hidden">
                    <ChevronDown
                      className="h-4 w-4 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <span className="group-open:hidden">
                      {copy.moreDetails} ({moreHighlights.length})
                    </span>
                    <span className="hidden group-open:inline">{copy.lessDetails}</span>
                  </summary>
                  <ul className="mt-3 space-y-3">{moreHighlights.map(renderHighlight)}</ul>
                </details>
              )}
            </section>

            <section className="mt-8" aria-labelledby={`${TITLE_ID}-stack`}>
              <h3 id={`${TITLE_ID}-stack`} className="mono-label mb-4 text-sm font-normal text-ink-muted">
                {copy.stackHeading}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <li key={tech} className="tag rounded px-3 py-1.5 text-xs text-ink">
                    {tech}
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-8 space-y-4 border-t border-line/70 pt-6">
              {/* A live URL leads as the primary action. Company source stays private: a repo listed
                  on one is a public write-up (see privateSourceDocs). */}
              {(project.links?.live || project.links?.repos?.length) && (
                <div className="flex flex-wrap gap-3">
                  {project.links?.live && (
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="touch-target rounded border border-leaf-text bg-leaf-text px-4 py-2.5 text-sm text-canvas transition-colors hover:bg-transparent hover:text-leaf-text"
                    >
                      {copy.live}
                    </a>
                  )}
                  {/* One button per repository: a project can be split across several
                      (frontend/backend, a separate service). An unlabelled single repo keeps
                      the plain "View on GitHub"; labelled ones read "GitHub · Frontend". */}
                  {project.links?.repos?.map((repo, index) => (
                    <a
                      key={repo.label ?? index}
                      href={repo.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="touch-target rounded border border-leaf px-4 py-2.5 text-sm text-leaf-text transition-colors hover:bg-leaf-text hover:text-canvas"
                    >
                      {repo.label ? `${copy.githubPrefix} · ${repo.label}` : copy.github}
                    </a>
                  ))}
                </div>
              )}
              {project.kind === "company" && (
                <p className="text-xs leading-relaxed text-ink-muted">
                  {project.links?.repos?.length ? copy.privateSourceDocs : copy.privateSource}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
