import type { CrewData } from "@/content";

/**
 * The crew — a simple register of names and what each person actually does.
 * No portraits: the masjid is the subject, not us.
 */
export function Crew({ anchor, data }: { anchor: string; data: CrewData }) {
  return (
    <section id={anchor} className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <div className="grid grid-cols-12 gap-x-0 gap-y-6 md:gap-x-8">
        <div className="col-span-12 md:col-span-6">
          <p className="label">{data.eyebrow}</p>
          <h2 data-mo="headline" className="statement mt-4 text-[clamp(2rem,4.2vw,3.3rem)]">
            {data.title}
          </h2>
        </div>
        <p
          className="col-span-12 max-w-[24rem] text-[1.0625rem] leading-[1.5] tracking-[-0.01em] text-ink/80 md:col-span-4 md:col-start-9 md:justify-self-end"
          data-mo="rise"
        >
          {data.lead}
        </p>
      </div>

      <ul className="mt-10 border-b border-rule" data-mo="rows">
        {data.items.map((person, index) => (
          <li key={`${person.name}-${index}`} className="border-t border-rule">
            <div className="grid grid-cols-12 items-baseline gap-x-0 gap-y-1 py-5 md:gap-x-6 md:py-6">
              <span className="col-span-2 hidden text-[0.6875rem] tracking-[0.16em] text-blue/80 uppercase md:block">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="col-span-12 font-serif text-[clamp(1.5rem,3vw,2.3rem)] leading-none tracking-[-0.03em] md:col-span-5">
                {person.name}
              </span>
              <span className="col-span-12 text-[0.95rem] leading-[1.4] text-ink/70 md:col-span-5">
                {person.role}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
