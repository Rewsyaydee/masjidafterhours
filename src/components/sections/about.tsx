import type { AboutData } from "@/content";
import { Media } from "@/components/media/media";

/**
 * About — a plate on the left, and the argument on the right in a narrow
 * column, exactly where the reference puts its opening statement.
 */
export function About({ anchor, data }: { anchor: string; data: AboutData }) {
  return (
    <section
      id={anchor}
      className="edge grid grid-cols-12 gap-y-10 py-[clamp(3.5rem,9vw,8rem)] md:gap-x-8"
    >
      <div className="col-span-8 col-start-1 md:col-span-4" data-mo="rise">
        <Media
          image={data.image}
          seed={2}
          label="about.jpg"
          showLabel={false}
          sizes="(max-width: 768px) 66vw, 30vw"
          className="arch-crop aspect-[3/4] w-full bg-mist"
        />
        {data.imageCaption.trim() ? (
          <p className="label mt-3 text-blue/80">{data.imageCaption}</p>
        ) : null}
      </div>

      <div className="col-span-12 md:col-span-6 md:col-start-7">
        <p className="label">{data.eyebrow}</p>

        <h2 data-mo="headline" className="statement mt-5 text-[clamp(1.55rem,2.5vw,2.4rem)]">
          {data.title}
        </h2>

        <p className="mt-5 max-w-[30rem] text-[clamp(1.0625rem,1.4vw,1.1875rem)] leading-[1.55] tracking-[-0.01em] text-ink/80">
          {data.lead}
        </p>

        <div
          className="mt-5 max-w-[30rem] space-y-5 text-[1.0625rem] leading-[1.5] tracking-[-0.01em] text-ink/80"
          data-mo="rise"
        >
          {data.body.map((paragraph, index) => (
            <p key={`${paragraph}-${index}`}>{paragraph}</p>
          ))}
        </div>

        <dl
          className="mt-10 grid grid-cols-1 gap-6 border-t border-rule pt-6 sm:grid-cols-3"
          data-mo="stagger"
        >
          {data.tenets.map((tenet, index) => (
            <div key={`${tenet.label}-${index}`}>
              <dt className="label text-blue/80">{tenet.label}</dt>
              <dd className="mt-3 font-serif text-[1.05rem] leading-[1.25] tracking-[-0.02em]">
                {tenet.body}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
