import type { VoicesData } from "@/content";

/**
 * Voices — short quotes from people who came once and then kept coming.
 * Set as plain columns divided by hairlines, no quotation-mark decoration.
 */
export function Voices({ anchor, data }: { anchor: string; data: VoicesData }) {
  return (
    <section id={anchor} className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="label">{data.eyebrow}</h2>
        <p className="max-w-[22rem] text-[0.95rem] leading-[1.45] text-ink/70">
          {data.lead}
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 border-t border-rule md:grid-cols-3" data-mo="stagger">
        {data.items.map((voice, index) => (
          <figure
            key={`${voice.name}-${index}`}
            className={
              "border-b border-rule py-8 md:border-b-0 md:py-10 " +
              (index > 0 ? "md:border-l md:border-rule md:pl-8" : "") +
              (index < data.items.length - 1 ? " md:pr-8" : "")
            }
          >
            <blockquote className="statement text-[clamp(1.25rem,1.7vw,1.6rem)]">
              “{voice.quote}”
            </blockquote>
            <figcaption className="mt-6 text-[0.6875rem] tracking-[0.16em] text-blue/80 uppercase">
              {voice.name} <span className="text-blue/80">· {voice.detail}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
