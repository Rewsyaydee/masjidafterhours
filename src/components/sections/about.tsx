import Image from "next/image";
import { site } from "@/content";
import { InkFade } from "@/components/site/ink-fade";
import { Reveal } from "@/components/site/reveal";

/**
 * About — a plate on the left, and the argument on the right in a narrow
 * column, exactly where the reference puts its opening statement.
 */
export function About() {
  const { about } = site;

  return (
    <section id="about" className="edge grid grid-cols-12 gap-y-10 py-[clamp(3.5rem,9vw,8rem)] md:gap-x-8">
      <Reveal className="col-span-8 col-start-1 md:col-span-4">
        <div className="arch-crop relative aspect-[3/4] w-full bg-mist">
          <Image
            src={about.image.src || "/art/bulaq.jpg"}
            alt={about.image.alt}
            fill
            sizes="(max-width: 768px) 66vw, 30vw"
            className="object-cover"
            style={{ objectPosition: "50% 55%" }}
          />
        </div>
        <p className="label mt-3 text-blue/70">Mosque at Bulaq · drawn c. 1830</p>
      </Reveal>

      <div className="col-span-12 md:col-span-6 md:col-start-7">
        <p className="label">{about.eyebrow}</p>

        <InkFade as="p" className="statement mt-5 text-[clamp(1.55rem,2.5vw,2.4rem)]">
          {about.lead}
        </InkFade>

        <div className="mt-7 max-w-[30rem] space-y-5 text-[1.0625rem] leading-[1.5] tracking-[-0.01em]">
          {about.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-rule pt-6 sm:grid-cols-3">
          {[
            ["01 — Mission", about.mission],
            ["02 — Vision", about.vision],
            ["03 — Purpose", about.purpose],
          ].map(([term, body]) => (
            <div key={term}>
              <dt className="label text-blue/70">{term}</dt>
              <dd className="mt-3 font-serif text-[1.05rem] leading-[1.25] tracking-[-0.02em]">
                {body}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
