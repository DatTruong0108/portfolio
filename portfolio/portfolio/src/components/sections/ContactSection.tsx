import { CONTACT, CV_UI, SECTIONS } from "@/data/portfolio";
import { Reveal } from "@/components/Reveal";

export function ContactSection() {
  const heading = SECTIONS.find((section) => section.id === "contact")?.label;

  return (
    <section id="contact" className="pt-section-xl pb-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* The prototype shows no visible heading here; keep the outline intact for assistive tech. */}
        <h2 className="sr-only">{heading}</h2>

        <Reveal className="mb-14">
          <p className="mb-5 text-sm text-leaf-text">{CONTACT.eyebrow}</p>
          {/* Measure in the paragraph's own (large) ch, not the wrapper's 16px ch: ~44 characters a line. */}
          <p className="max-w-full text-[clamp(1.3rem,3.2vw,2rem)] leading-relaxed text-pretty text-ink">{CONTACT.message}</p>
        </Reveal>

        <Reveal delay={0.08}>
          <ul className="material grid gap-px overflow-hidden rounded border border-line/60 bg-line/60 sm:grid-cols-2">
            {CONTACT.links.map((link) => {
              // A card with an empty href (the CV, until CV_URL is set) stays inert: no href, no tab stop.
              const isInert = link.href === "";
              const isExternal = /^https?:/.test(link.href);

              return (
                <li key={link.label} className="flex">
                  <a
                    href={isInert ? undefined : link.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    aria-disabled={isInert ? "true" : undefined}
                    title={isInert ? CV_UI.soon : undefined}
                    className="card-glow group flex-1 bg-surface p-7 transition-colors hover:bg-raised hover:[--card-bg:var(--bg-raised)] aria-disabled:cursor-default"
                  >
                    <span className="card-copy block">
                      <span className="mb-2 block text-xs text-ink-muted">{link.label}</span>
                      <span className="block break-all text-ink transition-colors group-hover:text-sea-text">{link.value}</span>
                      {isInert && <span className="sr-only">{CV_UI.soon}</span>}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
