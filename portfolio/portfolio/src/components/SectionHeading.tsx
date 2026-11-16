import type { ReactNode } from "react";
import { SECTIONS, type SectionId } from "@/data/portfolio";
import { Reveal } from "@/components/Reveal";

interface SectionHeadingProps {
  sectionId: SectionId;
  actions?: ReactNode; // controls placed at the end of the heading row
  className?: string;
}

// Index 01-05 follows the nav order (home excluded), matching the left rail index.
const INDEXED_SECTIONS = SECTIONS.filter((section) => section.id !== "home");

export function SectionHeading({ sectionId, actions, className = "mb-12" }: SectionHeadingProps) {
  const label = SECTIONS.find((section) => section.id === sectionId)?.label;
  const index = String(INDEXED_SECTIONS.findIndex((section) => section.id === sectionId) + 1).padStart(2, "0");

  return (
    <Reveal className={`flex flex-wrap items-center gap-4 ${className}`}>
      <div className="copy-surface copy-surface-tight flex items-baseline gap-3">
        <span className="section-index" aria-hidden="true">
          {index}
        </span>
        <h2 className="text-section tracking-tight text-balance text-ink">{label}</h2>
      </div>
      <div className="hairline min-w-10 flex-1" aria-hidden="true" />
      {actions}
    </Reveal>
  );
}
