import { site } from "@/content";
import { InkFade } from "@/components/site/ink-fade";

/**
 * Voices — three short quotes from people who came once and then kept coming.
 * Set as plain columns divided by hairlines, no quotation-mark decoration.
 */
export function Voices() {
  return (
    <section id="voices" className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <p className="label">05 — Voices</p>
        <p className="max-w-[22rem] text-[0.95rem] leading-[1.45] text-ink/60">
          Nothing here is a testimonial we asked for. It is what people said on the
          way out.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 border-t border-rule md:grid-cols-3">
        {site.voices.map((voice, index) => (
          <figure
            key={voice.name}
            className={
              "border-b border-rule py-8 md:border-b-0 md:py-10 " +
              (index > 0 ? "md:border-l md:border-rule md:pl-8" : "") +
              (index < site.voices.length - 1 ? " md:pr-8" : "")
            }
          >
            <InkFade as="blockquote" className="statement text-[clamp(1.25rem,1.7vw,1.6rem)]">
              “{voice.quote}”
            </InkFade>
            <figcaption className="mt-6 text-[0.6875rem] tracking-[0.16em] text-blue/70 uppercase">
              {voice.name} <span className="text-blue/40">· {voice.detail}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
