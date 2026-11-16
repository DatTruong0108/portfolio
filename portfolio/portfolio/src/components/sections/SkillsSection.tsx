import { PROJECTS, SKILL_GROUPS, SKILLS, SKILLS_UI } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { SkillCloud } from "@/components/SkillCloud";

const BUBBLES_ID = "skill-bubbles";
const CHIP_CLASS = "material-sm rounded border border-line bg-surface px-3 py-2 text-sm text-ink";

// Chips are server-rendered; SkillCloud adds the hover/focus bubbles. Skills without
// projects stay plain chips: nothing to float up, so nothing to focus.
export function SkillsSection() {
  const bubbleProjects = PROJECTS.map(({ id, title, org }) => ({ id, title, org }));

  return (
    <section id="skills" className="pt-section-sm pb-section-md">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeading sectionId="skills" className="mb-5" />
        <Reveal delay={0.06}>
          <p className="js-only mb-12 text-sm text-ink-muted">{SKILLS_UI.hint}</p>
        </Reveal>

        <Reveal delay={0.12}>
          <SkillCloud projects={bubbleProjects} bubblesId={BUBBLES_ID} bubblesLabel={SKILLS_UI.bubblesLabel}>
            <div className="grid gap-10 sm:grid-cols-2">
              {SKILL_GROUPS.map((group) => (
                <div key={group.id}>
                  <h3 className="mono-label copy-surface copy-surface-tight mb-4 w-fit text-sm font-normal text-ink-muted">
                    <span aria-hidden="true">{"// "}</span>
                    {group.label}
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {SKILLS.filter((skill) => skill.group === group.id).map((skill) => (
                      <li key={skill.id}>
                        {skill.projectIds.length > 0 ? (
                          <button
                            type="button"
                            id={`skill-${skill.id}`}
                            data-skill-chip=""
                            data-label={skill.label}
                            data-projects={skill.projectIds.join(",")}
                            aria-expanded="false"
                            aria-controls={BUBBLES_ID}
                            className={`chip touch-target ${CHIP_CLASS}`}
                          >
                            {skill.label}
                            <span className="ml-2 text-[11px] text-ink-muted">{skill.projectIds.length}</span>
                          </button>
                        ) : (
                          <span className={`block ${CHIP_CLASS}`}>{skill.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </SkillCloud>
        </Reveal>
      </div>
    </section>
  );
}
