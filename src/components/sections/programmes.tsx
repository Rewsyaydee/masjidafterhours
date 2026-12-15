"use client";

import { useState } from "react";
import { site, type Programme } from "@/content";
import { Media } from "@/components/media/media";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/site/section-heading";
import { cn } from "@/lib/cn";

const { programmes } = site;

type FilterId = (typeof programmes.filters)[number]["id"];

function categoryLabel(programme: Programme) {
  return (
    programmes.filters.find((filter) => filter.id === programme.category)?.label ??
    programme.category
  );
}

function fileHint(id: string) {
  return `${id}.jpg`;
}

export function Programmes() {
  const [filter, setFilter] = useState<FilterId>("all");

  const featured = programmes.items.find((item) => item.featured);
  const rest = programmes.items.filter((item) => !item.featured);
  const visible =
    filter === "all"
      ? rest
      : programmes.items.filter((item) => item.category === filter);

  return (
    <section id="programmes" className="section border-t border-line bg-white">
      <div className="shell">
        <SectionHeading
          eyebrow={programmes.eyebrow}
          title={programmes.title}
          lead={programmes.lead}
          action={
            <div
              role="group"
              aria-label="Filter programmes"
              className="no-scrollbar -mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:justify-end lg:px-0"
            >
              {programmes.filters.map((item) => {
                const isActive = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    aria-pressed={isActive}
                    className={cn(
                      "chip cursor-pointer transition-all duration-300 hover:border-blue/30 hover:text-ink",
                      isActive && "chip-solid hover:border-blue hover:text-white",
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          }
        />

        {filter === "all" && featured ? (
          <Reveal delay={1}>
            <article className="card group mt-12 overflow-hidden lg:mt-16 lg:grid lg:grid-cols-2">
              <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[380px]">
                <Media
                  image={featured.image}
                  seed={4}
                  label={fileHint(featured.id)}
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="absolute inset-0 h-full w-full"
                  imageClassName="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]"
                />
                <span className="chip chip-solid absolute top-5 left-5">
                  {categoryLabel(featured)}
                </span>
              </div>

              <div className="flex flex-col justify-center gap-5 p-7 sm:p-10 lg:p-12">
                <p className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                  Featured programme
                </p>
                <h3 className="display text-[2rem] text-ink sm:text-[2.6rem]">
                  {featured.title}
                </h3>
                <p className="body-copy">{featured.summary}</p>
                <p className="border-l-2 border-blue/25 pl-4 text-sm leading-relaxed text-muted/90">
                  {featured.detail}
                </p>
                <Status label={featured.status} />
              </div>
            </article>
          </Reveal>
        ) : null}

        <div
          key={filter}
          className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
        >
          {visible.map((programme, index) => (
            <article
              key={programme.id}
              className="card card-hover animate-in group flex flex-col overflow-hidden"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Media
                  image={programme.image}
                  seed={index + 6}
                  label={fileHint(programme.id)}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="h-full w-full"
                  imageClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <span className="chip chip-solid absolute top-4 left-4">
                  {categoryLabel(programme)}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h3 className="font-serif text-[1.45rem] leading-tight text-ink transition-colors duration-300 group-hover:text-blue">
                  {programme.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  {programme.summary}
                </p>
                <div className="mt-auto pt-5">
                  <Status label={programme.status} />
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-8 font-mono text-[10px] tracking-[0.16em] text-muted/60 uppercase">
          Photography and recaps are being collected — placeholders shown.
        </p>
      </div>
    </section>
  );
}

function Status({ label }: { label: string }) {
  return (
    <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue/50" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blue" />
      </span>
      {label}
    </span>
  );
}
