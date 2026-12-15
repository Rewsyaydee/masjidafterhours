"use client";

import { useEffect, useState } from "react";
import { site } from "@/content";
import { cn } from "@/lib/cn";
import { Logo } from "./logo";
import { TallyCta } from "./tally-cta";

const SECTION_IDS = site.nav.map((item) => item.href.replace("#", ""));

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  const volunteer = site.hero.primaryCta;

  /* Condense the bar once the page moves, and keep track of the section in view. */
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);

      let current = SECTION_IDS[0] ?? "home";
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setActive(current);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Lock the page and allow Escape while the mobile menu is open. */
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
        scrolled || open
          ? "border-b border-line bg-white/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="shell flex h-[72px] items-center justify-between gap-6">
        <a
          href="#home"
          aria-label={`${site.brand.name} — home`}
          className="shrink-0 rounded-md"
          onClick={() => setOpen(false)}
        >
          <Logo />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {site.nav.map((item) => {
              const isActive = active === item.href.replace("#", "");
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative inline-flex items-center rounded-full px-3.5 py-2 text-[13.5px] transition-colors duration-300",
                      isActive ? "text-ink" : "text-muted hover:text-ink",
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-blue transition-all duration-300",
                        isActive ? "scale-100 opacity-100" : "scale-0 opacity-0",
                      )}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <TallyCta
            cta={volunteer}
            className="btn btn-primary btn-sm hidden sm:inline-flex"
          >
            Volunteer
            <ArrowIcon />
          </TallyCta>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink transition-colors hover:border-blue/30 lg:hidden"
          >
            <span className="relative block h-3 w-4">
              <span
                className={cn(
                  "absolute left-0 block h-px w-4 bg-current transition-transform duration-300",
                  open ? "top-1.5 rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 block h-px w-4 bg-current transition-transform duration-300",
                  open ? "top-1.5 -rotate-45" : "top-3",
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="absolute inset-x-0 top-full z-40 h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-white lg:hidden"
      >
        <div className="shell flex min-h-full flex-col justify-between py-10">
          <nav aria-label="Mobile">
            <ul className="flex flex-col">
              {site.nav.map((item, index) => (
                <li key={item.href} className="border-b border-line/70">
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="animate-in flex items-baseline justify-between py-5"
                    style={{ animationDelay: `${index * 55}ms` }}
                  >
                    <span className="display text-[2rem] text-ink">{item.label}</span>
                    <span className="font-mono text-[10px] tracking-[0.2em] text-muted">
                      0{index + 1}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-10 space-y-4">
            <TallyCta
              cta={volunteer}
              onClick={() => setOpen(false)}
              className="btn btn-primary w-full"
            >
              Become a volunteer
              <ArrowIcon />
            </TallyCta>
            <a
              href={`mailto:${site.contact.email}`}
              className="link-underline block text-center text-sm text-muted"
            >
              {site.contact.email}
            </a>
          </div>
        </div>
      </div>
    </header>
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
      className="btn-arrow"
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
