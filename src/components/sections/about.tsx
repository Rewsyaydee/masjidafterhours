import { site } from "@/content";
import { Media } from "@/components/media/media";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";

const { about } = site;

const STATEMENTS = [
  { label: "Mission", body: about.mission },
  { label: "Vision", body: about.vision },
  { label: "Purpose", body: about.purpose },
];

export function About() {
  return (
    <section id="about" className="section">
      <div className="shell">
        <SectionHeading
          eyebrow={about.eyebrow}
          title={about.title}
          className="lg:items-start"
          titleClassName="max-w-[16ch]"
        />

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Reveal className="lg:sticky lg:top-28">
              <div className="arch relative mx-auto h-[440px] w-full max-w-[380px] border border-line bg-ice sm:h-[520px] sm:max-w-[440px] lg:mx-0 lg:aspect-[4/5] lg:h-auto lg:max-w-none">
                <Media
                  image={about.image}
                  seed={2}
                  label="about-the-crew.jpg"
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="h-full w-full"
                />
              </div>
              <p className="mt-4 font-mono text-[9px] tracking-[0.2em] text-muted/60 uppercase">
                Placeholder — crew photograph to be supplied
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal>
              <p className="font-serif text-[1.4rem] leading-[1.45] text-ink sm:text-[1.6rem]">
                {about.lead}
              </p>
            </Reveal>

            <Reveal delay={1}>
              <div className="mt-6 space-y-5">
                {about.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="body-copy max-w-[58ch]">
                    {paragraph}
                  </p>
                ))}
              </div>
            </Reveal>

            <div className="mt-10">
              {about.pillars.map((pillar, index) => (
                <Reveal key={pillar.title} delay={index}>
                  <div className="group grid grid-cols-[auto_1fr] gap-5 border-t border-line py-6 sm:gap-8">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-muted/70">
                      0{index + 1}
                    </span>
                    <div>
                      <h3 className="text-[15px] font-medium text-ink transition-colors duration-300 group-hover:text-blue">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 max-w-[46ch] text-sm leading-relaxed text-muted">
                        {pillar.body}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
              <div aria-hidden="true" className="border-t border-line" />
            </div>
          </div>
        </div>

        <Reveal delay={1}>
          <div className="mt-16 rounded-[2rem] border border-line bg-mist p-7 sm:p-10 lg:mt-24 lg:p-12">
            <div className="grid gap-9 md:grid-cols-3 md:gap-0">
              {STATEMENTS.map((item, index) => (
                <div
                  key={item.label}
                  className={
                    index === 0
                      ? "md:pr-8"
                      : "md:border-l md:border-line md:px-8"
                  }
                >
                  <span className="font-mono text-[10px] tracking-[0.2em] text-blue uppercase">
                    0{index + 1} — {item.label}
                  </span>
                  <p className="mt-3 font-serif text-xl leading-[1.35] text-ink lg:text-[1.45rem]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
