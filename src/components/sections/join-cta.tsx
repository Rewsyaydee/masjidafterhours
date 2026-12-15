import Image from "next/image";
import { site } from "@/content";
import { TallyCta } from "@/components/site/tally-cta";

/**
 * The one blue panel on the page. A ghosted photograph of the prayer hall sits
 * under the type; everything else is white on blue with hairline rules.
 */
export function JoinCta() {
  const { join } = site;

  return (
    <section id="join" className="edge py-[clamp(3rem,7vw,6rem)]">
      <div className="relative overflow-hidden bg-blue text-white" data-mo="cta">
        <div className="pointer-events-none absolute inset-0 opacity-[0.18]">
          <Image
            src={site.hero.image.src || "/photos/dome-symmetry.jpg"}
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: "50% 45%" }}
          />
        </div>

        <div className="relative grid grid-cols-12 gap-x-0 gap-y-10 md:gap-x-8 p-[clamp(1.5rem,4.5vw,4.5rem)]">
          <div className="col-span-12 min-w-0 md:col-span-7">
            <p className="text-[0.6875rem] tracking-[0.16em] text-white/60 uppercase">
              {join.eyebrow}
            </p>

            <h2 className="mast mt-5 text-[clamp(2.2rem,5.4vw,4.4rem)] text-white">
              {join.title.map((line) => line.text).join(" ")}
            </h2>

            <p className="mt-6 max-w-[28rem] text-[1.0625rem] leading-[1.5] tracking-[-0.01em] text-white/85">
              {join.lead}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <TallyCta
                cta={join.primaryCta}
                className="inline-flex rounded-full bg-white px-6 py-3.5 text-[0.95rem] text-blue transition-transform duration-300 hover:-translate-y-0.5"
              >
                {join.primaryCta.label}
              </TallyCta>
              <a
                href={join.secondaryCta.href}
                className="inline-flex rounded-full border border-white/40 px-6 py-3.5 text-[0.95rem] text-white transition-colors duration-300 hover:border-white"
              >
                {join.secondaryCta.label}
              </a>
            </div>
          </div>

          <div className="col-span-12 min-w-0 md:col-span-4 md:col-start-9">
            <dl className="space-y-4 border-t border-white/25 pt-5" data-mo="stagger">
              {join.steps.map((step, index) => (
                <div key={step.title} className="grid grid-cols-[2rem_1fr] gap-3">
                  <dt className="text-[0.6875rem] tracking-[0.16em] text-white/55 uppercase">
                    0{index + 1}
                  </dt>
                  <dd>
                    <span className="block font-serif text-[1.15rem] leading-[1.15] tracking-[-0.02em]">
                      {step.title}
                    </span>
                    <span className="mt-1 block text-[0.9rem] leading-[1.45] text-white/70">
                      {step.body}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-[0.8rem] leading-[1.45] text-white/55">{join.formNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
