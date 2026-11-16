import { HERO } from "@/data/portfolio";
import { Reveal } from "@/components/Reveal";
import { DecodeText } from "@/components/DecodeText";
import { CvButton } from "@/components/CvButton";

export function HeroSection() {
  return (
    <section id="home" className="hero flex min-h-svh items-center pt-24 pb-16">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Reveal delay={0.06}>
          <p className="mb-5 text-sm text-leaf-text">{HERO.eyebrow}</p>
        </Reveal>

        <Reveal delay={0.12}>
          {/* aria-label keeps the accessible name stable while the visible text decodes.
              Tracking tightens only from md: at the smallest size Consolas keeps 1px of air at -0.04em. */}
          <h1
            aria-label={HERO.name}
            className="text-display leading-[0.95] font-bold tracking-[-0.025em] text-balance text-ink md:tracking-[-0.04em]"
          >
            <DecodeText text={HERO.name} caretClassName="hero-caret" />
          </h1>
        </Reveal>

        <div className="hero-grid mt-7 lg:mt-10">
          <Reveal delay={0.22} className="max-w-[78ch] space-y-4 [grid-area:intro]">
            <p className="text-lg text-balance text-sea-text sm:text-xl">{HERO.lead}</p>
            <p className="copy-surface text-body text-ink-muted">{HERO.body}</p>
          </Reveal>

          <Reveal delay={0.3} className="mt-10 [grid-area:quote] lg:mt-0">
            <figure className="copy-surface pull-quote max-w-[56ch]">
              <blockquote className="text-lg leading-relaxed text-ink">{HERO.quote}</blockquote>
              <figcaption className="mt-3 text-xs leading-relaxed text-ink-muted">{HERO.quoteCaption}</figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.38} className="mt-11 flex flex-wrap items-center gap-3 [grid-area:ctas] lg:mt-10">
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
          </Reveal>
        </div>
      </div>
    </section>
  );
}
