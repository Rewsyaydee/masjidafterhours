import type {
  CtaSectionData,
  GallerySectionData,
  ImageSectionData,
  PageSection,
  QuoteSectionData,
  TextSectionData,
} from "@/content";
import { Media } from "@/components/media/media";
import { Plate } from "@/components/site/plate";
import { TallyCta } from "@/components/site/tally-cta";
import { cn } from "@/lib/cn";
import { focalToPosition } from "@/lib/content/media";
import { ART_BAND_HEIGHT, resolveButton } from "@/lib/content/page";

/* -------------------------------------------------------------------------- */
/* Text                                                                       */
/* -------------------------------------------------------------------------- */

export function TextSectionView({
  anchor,
  data,
  sections,
}: {
  anchor: string;
  data: TextSectionData;
  sections: PageSection[];
}) {
  const paragraphs = data.paragraphs.filter((paragraph) => paragraph.trim());
  const cta = data.cta && data.cta.label.trim() ? resolveButton(data.cta, sections) : null;

  return (
    <section id={anchor} className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <div className="grid grid-cols-12 gap-x-0 gap-y-6 md:gap-x-8">
        <div className="col-span-12 md:col-span-8">
          {data.eyebrow.trim() ? <p className="label">{data.eyebrow}</p> : null}
          {data.heading.trim() ? (
            <h2 data-mo="headline" className="statement mt-4 text-[clamp(2rem,4.2vw,3.3rem)]">
              {data.heading}
            </h2>
          ) : null}
          <div
            className="mt-6 max-w-[38rem] space-y-5 text-[1.0625rem] leading-[1.55] tracking-[-0.01em] text-ink/80"
            data-mo="rise"
          >
            {paragraphs.map((paragraph, index) => (
              <p key={`${paragraph}-${index}`}>{paragraph}</p>
            ))}
          </div>
          {cta ? (
            <div className="mt-8" data-mo="rise">
              <TallyCta cta={cta} className="cta">
                {cta.label}
              </TallyCta>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Image                                                                      */
/* -------------------------------------------------------------------------- */

export function ImageSectionView({
  anchor,
  data,
}: {
  anchor: string;
  data: ImageSectionData;
}) {
  const caption = data.caption.trim();

  if (data.layout === "band") {
    return (
      <section id={anchor} className="w-full">
        <div className={cn(data.fade && "art-fade")}>
          <Plate
            image={data.image}
            position={focalToPosition(data.image.focal)}
            halves
            motion="plate"
            className={cn("w-full", ART_BAND_HEIGHT[data.height])}
            seed={8}
          />
        </div>
        {caption ? (
          <p className="edge pt-3 text-[0.6875rem] tracking-[0.16em] text-blue/80 uppercase">
            {caption}
          </p>
        ) : null}
      </section>
    );
  }

  return (
    <section id={anchor} className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <figure className="mx-auto max-w-[58rem]" data-mo="rise">
        <Media
          image={data.image}
          seed={8}
          label="image-section.jpg"
          showLabel={false}
          sizes="(max-width: 768px) 100vw, 900px"
          className="aspect-[16/10] w-full bg-mist"
        />
        {caption ? (
          <figcaption className="mt-3 text-[0.6875rem] tracking-[0.16em] text-blue/80 uppercase">
            {caption}
          </figcaption>
        ) : null}
      </figure>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Gallery                                                                    */
/* -------------------------------------------------------------------------- */

export function GallerySectionView({
  anchor,
  data,
}: {
  anchor: string;
  data: GallerySectionData;
}) {
  const columnsClass =
    data.columns === 2
      ? "sm:grid-cols-2"
      : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section id={anchor} className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {data.heading.trim() ? (
            <h2 data-mo="headline" className="statement text-[clamp(2rem,4.2vw,3.3rem)]">
              {data.heading}
            </h2>
          ) : null}
        </div>
        {data.intro.trim() ? (
          <p className="max-w-[24rem] text-[1.0625rem] leading-[1.5] tracking-[-0.01em] text-ink/80">
            {data.intro}
          </p>
        ) : null}
      </div>

      <div className={cn("mt-10 grid grid-cols-1 gap-x-6 gap-y-10", columnsClass)} data-mo="stagger">
        {data.items.map((item, index) => (
          <figure key={item.id}>
            <Media
              image={item.image}
              seed={index + 10}
              label={`gallery-${index + 1}.jpg`}
              showLabel={false}
              sizes={data.columns === 2 ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 33vw"}
              className="aspect-[4/5] w-full bg-mist"
            />
            {item.caption.trim() ? (
              <figcaption className="mt-3 text-[0.85rem] leading-[1.45] text-ink/70">
                {item.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Quote                                                                      */
/* -------------------------------------------------------------------------- */

export function QuoteSectionView({
  anchor,
  data,
}: {
  anchor: string;
  data: QuoteSectionData;
}) {
  return (
    <section id={anchor} className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <figure className="mx-auto max-w-[52rem]" data-mo="rise">
        <blockquote className="statement text-[clamp(1.7rem,3.6vw,3rem)]">
          “{data.quote}”
        </blockquote>
        {data.name.trim() || data.detail.trim() ? (
          <figcaption className="mt-7 text-[0.6875rem] tracking-[0.16em] text-blue/80 uppercase">
            {data.name}
            {data.name.trim() && data.detail.trim() ? <span> · </span> : null}
            {data.detail}
          </figcaption>
        ) : null}
      </figure>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Call to action                                                             */
/* -------------------------------------------------------------------------- */

export function CtaSectionView({
  anchor,
  data,
  sections,
}: {
  anchor: string;
  data: CtaSectionData;
  sections: PageSection[];
}) {
  const primary = resolveButton(data.primaryCta, sections);
  const secondary = data.secondaryCta ? resolveButton(data.secondaryCta, sections) : null;

  if (data.tone === "blue") {
    return (
      <section id={anchor} className="edge py-[clamp(3rem,7vw,6rem)]">
        <div className="relative overflow-hidden bg-blue text-white" data-mo="cta">
          <div className="grid grid-cols-12 gap-x-0 gap-y-8 p-[clamp(1.5rem,4.5vw,4.5rem)] md:gap-x-8">
            <div className="col-span-12 md:col-span-8">
              {data.heading.trim() ? (
                <h2 className="mast text-[clamp(2.2rem,5vw,4rem)] text-white">
                  {data.heading}
                </h2>
              ) : null}
              {data.body.trim() ? (
                <p className="mt-6 max-w-[30rem] text-[1.0625rem] leading-[1.5] tracking-[-0.01em] text-white/90">
                  {data.body}
                </p>
              ) : null}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <TallyCta cta={primary} className="cta cta-white">
                  {primary.label}
                </TallyCta>
                {secondary ? (
                  <TallyCta cta={secondary} className="cta cta-outline-white">
                    {secondary.label}
                  </TallyCta>
                ) : null}
              </div>
              {primary.note ? (
                <p className="mt-3 text-[0.8125rem] text-white/80">{primary.note}</p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={anchor} className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <div className="border-t border-rule pt-8" data-mo="rise">
        <div className="max-w-[42rem]">
          {data.heading.trim() ? (
            <h2 className="statement text-[clamp(2rem,4.2vw,3.3rem)]">{data.heading}</h2>
          ) : null}
          {data.body.trim() ? (
            <p className="mt-5 text-[1.0625rem] leading-[1.55] tracking-[-0.01em] text-ink/80">
              {data.body}
            </p>
          ) : null}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <TallyCta cta={primary} className="cta">
            {primary.label}
          </TallyCta>
          {secondary ? (
            <TallyCta cta={secondary} className="cta cta-ghost">
              {secondary.label}
            </TallyCta>
          ) : null}
        </div>
        {primary.note ? (
          <p className="mt-3 text-[0.8125rem] text-ink/60">{primary.note}</p>
        ) : null}
      </div>
    </section>
  );
}
