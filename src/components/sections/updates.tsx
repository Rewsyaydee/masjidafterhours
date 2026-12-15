"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { site, type Post } from "@/content";

const KIND_LABEL: Record<string, string> = {
  note: "Note",
  recap: "Recap",
  update: "Update",
  press: "Press",
};

function formatDate(iso: string) {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

/**
 * Updates — a dated register, read like a noticeboard rather than a blog.
 * Clicking a row opens the full note.
 */
export function Updates() {
  const { updates } = site;
  const [active, setActive] = useState<Post | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active]);

  return (
    <section id="updates" className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <div className="grid grid-cols-12 items-end gap-x-0 gap-y-6 md:gap-x-8">
        <div className="col-span-12 md:col-span-7">
          <p className="label">{updates.eyebrow}</p>
          <h2 data-mo="headline" className="statement mt-4 text-[clamp(2.1rem,4.6vw,3.6rem)]">
            {updates.title}
          </h2>
        </div>
        <p className="col-span-12 max-w-[24rem] text-[1.0625rem] leading-[1.5] tracking-[-0.01em] md:col-span-4 md:col-start-9" data-mo="rise">
          {updates.lead}
        </p>
      </div>

      <ul className="mt-10 border-b border-rule" data-mo="rows">
        {updates.items.map((post) => (
          <li key={post.id} className="border-t border-rule">
            <button
              type="button"
              onClick={() => setActive(post)}
              className="group grid w-full grid-cols-12 items-baseline gap-x-0 gap-y-1 py-5 text-left md:gap-x-6 md:py-6"
            >
              <span className="col-span-12 text-[0.6875rem] tracking-[0.16em] text-blue/70 uppercase md:col-span-2">
                {formatDate(post.date)}
              </span>
              <span className="col-span-10 font-serif text-[clamp(1.25rem,2.1vw,1.75rem)] leading-[1.2] tracking-[-0.025em] transition-colors duration-300 group-hover:text-blue md:col-span-7">
                {post.title}
              </span>
              <span className="col-span-1 hidden text-right text-[0.6875rem] tracking-[0.16em] text-blue/50 uppercase md:col-span-2 md:block">
                {KIND_LABEL[post.kind] ?? post.kind}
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

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-title"
          className="modal-shell fixed inset-0 z-[80] flex items-end justify-center bg-blue/20 p-4 backdrop-blur-[2px] sm:items-center"
          onClick={() => setActive(null)}
        >
          <article
            className="modal-panel max-h-[88svh] w-full max-w-2xl overflow-auto bg-paper p-6 shadow-[0_40px_80px_-40px_rgba(42,46,205,0.45)] sm:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="label">
                  {formatDate(active.date)} · {KIND_LABEL[active.kind] ?? active.kind}
                </p>
                <h2 id="post-title" className="statement mt-3 text-[clamp(1.6rem,3.4vw,2.3rem)]">
                  {active.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close"
                className="text-[1.3rem] leading-none text-blue"
              >
                ✕
              </button>
            </div>

            <div className="relative mt-6 aspect-[16/9] w-full bg-mist">
              <Image
                src={active.image.src || "/photos/entrance-people.jpg"}
                alt={active.image.alt}
                fill
                sizes="(max-width: 768px) 90vw, 640px"
                className="object-cover"
              />
            </div>

            <p className="mt-6 text-[1.0625rem] leading-[1.55]">{active.excerpt}</p>
            {active.sample ? (
              <p className="label mt-4 text-blue/60">Sample note — replace before launch</p>
            ) : null}

            <button
              type="button"
              onClick={() => setActive(null)}
              className="mt-7 rounded-full border border-rule px-5 py-3 text-[0.95rem] text-blue"
            >
              Close
            </button>
          </article>
        </div>
      ) : null}
    </section>
  );
}
