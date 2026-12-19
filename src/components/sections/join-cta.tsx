import type { JoinData, PageSection } from "@/content";
import { AppImage } from "@/components/media/app-image";
import { TallyCta } from "@/components/site/tally-cta";
import { focalToPosition } from "@/lib/content/media";
import { resolveButton } from "@/lib/content/page";

/**
 * The one blue panel on the page. Its own ghosted photograph sits under the
 * type, independent from the hero artwork; everything else is white on blue.
 */
export function JoinCta({
  anchor,
  data,
  sections,
}: {
  anchor: string;
  data: JoinData;
  sections: PageSection[];
}) {
  const primary = resolveButton(data.primaryCta, sections);
  const secondary = resolveButton(data.secondaryCta, sections);

  return (
    <section id={anchor} className="edge py-[clamp(3rem,7vw,6rem)]">
      <div className="relative overflow-hidden bg-blue text-white" data-mo="cta">
        {data.image.src ? (
          <div className="pointer-events-none absolute inset-0 opacity-[0.18]">
            <AppImage
              src={data.image.src}
              alt={data.image.alt}
              decorative
              fill
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: focalToPosition(data.image.focal, "50% 45%") }}
            />
          </div>
        ) : null}

        <div className="relative grid grid-cols-12 gap-x-0 gap-y-10 p-[clamp(1.5rem,4.5vw,4.5rem)] md:gap-x-8">
          <div className="col-span-12 min-w-0 md:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[0.6875rem] tracking-[0.16em] text-white/80 uppercase">
                {data.eyebrow}
              </p>
              {data.badge.trim() ? (
                <span className="rounded-full border border-white/35 px-3 py-1 text-[0.6875rem] tracking-[0.08em] text-white/90 uppercase">
                  {data.badge}
                </span>
              ) : null}
            </div>

            <h2 className="mast mt-5 text-[clamp(2.2rem,5.4vw,4.4rem)] text-white">
              {data.title.map((line, index) => (
                <span
                  key={`${line.text}-${index}`}
                  className={line.accent ? "block italic" : "block"}
                >
                  {line.text || "\u00a0"}
                </span>
              ))}
            </h2>

            <p className="mt-6 max-w-[28rem] text-[1.0625rem] leading-[1.5] tracking-[-0.01em] text-white/90">
              {data.lead}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <TallyCta cta={primary} className="cta cta-white">
                {primary.label}
              </TallyCta>
              <TallyCta cta={secondary} className="cta cta-outline-white">
                {secondary.label}
              </TallyCta>
            </div>
            {primary.note ? (
              <p className="mt-3 text-[0.8125rem] text-white/80">{primary.note}</p>
            ) : null}
          </div>

          <div className="col-span-12 min-w-0 md:col-span-4 md:col-start-9">
            <dl className="space-y-4 border-t border-white/25 pt-5" data-mo="stagger">
              {data.steps.map((step, index) => (
                <div key={`${step.title}-${index}`} className="grid grid-cols-[2rem_1fr] gap-3">
                  <dt className="text-[0.6875rem] tracking-[0.16em] text-white/80 uppercase">
                    {String(index + 1).padStart(2, "0")}
                  </dt>
                  <dd>
                    <span className="block font-serif text-[1.15rem] leading-[1.15] tracking-[-0.02em]">
                      {step.title}
                    </span>
                    <span className="mt-1 block text-[0.9rem] leading-[1.45] text-white/80">
                      {step.body}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-[0.8rem] leading-[1.45] text-white/80">{data.formNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
