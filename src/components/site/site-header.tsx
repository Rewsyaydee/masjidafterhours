"use client";

import { useEffect, useState } from "react";
import type { Brand, HeaderContent, NavItem, PageSection } from "@/content";
import { TallyCta } from "@/components/site/tally-cta";
import { Wordmark } from "@/components/site/wordmark";
import { cn } from "@/lib/cn";
import { resolveButton, resolveNavHref } from "@/lib/content/page";

/**
 * Header: navigation left, wordmark centred, one pill on the right.
 * Sticks to the top; the motion layer slides it away on scroll down and brings
 * it back on scroll up. All copy and links come from the content model.
 */
export function SiteHeader({
  brand,
  header,
  nav,
  sections,
}: {
  brand: Brand;
  header: HeaderContent;
  nav: NavItem[];
  sections: PageSection[];
}) {
  const [open, setOpen] = useState(false);
  const links = nav
    .map((item) => ({ item, href: resolveNavHref(item, sections) }))
    .filter((entry): entry is { item: NavItem; href: string } => Boolean(entry.href));

  const sectionLinks = links.filter((entry) => entry.href.startsWith("#"));
  const sectionKey = sectionLinks.map((entry) => entry.href).join("|");
  const [active, setActive] = useState<string>(sectionLinks[0]?.href ?? "");

  const cta = resolveButton(header.cta, sections);
  const hasVisibleHero = sections.some((section) => section.type === "hero" && !section.hidden);
  const homeHref = hasVisibleHero ? "#home" : "/";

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

  useEffect(() => {
    const hrefs = sectionKey ? sectionKey.split("|") : [];
    if (!hrefs.length) return;
    const sectionsToWatch = hrefs
      .map((href) => document.getElementById(href.slice(1)))
      .filter((node): node is HTMLElement => Boolean(node));

    if (!sectionsToWatch.length || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );

    sectionsToWatch.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [sectionKey]);

  const linkTargetProps = (href: string) =>
    href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};

  return (
    <header data-site-header className="edge z-50 pt-5 pb-6">
      <div className="flex items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-start">
        <nav
          aria-label={header.primaryNavLabel}
          className="hidden items-center gap-6 pt-2 text-[0.95rem] lg:flex"
        >
          {links.map(({ item, href }) => (
            <a
              key={item.id}
              href={href}
              {...linkTargetProps(href)}
              aria-current={active === href ? "location" : undefined}
              className={cn(
                "transition-colors duration-300 hover:text-blue",
                active === href ? "text-blue" : "text-ink",
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a href={homeHref} className="lg:justify-self-center" aria-label={brand.name}>
          <Wordmark brand={brand} />
        </a>

        <div className="flex items-start justify-end gap-3 lg:pt-1">
          <TallyCta cta={cta} className="pill hidden bg-transparent sm:inline-flex">
            {cta.label}
          </TallyCta>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? header.closeMenuLabel : header.openMenuLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rule text-blue lg:hidden"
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
        <nav aria-label={header.mobileNavLabel} className="edge flex flex-col gap-1 pb-8 pt-2">
          {links.map(({ item, href }) => (
            <a
              key={item.id}
              href={href}
              {...linkTargetProps(href)}
              onClick={() => setOpen(false)}
              aria-current={active === href ? "location" : undefined}
              className={cn(
                "flex items-baseline justify-between border-b border-rule/60 py-3 font-serif text-[1.9rem] leading-none tracking-[-0.03em]",
                active === href ? "text-blue" : "text-ink",
              )}
            >
              {item.label}
              <span aria-hidden="true" className="text-[0.9rem]">
                ↗
              </span>
            </a>
          ))}
          <TallyCta cta={cta} className="cta mt-5 self-start" onClick={() => setOpen(false)}>
            {cta.label}
          </TallyCta>
        </nav>
      </div>
    </header>
  );
}
