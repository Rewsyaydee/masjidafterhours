"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { site, type Programme } from "@/content";
import { TallyCta } from "@/components/site/tally-cta";

const CATEGORY_LABEL: Record<Programme["category"], string> = {
  circles: "Circles",
  service: "Service",
  community: "Community",
  ramadan: "Ramadan",
};

/**
 * Programmes — a list, not a grid of cards. Oversized names, one line of
 * description, and on hover the programme's photograph appears in an arch at
 * the right. Clicking opens the detail sheet.
 */
export function Programmes() {
  const { programmes } = site;
  const [active, setActive] = useState<Programme | null>(null);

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
    <section id="programmes" className="edge py-[clamp(3.5rem,9vw,8rem)]">
      <div className="grid grid-cols-12 items-end gap-x-0 gap-y-6 md:gap-x-8">
        <div className="col-span-12 md:col-span-7">
          <p className="label">{programmes.eyebrow}</p>
          <h2 data-mo="headline" className="statement mt-4 text-[clamp(2.1rem,4.6vw,3.6rem)]">
            {programmes.title}
          </h2>
        </div>
        <p className="col-span-12 max-w-[26rem] text-[1.0625rem] leading-[1.5] tracking-[-0.01em] md:col-span-4 md:col-start-9" data-mo="rise">
          {programmes.lead}
        </p>
      </div>

      <ul className="mt-10 border-b border-rule" data-mo="rows">
        {programmes.items.map((item, index) => (
          <li key={item.id} className="border-t border-rule">
            <button
              type="button"
              onClick={() => setActive(item)}
              className="group relative grid w-full grid-cols-12 items-center gap-x-0 gap-y-2 py-6 text-left md:gap-x-6 md:py-7"
            >
              <span className="col-span-12 md:col-span-7">
                <span className="mast block text-[clamp(1.75rem,3.6vw,3rem)] transition-colors duration-300 group-hover:text-blue">
                  {item.title}
                </span>
              </span>

              <span className="col-span-9 text-[0.95rem] leading-[1.4] text-ink/70 md:col-span-3 md:text-[0.95rem]">
                {item.summary}
              </span>

              <span className="col-span-2 hidden text-right text-[0.6875rem] tracking-[0.16em] text-blue/70 uppercase transition-opacity duration-300 group-hover:opacity-0 md:col-span-1 md:block">
                {CATEGORY_LABEL[item.category]}
              </span>

              <span
                aria-hidden="true"
                className="row-arrow col-span-1 justify-self-end text-[1.4rem] text-blue"
              >
                ↗
              </span>

              {/* hover photograph */}
              <span className="pointer-events-none absolute top-1/2 right-0 hidden h-[176px] w-[134px] -translate-y-1/2 md:block">
                <span className="arch-crop relative block h-full w-full bg-mist opacity-0 shadow-[0_20px_40px_-28px_rgba(42,46,205,0.5)] transition-opacity duration-500 group-hover:opacity-100">
                  <Image
                    src={item.image.src || "/photos/dome-lattice.jpg"}
                    alt=""
                    fill
                    sizes="145px"
                    className="object-cover"
                    style={{ objectPosition: `${50 + (index % 3) * 10}% ${50 + (index % 2) * 10}%` }}
                  />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="programme-title"
          className="modal-shell fixed inset-0 z-[80] flex items-end justify-center bg-blue/20 p-4 backdrop-blur-[2px] sm:items-center"
          onClick={() => setActive(null)}
        >
          <div
            className="modal-panel max-h-[88svh] w-full max-w-2xl overflow-auto bg-paper p-6 shadow-[0_40px_80px_-40px_rgba(42,46,205,0.45)] sm:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="label">{CATEGORY_LABEL[active.category]}</p>
                <h2 id="programme-title" className="mast mt-3 text-[clamp(1.8rem,4vw,2.6rem)]">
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
                src={active.image.src || "/photos/dome-lattice.jpg"}
                alt={active.image.alt}
                fill
                sizes="(max-width: 768px) 90vw, 640px"
                className="object-cover"
              />
            </div>

            <p className="mt-6 text-[1.0625rem] leading-[1.55]">{active.detail}</p>
            <p className="label mt-4 text-blue/70">{active.status}</p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <TallyCta
                cta={site.hero.primaryCta}
                className="inline-flex rounded-full bg-blue px-5 py-3 text-[0.95rem] text-white"
                onClick={() => setActive(null)}
              >
                Register interest
              </TallyCta>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="rounded-full border border-rule px-5 py-3 text-[0.95rem] text-blue"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
