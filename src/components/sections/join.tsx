import { site } from "@/content";
import { Reveal } from "@/components/site/reveal";
import { TallyCta } from "@/components/site/tally-cta";

const { join, contact } = site;

export function Join() {
  return (
    <section id="join" className="relative overflow-hidden bg-ink text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-52 right-[-12%] h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(51,88,255,0.32),rgba(51,88,255,0)_62%)] blur-3xl" />
        <div className="absolute bottom-[-18rem] left-[-12%] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(27,57,224,0.22),rgba(27,57,224,0)_65%)] blur-3xl" />
        <div className="grain absolute inset-0 opacity-40" />
      </div>

      <div className="shell section relative">
        <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <Reveal>
              <span className="eyebrow text-white/45">{join.eyebrow}</span>
            </Reveal>

            <Reveal delay={1}>
              <h2 className="display-md mt-6 text-white">
                {join.title.map((line) => (
                  <span
                    key={line.text}
                    className={line.accent ? "block text-sky italic" : "block"}
                  >
                    {line.text}
                  </span>
                ))}
              </h2>
            </Reveal>

            <Reveal delay={2}>
              <p className="mt-6 max-w-[48ch] text-[1.0625rem] leading-relaxed text-white/60">
                {join.lead}
              </p>
            </Reveal>

            <Reveal delay={3}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <TallyCta cta={join.primaryCta} className="btn btn-primary group">
                  {join.primaryCta.label}
                  <ArrowIcon />
                </TallyCta>
                <a
                  href={join.secondaryCta.href}
                  className="btn border border-white/20 text-white transition-colors hover:border-white/45 hover:bg-white/5"
                >
                  {join.secondaryCta.label}
                </a>
              </div>
              {join.primaryCta.note ? (
                <p className="mt-4 font-mono text-[10px] tracking-[0.16em] text-white/35 uppercase">
                  {join.primaryCta.note}
                </p>
              ) : null}
            </Reveal>

            <Reveal delay={4}>
              <div className="mt-12 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
                {join.steps.map((step, index) => (
                  <div key={step.title}>
                    <span className="font-serif text-2xl text-white/25">
                      0{index + 1}
                    </span>
                    <h3 className="mt-1 text-[13.5px] font-medium text-white/90">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/40">
                      {step.body}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={2}>
            <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.04] p-5 shadow-[0_40px_120px_-60px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[10px] tracking-[0.22em] text-white/40 uppercase">
                  Registration
                </p>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[9px] tracking-[0.14em] text-white/70 uppercase">
                  {join.badge}
                </span>
              </div>

              <ul className="mt-5 space-y-2.5">
                {join.fields.map((field) => (
                  <li
                    key={field.label}
                    className="flex items-center justify-between gap-4 rounded-xl border border-dashed border-white/15 bg-white/[0.03] px-4 py-3"
                  >
                    <div>
                      <p className="text-[13.5px] text-white/85">{field.label}</p>
                      <p className="mt-0.5 text-[11px] text-white/35">{field.hint}</p>
                    </div>
                    <LockIcon />
                  </li>
                ))}
              </ul>

              <p className="mt-4 text-[11px] leading-relaxed text-white/35">
                {join.formNote}
              </p>

              <TallyCta
                cta={join.primaryCta}
                className="btn btn-primary mt-5 w-full"
              >
                {join.primaryCta.label}
                <ArrowIcon />
              </TallyCta>
            </div>
          </Reveal>
        </div>

        {/* Contact */}
        <Reveal delay={1}>
          <div className="mt-16 rounded-[1.75rem] bg-white p-7 text-ink sm:p-10 lg:mt-20">
            <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] md:items-center">
              <div>
                <span className="eyebrow">Contact</span>
                <a
                  href={`mailto:${contact.email}`}
                  className="link-underline mt-4 block font-serif text-[1.25rem] break-words text-ink transition-colors hover:text-blue sm:text-[2rem] lg:text-[2.35rem]"
                >
                  {contact.email}
                </a>
                <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-muted">
                  {contact.note}
                </p>
              </div>

              <div className="flex flex-col gap-5 md:items-end">
                <p className="flex items-center gap-2 text-sm text-muted">
                  <PinIcon />
                  {contact.location}
                </p>
                <a
                  href={`mailto:${contact.email}?subject=Hello%20from%20the%20website`}
                  className="btn btn-ghost btn-sm"
                >
                  Email the crew
                  <ArrowIcon />
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="btn-arrow">
      <path
        d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-white/25"
    >
      <rect x="3.2" y="7" width="9.6" height="6.6" rx="1.6" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5.8 7V5.2a2.2 2.2 0 1 1 4.4 0V7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="text-blue">
      <path
        d="M8 14s4.5-4.1 4.5-7a4.5 4.5 0 1 0-9 0c0 2.9 4.5 7 4.5 7Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="7" r="1.6" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
