import { site } from "@/content";
import { Media } from "@/components/media/media";
import { Marquee } from "@/components/site/marquee";
import { Reveal } from "@/components/site/reveal";
import { TallyCta } from "@/components/site/tally-cta";

const { hero, about } = site;

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden pt-32 sm:pt-36 lg:pt-40">
      {/* Soft blue atmosphere — no image weight, no layout cost. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[560px] bg-[linear-gradient(180deg,#f7f9fe_0%,rgba(255,255,255,0)_100%)]" />
        <div className="drift absolute -top-52 right-[-14%] h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(27,57,224,0.12),rgba(27,57,224,0)_62%)] blur-2xl" />
        <div className="absolute top-40 -left-40 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(155,182,255,0.18),rgba(155,182,255,0)_65%)] blur-2xl" />
      </div>

      <div className="shell">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="max-w-2xl">
            <Reveal>
              <span className="eyebrow">{hero.eyebrow}</span>
            </Reveal>

            <Reveal delay={1}>
              <h1 className="display-lg mt-6 text-ink">
                {hero.title.map((line) => (
                  <span
                    key={line.text}
                    className={line.accent ? "accent-italic block" : "block"}
                  >
                    {line.text}
                  </span>
                ))}
              </h1>
            </Reveal>

            <Reveal delay={2}>
              <p className="lead mt-7 max-w-[46ch]">{hero.lead}</p>
            </Reveal>

            <Reveal delay={3}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <TallyCta cta={hero.primaryCta} className="btn btn-primary group">
                  {hero.primaryCta.label}
                  <ArrowIcon />
                </TallyCta>
                <a href={hero.secondaryCta.href} className="btn btn-ghost">
                  {hero.secondaryCta.label}
                </a>
              </div>
            </Reveal>

            <Reveal delay={4}>
              <ul className="mt-9 flex flex-wrap items-center gap-x-2.5 gap-y-2">
                {hero.microPoints.map((point, index) => (
                  <li
                    key={point}
                    className="flex items-center gap-2.5 font-mono text-[9.5px] tracking-[0.12em] text-muted uppercase"
                  >
                    {index > 0 ? (
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-blue/50"
                      />
                    ) : null}
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={2} className="relative mx-auto w-full max-w-[420px] lg:max-w-[500px] lg:mr-0">
            <div
              aria-hidden="true"
              className="absolute -inset-8 -z-10 rounded-[999px] bg-[radial-gradient(circle_at_50%_35%,rgba(27,57,224,0.16),rgba(27,57,224,0)_65%)] blur-2xl"
            />

            <div className="arch relative aspect-[4/5] border border-line bg-ice shadow-[var(--shadow-soft)]">
              <Media
                image={hero.image}
                seed={1}
                label="crew-after-hours.jpg"
                priority
                sizes="(max-width: 1024px) 90vw, 500px"
                className="h-full w-full"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-black/5 ring-inset"
              />
            </div>

            <span
              className="chip float-soft absolute top-16 -left-3 shadow-sm sm:-left-7"
              style={{ animationDelay: "0s" }}
            >
              <span className="h-1 w-1 rounded-full bg-blue" />
              {hero.chips[0]}
            </span>
            <span
              className="chip float-soft absolute right-0 bottom-28 shadow-sm sm:-right-5"
              style={{ animationDelay: "1.6s" }}
            >
              <span className="h-1 w-1 rounded-full bg-blue" />
              {hero.chips[1]}
            </span>

            <p className="mt-5 text-center font-mono text-[9px] tracking-[0.2em] text-muted/60 uppercase">
              {hero.caption}
            </p>
          </Reveal>
        </div>
      </div>

      <div className="mt-16 lg:mt-24">
        <Marquee items={about.values} />
      </div>
    </section>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="btn-arrow"
    >
      <path
        d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
