import { PROJECTS, PROJECTS_UI } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { CoverImage } from "@/components/CoverImage";
import { CarouselControls, CarouselDots, CarouselRail, ProjectCarousel } from "@/components/ProjectCarousel";

const CARD_TAG_LIMIT = 4;
// Card width: min(86vw, 460px) (see .slide); 86vw reaches 460px at ~535px viewport.
const COVER_SIZES = "(min-width: 535px) 460px, 86vw";

// Cards are server-rendered children of the client carousel, so their text stays in the
// static HTML. Each title is a button whose ::after stretches over the whole card.
export function ProjectsSection() {
  return (
    <section id="projects" className="projects-plate py-section-lg">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ProjectCarousel count={PROJECTS.length}>
          <SectionHeading
            sectionId="projects"
            className="mb-5"
            actions={<CarouselControls previousLabel={PROJECTS_UI.previous} nextLabel={PROJECTS_UI.next} />}
          />
          <Reveal delay={0.06}>
            <p className="js-only mb-10 text-sm text-ink-muted">{PROJECTS_UI.hint}</p>
          </Reveal>

          <Reveal delay={0.12}>
            <CarouselRail label={PROJECTS_UI.railLabel}>
              {PROJECTS.map((project, index) => {
                const hiddenTagCount = project.tech.length - CARD_TAG_LIMIT;

                return (
                  <li key={project.id} className="slide">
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
                          // First card is above the fold on short screens; the rest stay lazy.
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
                            {hiddenTagCount > 0 && (
                              <li className="px-2 py-1 text-[11px] text-ink-muted">+{hiddenTagCount}</li>
                            )}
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
                  </li>
                );
              })}
            </CarouselRail>
            <CarouselDots titles={PROJECTS.map((project) => project.title)} groupLabel={PROJECTS_UI.dotsLabel} goToLabel={PROJECTS_UI.goTo} />
          </Reveal>
        </ProjectCarousel>
      </div>
    </section>
  );
}
