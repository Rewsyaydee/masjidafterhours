"use client";

import { useEffect, useState } from "react";
import { site } from "@/content";
import { TallyCta } from "@/components/site/tally-cta";
import { Wordmark } from "@/components/site/wordmark";
import { cn } from "@/lib/cn";

/**
 * Header: navigation left, wordmark centred, one pill on the right — the
 * reference's arrangement. The header sticks, and the motion layer slides it
 * out of the way on the way down and brings it back on the way up, so the
 * engraving bands still read uninterrupted.
 */
export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    // Freeze the page without touching layout: `touch-action: none` stops touch
    // scrolling and leaves the scroll offset alone (overflow: hidden on body
    // would break position: sticky, and on html it would reset the scroll to
    // the top). The motion layer stops Lenis off the same flag.
    document.documentElement.style.touchAction = "none";
    document.body.dataset.menuOpen = "true";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.touchAction = "";
      delete document.body.dataset.menuOpen;
    };
  }, [open]);

  const links = site.nav.filter((item) => item.href.startsWith("#"));

  return (
    <header data-site-header className="edge z-50 pt-5 pb-6">
      <div className="flex items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-start">
        <nav aria-label="Primary" className="hidden items-center gap-6 pt-2 text-[0.95rem] lg:flex">
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="transition-colors duration-300 hover:text-blue"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a href="#home" className="lg:justify-self-center" aria-label={site.brand.name}>
          <Wordmark />
        </a>

        <div className="flex items-start justify-end gap-3 lg:pt-1">
          <TallyCta cta={site.hero.primaryCta} className="pill hidden sm:inline-flex">
            Volunteer
          </TallyCta>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rule text-blue lg:hidden"
          >
            <span className="relative block h-3 w-4">
              <span
                className={cn(
                  "absolute left-0 block h-px w-full bg-current transition-transform duration-300",
                  open ? "top-1/2 rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 block h-px w-full bg-current transition-all duration-300",
                  open ? "top-1/2 -rotate-45" : "top-full",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu — an overlay under the header, so opening it moves nothing. */}
      <div
        id="mobile-nav"
        className={cn(
          "absolute inset-x-0 top-full origin-top bg-paper shadow-[0_30px_60px_-40px_rgba(42,46,205,0.5)]",
          "transition-[opacity,transform] duration-500 ease-out lg:hidden",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible pointer-events-none -translate-y-3 opacity-0",
        )}
      >
        <nav aria-label="Mobile" className="edge flex flex-col gap-1 pb-8 pt-2">
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-baseline justify-between border-b border-rule/60 py-3 font-serif text-[1.9rem] leading-none tracking-[-0.03em] text-blue"
            >
              {item.label}
              <span aria-hidden="true" className="text-[0.9rem]">↗</span>
            </a>
          ))}
          <TallyCta
            cta={site.hero.primaryCta}
            className="mt-5 inline-flex self-start rounded-full bg-blue px-5 py-3 text-[0.95rem] text-white"
            onClick={() => setOpen(false)}
          >
            Volunteer
          </TallyCta>
        </nav>
      </div>
    </header>
  );
}
