import { HERO } from "@/data/portfolio";
import { DecodeText } from "@/components/DecodeText";
import { CvButton } from "@/components/CvButton";

// The hero is deliberately not wrapped in <Reveal>: it is the first screen, so it must be
// readable at first paint, from the static HTML, without waiting for JavaScript.
export function HeroSection() {
  return (
    <section id="home" className="hero flex min-h-svh items-center pt-24 pb-16">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <p className="mb-5 text-sm text-leaf-text">{HERO.eyebrow}</p>

        {/* aria-label keeps the accessible name stable while the visible text decodes.
            Tracking tightens only from md: at the smallest size Consolas keeps 1px of air at -0.04em. */}
        <h1
          aria-label={HERO.name}
          className="text-display leading-[0.95] font-bold tracking-[-0.025em] text-balance text-ink md:tracking-[-0.04em]"
        >
          <DecodeText text={HERO.name} caretClassName="hero-caret" />
        </h1>

        <div className="hero-grid mt-7 lg:mt-10">
          <div className="max-w-[78ch] space-y-4 [grid-area:intro]">
            <p className="text-lg text-balance text-sea-text sm:text-xl">{HERO.lead}</p>
            <p className="copy-surface text-body text-ink-muted">{HERO.body}</p>
          </div>

          {/* Evidence first, availability last: the status line is set apart by a dashed rule and
              a muted colour because it is a condition, not an achievement. */}
          <div className="mt-10 [grid-area:proof] lg:mt-0">
            <ul role="list" className="copy-surface hero-proof max-w-[56ch] text-body">
              {HERO.proof.map((line) => (
                <li key={line} className="py-2 text-balance text-ink first:pt-0">
                  {line}
                </li>
              ))}
              <li className="mt-2 border-t border-dashed border-line pt-4 text-sm text-balance text-ink-muted">{HERO.status}</li>
            </ul>
          </div>

          <div className="mt-11 flex flex-wrap items-center gap-3 [grid-area:ctas] lg:mt-10">
            <a
              href={HERO.primaryCta.href}
              className="rounded border border-leaf-text bg-leaf-text px-5 py-3 text-sm text-canvas transition-colors hover:bg-transparent hover:text-leaf-text"
            >
              {HERO.primaryCta.label}
            </a>
            <a
              href={HERO.secondaryCta.href}
              className="rounded border border-line px-5 py-3 text-sm text-ink-muted transition-colors hover:border-sea hover:text-sea-text"
            >
              {HERO.secondaryCta.label}
            </a>
            <CvButton />
          </div>
        </div>
      </div>
    </section>
  );
}
