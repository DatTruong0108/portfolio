import { ABOUT } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";

export function AboutSection() {
  return (
    <section id="about" className="pt-section-sm pb-section-md">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading sectionId="about" />

        <Reveal className="mb-12 lg:mb-14">
          <figure className="copy-surface pull-quote max-w-[56ch]">
            <blockquote className="text-lg leading-relaxed text-ink">{ABOUT.quote}</blockquote>
            <figcaption className="mt-3 text-xs leading-relaxed text-ink-muted">{ABOUT.quoteCaption}</figcaption>
          </figure>
        </Reveal>

        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <Reveal delay={0.08} className="copy-surface max-w-[78ch] space-y-5 text-body text-ink-muted">
            {ABOUT.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </Reveal>

          <Reveal delay={0.16}>
            <dl className="space-y-6 text-sm">
              {ABOUT.facts.map((fact) => (
                <div key={fact.term}>
                  <dt className="mb-1 text-ink-muted">{fact.term}</dt>
                  <dd className="leading-relaxed text-ink">
                    {fact.primary}
                    {fact.secondary?.map((line) => (
                      <span key={line} className="block text-ink-muted">
                        {line}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
