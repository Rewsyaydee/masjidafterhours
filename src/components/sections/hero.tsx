import type { HeroData, PageSection } from "@/content";
import { Plate } from "@/components/site/plate";
import { Ticker } from "@/components/site/ticker";
import { TallyCta } from "@/components/site/tally-cta";
import { cn } from "@/lib/cn";
import { focalToPosition } from "@/lib/content/media";
import { HERO_ART_HEIGHT, resolveButton } from "@/lib/content/page";

/**
 * Hero — artwork band across the top edge, headline on clean paper, ticker
 * along the bottom. The artwork is its own editable slot and never shares a
 * layer with the headline.
 */
export function Hero({
  anchor,
  data,
  sections,
  scrollTarget,
}: {
  anchor: string;
  data: HeroData;
  sections: PageSection[];
  scrollTarget?: string;
}) {
  const primary = resolveButton(data.primaryCta, sections);
  const secondary = resolveButton(data.secondaryCta, sections);

  return (
    <section id={anchor} className="relative flex min-h-[calc(100svh-8rem)] flex-col">
      <div
        data-mo="hero-plate"
        className={cn("relative", data.art.fade && "art-fade")}
      >
        <Plate
          image={data.art.image}
          position={focalToPosition(data.art.image.focal, "50% 62%")}
          className={cn("w-full", HERO_ART_HEIGHT[data.art.height])}
          priority
          seed={1}
        />
      </div>

      <div className="edge flex flex-1 flex-col items-center justify-center py-[clamp(2rem,5vw,4rem)] text-center">
        <p className="label" data-mo="hero-fade">
          {data.eyebrow}
        </p>

        <h1 className="mast mt-5 max-w-[16ch] text-[clamp(2.5rem,7.2vw,6.4rem)]">
          {data.title.map((line, index) => (
            <span
              key={`${line.text}-${index}`}
              className={line.accent ? "hero-line block italic" : "hero-line block"}
            >
              {line.text || "\u00a0"}
            </span>
          ))}
        </h1>

        <p
          className="mt-7 max-w-[40rem] text-[clamp(1rem,1.4vw,1.125rem)] leading-[1.6] tracking-[-0.01em] text-ink/75"
          data-mo="hero-fade"
        >
          {data.lead}
        </p>

        <div
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
          data-mo="hero-fade"
        >
          <TallyCta cta={primary} className="cta">
            {primary.label}
          </TallyCta>
          <TallyCta cta={secondary} className="cta cta-ghost">
            {secondary.label}
          </TallyCta>
        </div>

        {data.microPoints.length ? (
          <ul
            className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[0.8125rem] text-ink/70"
            data-mo="hero-fade"
          >
            {data.microPoints.map((point, index) => (
              <li key={`${point}-${index}`} className="flex items-center gap-3">
                {index > 0 ? (
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-blue/60" />
                ) : null}
                {point}
              </li>
            ))}
          </ul>
        ) : null}

        {scrollTarget ? (
          <a
            href={`#${scrollTarget}`}
            aria-label={data.scrollAriaLabel || "Scroll to the next section"}
            data-mo="hero-fade"
            className="mt-9 inline-flex h-11 w-11 items-center justify-center rounded-full text-[1.35rem] text-blue transition-transform duration-500 hover:translate-y-1"
          >
            <span aria-hidden="true">↓</span>
          </a>
        ) : null}
      </div>

      <Ticker items={data.ticker} />
    </section>
  );
}
