import { FOOTER } from "@/data/portfolio";

export function SiteFooter() {
  return (
    <footer className="relative z-10 pb-12">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Same hairline (and end node) as the section headings, so the page closes in its own vocabulary. */}
        <div className="hairline mb-8" aria-hidden="true" />
        <div className="copy-surface copy-surface-tight flex flex-wrap justify-between gap-3 text-xs text-ink-muted">
          <p>{FOOTER.credit}</p>
          {/* <p>{FOOTER.builtWith}</p> */}
        </div>
      </div>
    </footer>
  );
}
