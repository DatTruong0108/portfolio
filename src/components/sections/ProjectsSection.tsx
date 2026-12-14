import { PROJECTS, PROJECTS_UI, formatProjectYears, type Project } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { CoverImage } from "@/components/CoverImage";

const CARD_TAG_LIMIT = 4;
// One column below md, two from md: the card is at most (1152 - 64 - 20) / 2 = 534px wide.
const COVER_SIZES = "(min-width: 768px) 534px, 100vw";

// Array order is the display order (see PROJECTS): featured first, the rest under "Also built".
const FEATURED = PROJECTS.filter((project) => project.featured);
const OTHERS = PROJECTS.filter((project) => !project.featured);

// Server-rendered, so the text is in the static HTML. Each title is a button whose ::after
// stretches over the whole card; the modal opens it through the document-level data-open listener.
function ProjectCard({ project, index }: { project: Project; index: number }) {
  const hiddenTagCount = project.tech.length - CARD_TAG_LIMIT;

  return (
    <li>
      {/* Each card reveals on its own: one Reveal around the whole stack would wait for 12% of a
          2,500px column to be visible before fading in the first card. */}
      <Reveal className="h-full" delay={(index % 2) * 0.06}>
        <article className="card-glow project-card material group h-full overflow-hidden rounded-lg border border-line bg-surface hover:border-sea/70">
          {/* Fixed 2:1 box: a screenshot of any size is cropped (object-cover), never
              resizes the card. The glyph sits underneath as the fallback. */}
          <div className="cover grid aspect-2/1 place-items-center">
            <span className="cover-glyph text-ink select-none" aria-hidden="true">
              {project.glyph}
            </span>
            <CoverImage
              src={project.cover.src}
              alt={project.cover.alt}
              fill
              sizes={COVER_SIZES}
              className="cover-image object-cover"
              loading={index === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : undefined}
            />
            <span className="cover-badge tag absolute top-4 left-4 rounded px-2 py-1 text-[11px] text-ink-muted">
              {project.kind}
            </span>
          </div>

          <div className="p-6">
            <div className="card-copy">
              <p className="mb-2 text-xs text-ink-muted">
                {project.org} · {project.period}
              </p>
              <h3 className="text-lg leading-snug text-ink">
                <button
                  type="button"
                  data-open={project.id}
                  className="card-open text-left transition-colors group-hover:text-sea-text"
                >
                  {project.title}
                </button>
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{project.tagline}</p>

              {project.stats && project.stats.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                  {project.stats.map((stat) => (
                    <li key={stat} className="flex gap-2 text-xs leading-relaxed text-ink">
                      <span className="shrink-0 text-leaf" aria-hidden="true">
                        –
                      </span>
                      <span>{stat}</span>
                    </li>
                  ))}
                </ul>
              )}

              <ul className="mt-5 flex flex-wrap gap-2">
                {project.tech.slice(0, CARD_TAG_LIMIT).map((tech) => (
                  <li key={tech} className="tag rounded px-2 py-1 text-[11px] text-ink-muted">
                    {tech}
                  </li>
                ))}
                {hiddenTagCount > 0 && <li className="px-2 py-1 text-[11px] text-ink-muted">+{hiddenTagCount}</li>}
              </ul>

              <p
                className="js-only mt-6 text-xs text-ink-muted transition-colors group-hover:text-leaf-text"
                aria-hidden="true"
              >
                {PROJECTS_UI.openDetails}
              </p>
            </div>
          </div>
        </article>
      </Reveal>
    </li>
  );
}

// One line per project: title, organisation, years. The whole row opens the modal.
function ProjectRow({ project }: { project: Project }) {
  return (
    <li className="card-glow group py-3 transition-colors first:rounded-t-lg last:rounded-b-lg hover:bg-raised hover:[--card-bg:var(--bg-raised)]">
      <div className="card-copy mx-3 flex flex-col gap-1 py-1 sm:flex-row sm:items-baseline sm:gap-6">
        <h4 className="text-base leading-snug text-ink sm:flex-1">
          <button
            type="button"
            data-open={project.id}
            className="card-open text-left transition-colors group-hover:text-sea-text"
          >
            {project.title}
          </button>
        </h4>
        {/* Below sm the organisation and the years share one line; from sm they are columns. */}
        <div className="flex items-baseline justify-between gap-4 text-xs text-ink-muted sm:contents">
          <p>{project.org}</p>
          <p className="shrink-0 tabular-nums sm:w-28 sm:text-right">{formatProjectYears(project.period)}</p>
        </div>
      </div>
    </li>
  );
}

export function ProjectsSection() {
  return (
    <section id="projects" className="projects-plate py-section-lg">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading sectionId="projects" />

        <ul aria-label={PROJECTS_UI.featuredLabel} className="grid gap-5 md:grid-cols-2">
          {FEATURED.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </ul>

        {OTHERS.length > 0 && (
          <Reveal delay={0.1} className="mt-14 lg:mt-16">
            <h3 className="copy-surface copy-surface-tight mono-label mb-4 inline-block text-sm text-ink-muted">
              {PROJECTS_UI.alsoBuilt}
            </h3>
            <ul className="material divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {OTHERS.map((project) => (
                <ProjectRow key={project.id} project={project} />
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
