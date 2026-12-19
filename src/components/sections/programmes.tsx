"use client";

import { useState } from "react";
import type { PageSection, Programme, ProgrammeCategory, ProgrammesData } from "@/content";
import { Media } from "@/components/media/media";
import { TallyCta } from "@/components/site/tally-cta";
import { Modal } from "@/components/site/modal";
import { cn } from "@/lib/cn";
import { resolveButton } from "@/lib/content/page";

/**
 * Programmes — a list, not a grid of cards. Oversized names, one line of
 * description, and on hover the programme's photograph appears in an arch at
 * the right. Clicking opens the detail sheet.
 */
export function Programmes({
  anchor,
  data,
  sections,
}: {
  anchor: string;
  data: ProgrammesData;
  sections: PageSection[];
}) {
  const [filter, setFilter] = useState<"all" | ProgrammeCategory>("all");
  const [active, setActive] = useState<Programme | null>(null);

  const categoryLabels: Record<string, string> = {};
  for (const option of data.filters) categoryLabels[option.id] = option.label;

  const visible =
    filter === "all"
      ? data.items
      : data.items.filter((item) => item.category === filter);

  const registerCta = resolveButton(data.registerCta, sections);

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
          className="col-span-12 max-w-[26rem] text-[1.0625rem] leading-[1.5] tracking-[-0.01em] text-ink/80 md:col-span-4 md:col-start-9"
          data-mo="rise"
        >
          {data.lead}
        </p>
      </div>

      <div
        className="mt-8 flex flex-wrap items-center gap-2"
        role="group"
        aria-label={data.filterAriaLabel}
      >
        {data.filters.map((option) => {
          const isActive = filter === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setFilter(option.id)}
              className={cn(
                "pill cursor-pointer",
                isActive
                  ? "border-blue bg-blue text-white hover:bg-blue"
                  : "bg-transparent",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <ul className="mt-6 border-b border-rule" data-mo="rows">
        {visible.map((item, index) => (
          <li key={item.id} className="border-t border-rule">
            <button
              type="button"
              onClick={() => setActive(item)}
              aria-haspopup="dialog"
              className="group relative grid w-full grid-cols-12 items-center gap-x-0 gap-y-2 py-6 text-left md:gap-x-6 md:py-7"
            >
              <span className="col-span-12 md:col-span-7">
                <span className="mast block text-[clamp(1.75rem,3.6vw,3rem)] transition-colors duration-300 group-hover:text-blue">
                  {item.title}
                </span>
              </span>

              <span className="col-span-9 pr-6 text-[0.95rem] leading-[1.4] text-ink/70 md:col-span-3 md:pr-0">
                {item.summary}
              </span>

              <span className="col-span-2 hidden text-right text-[0.6875rem] tracking-[0.16em] text-blue/80 uppercase transition-opacity duration-300 group-hover:opacity-0 md:col-span-1 md:block">
                {categoryLabels[item.category] ?? item.category}
              </span>

              <span
                aria-hidden="true"
                className="row-arrow col-span-3 justify-self-end text-[1.4rem] text-blue md:col-span-1"
              >
                ↗
              </span>

              {/* hover photograph */}
              <span className="pointer-events-none absolute top-1/2 right-10 hidden h-[176px] w-[134px] -translate-y-1/2 md:block">
                <span className="arch-crop relative block h-full w-full bg-mist opacity-0 shadow-[0_20px_40px_-28px_rgba(42,46,205,0.5)] transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Media
                    image={{ ...item.image, decorative: true }}
                    seed={index + 6}
                    showLabel={false}
                    sizes="145px"
                    className="h-full w-full"
                  />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {active ? (
        <Modal onClose={() => setActive(null)} labelledBy="programme-title">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="label">{categoryLabels[active.category] ?? active.category}</p>
              <h2 id="programme-title" className="mast mt-3 text-[clamp(1.8rem,4vw,2.6rem)]">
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
            seed={11}
            showLabel={false}
            sizes="(max-width: 768px) 90vw, 640px"
            className="mt-6 aspect-[16/9] w-full bg-mist"
          />

          <p className="mt-6 text-[1.0625rem] leading-[1.55]">{active.detail}</p>
          {active.status.trim() ? (
            <p className="label mt-4 text-blue/80">{active.status}</p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <TallyCta cta={registerCta} className="cta" onClick={() => setActive(null)}>
              {registerCta.label}
            </TallyCta>
            <button type="button" onClick={() => setActive(null)} className="cta cta-ghost">
              {data.closeLabel || "Close"}
            </button>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}
