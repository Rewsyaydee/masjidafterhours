"use client";

import { useEffect, useRef, useState } from "react";
import { site, type Post } from "@/content";
import { Media } from "@/components/media/media";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { TallyCta } from "@/components/site/tally-cta";

const { updates } = site;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Deterministic date format so server and client always agree. */
function formatDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export function Updates() {
  const [active, setActive] = useState<Post | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!active) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active]);

  const [lead, ...rest] = updates.items;

  return (
    <section id="updates" className="section border-t border-line bg-mist/70">
      <div className="shell">
        <SectionHeading
          eyebrow={updates.eyebrow}
          title={updates.title}
          lead={updates.lead}
          action={
            <TallyCta cta={updates.cta} className="btn btn-ghost btn-sm">
              {updates.cta.label}
              <ArrowIcon />
            </TallyCta>
          }
        />

        <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-3">
          {lead ? (
            <Reveal className="lg:col-span-2">
              <button
                type="button"
                onClick={() => setActive(lead)}
                className="card card-hover group flex h-full w-full flex-col overflow-hidden text-left"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Media
                    image={lead.image}
                    seed={11}
                    label={`${lead.id}.jpg`}
                    sizes="(max-width: 1024px) 100vw, 720px"
                    className="h-full w-full"
                    imageClassName="transition-transform duration-[1.1s] group-hover:scale-[1.03]"
                  />
                  <span className="chip absolute top-4 left-4">{lead.kind}</span>
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                    {lead.kind} · {formatDate(lead.date)}
                  </p>
                  <h3 className="mt-3 font-serif text-[1.7rem] leading-[1.15] text-ink transition-colors duration-300 group-hover:text-blue sm:text-[2.1rem]">
                    {lead.title}
                  </h3>
                  <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-muted">
                    {lead.excerpt}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-blue uppercase">
                    Preview
                    <ArrowIcon />
                  </span>
                </div>
              </button>
            </Reveal>
          ) : null}

          <Reveal delay={1} className="h-full">
            <div className="card flex h-full flex-col divide-y divide-line overflow-hidden">
              {rest.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => setActive(post)}
                  className="group flex flex-1 items-center gap-4 p-4 text-left transition-colors duration-300 hover:bg-ice/60 sm:p-5"
                >
                  <Media
                    image={post.image}
                    seed={post.title.length}
                    label={`${post.id}.jpg`}
                    sizes="96px"
                    showLabel={false}
                    className="h-[84px] w-[84px] shrink-0 rounded-xl"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                      {post.kind} · {formatDate(post.date)}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-[15px] leading-snug font-medium text-ink transition-colors duration-300 group-hover:text-blue">
                      {post.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
                      {post.excerpt}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      {active ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center p-3 sm:items-center sm:p-6">
          <div
            aria-hidden="true"
            onClick={() => setActive(null)}
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="post-dialog-title"
            className="animate-in relative z-10 max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[1.5rem] bg-white shadow-[0_40px_120px_-40px_rgba(6,11,24,0.5)]"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close article preview"
              className="absolute top-4 right-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-line bg-white/90 text-ink backdrop-blur transition-colors hover:border-blue/30 hover:text-blue"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="m4 4 8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <div className="relative aspect-[16/9] overflow-hidden">
              <Media
                image={active.image}
                seed={active.title.length}
                label={`${active.id}.jpg`}
                sizes="(max-width: 768px) 100vw, 672px"
                className="h-full w-full"
              />
            </div>

            <div className="p-6 sm:p-8">
              <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                {active.kind} · {formatDate(active.date)}
              </p>
              <h3
                id="post-dialog-title"
                className="mt-3 font-serif text-[1.8rem] leading-[1.15] text-ink"
              >
                {active.title}
              </h3>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                {active.excerpt}
              </p>
              <p className="mt-6 rounded-xl border border-dashed border-line bg-mist px-4 py-3 text-xs leading-relaxed text-muted">
                This is a sample post. Article publishing is phase two — the full
                piece will be added by the crew.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-300 group-hover:translate-x-0.5"
    >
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
