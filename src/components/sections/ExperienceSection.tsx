import { EXPERIENCE, getProject, isCurrentRole } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";

export function ExperienceSection() {
  return (
    <section id="experience" className="pt-section-md pb-section-sm">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading sectionId="experience" />

        <ol className="relative ml-1 space-y-14 border-l border-line/70">
          {EXPERIENCE.map((entry, index) => {
            // Study is context, not a job: lighter text and a muted ring. Its dates may overlap a job's.
            const isStudy = entry.kind === "study";

            return (
              <li key={entry.id}>
                <Reveal delay={index * 0.09} className="relative pl-8 sm:pl-10">
                  <span
                    className="timeline-node"
                    data-current={isCurrentRole(entry)}
                    data-kind={isStudy ? "study" : undefined}
                    aria-hidden="true"
                  />
                  <p className="text-xs text-ink-muted">{entry.period}</p>
                  <h3 className={`mt-2 text-lg ${isStudy ? "text-ink-muted" : "text-ink"}`}>{entry.role}</h3>
                  <p className={`mt-1 text-sm ${isStudy ? "text-ink-muted" : "text-sea-text"}`}>{entry.company}</p>
                  <div className="copy-surface copy-surface-tight mt-4 max-w-full">
                    <p className="text-body text-ink-muted">{entry.summary}</p>

                    {entry.bullets.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {entry.bullets.map((bullet) => (
                          <li key={bullet} className="flex gap-3 text-sm leading-relaxed text-ink-muted">
                            <span className="shrink-0 text-leaf" aria-hidden="true">
                              –
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <ul className="mt-5 flex flex-wrap gap-x-2 gap-y-4">
                    {entry.projectIds.map((id) => (
                      <li key={id}>
                        <button
                          type="button"
                          data-open={id}
                          className="tag touch-target rounded px-3 py-1.5 text-xs text-ink-muted transition-colors hover:border-leaf hover:text-leaf-text"
                        >
                          {getProject(id)?.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
