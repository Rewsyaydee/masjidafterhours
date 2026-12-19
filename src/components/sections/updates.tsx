"use client";

import { useState } from "react";
import type { PageSection, Post, UpdatesData } from "@/content";
import { Media } from "@/components/media/media";
import { Modal } from "@/components/site/modal";
import { TallyCta } from "@/components/site/tally-cta";
import { resolveButton } from "@/lib/content/page";

function formatDate(iso: string) {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Updates — a dated register, read like a noticeboard rather than a blog.
 * Clicking a row opens the full note.
 */
export function Updates({
  anchor,
  data,
  sections,
}: {
  anchor: string;
  data: UpdatesData;
  sections: PageSection[];
}) {
  const [active, setActive] = useState<Post | null>(null);
  const cta = resolveButton(data.cta, sections);

  return (
    <section id={anchor} className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <div className="grid grid-cols-12 items-end gap-x-0 gap-y-6 md:gap-x-8">
        <div className="col-span-12 md:col-span-7">
          <p className="label">{data.eyebrow}</p>
          <h2 data-mo="headline" className="statement mt-4 text-[clamp(2.1rem,4.6vw,3.6rem)]">
            {data.title}
          </h2>
        </div>
        <p
          className="col-span-12 max-w-[24rem] text-[1.0625rem] leading-[1.5] tracking-[-0.01em] text-ink/80 md:col-span-4 md:col-start-9"
          data-mo="rise"
        >
          {data.lead}
        </p>
      </div>

      <ul className="mt-10 border-b border-rule" data-mo="rows">
        {data.items.map((post) => (
          <li key={post.id} className="border-t border-rule">
            <button
              type="button"
              onClick={() => setActive(post)}
              aria-haspopup="dialog"
              className="group grid w-full grid-cols-12 items-baseline gap-x-0 gap-y-1 py-5 text-left md:gap-x-6 md:py-6"
            >
              <span className="col-span-12 text-[0.6875rem] tracking-[0.16em] text-blue/80 uppercase md:col-span-2">
                {formatDate(post.date)}
              </span>
              <span className="col-span-10 font-serif text-[clamp(1.25rem,2.1vw,1.75rem)] leading-[1.2] tracking-[-0.025em] transition-colors duration-300 group-hover:text-blue md:col-span-7">
                {post.title}
              </span>
              <span className="col-span-1 hidden text-right text-[0.6875rem] tracking-[0.16em] text-blue/80 uppercase md:col-span-2 md:block">
                {post.kind}
              </span>
              <span
                aria-hidden="true"
                className="row-arrow col-span-2 justify-self-end text-[1.2rem] text-blue md:col-span-1"
              >
                ↗
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex justify-end">
        <TallyCta cta={cta} className="label link-underline inline-flex items-center gap-1.5">
          {cta.label}
          <span aria-hidden="true">↗</span>
        </TallyCta>
      </div>

      {active ? (
        <Modal onClose={() => setActive(null)} labelledBy="post-title">
          <article>
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="label">
                  {formatDate(active.date)} · {active.kind}
                </p>
                <h2 id="post-title" className="statement mt-3 text-[clamp(1.6rem,3.4vw,2.3rem)]">
                  {active.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label={data.closeLabel || "Close"}
                className="icon-btn"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>

            <Media
              image={active.image}
              seed={active.title.length + 3}
              showLabel={false}
              sizes="(max-width: 768px) 90vw, 640px"
              className="mt-6 aspect-[16/9] w-full bg-mist"
            />

            <p className="mt-6 text-[1.0625rem] leading-[1.55]">{active.excerpt}</p>
            {active.sample && data.sampleNote.trim() ? (
              <p className="label mt-4 text-blue/80">{data.sampleNote}</p>
            ) : null}

            <button
              type="button"
              onClick={() => setActive(null)}
              className="cta cta-ghost mt-7"
            >
              {data.closeLabel || "Close"}
            </button>
          </article>
        </Modal>
      ) : null}
    </section>
  );
}
