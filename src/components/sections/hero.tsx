"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { HeaderContent, HeroData, NavItem, PageSection } from "@/content";
import { TallyCta } from "@/components/site/tally-cta";
import { siteConfig } from "@/config/siteConfig";
import { cn } from "@/lib/cn";
import { resolveButton, resolveNavHref } from "@/lib/content/page";

const CHAR_STAGGER_MS = 40;
const CHAR_DURATION_MS = 150;
const PHASE_TWO_GAP_MS = 200;

function charStyle(index: number): CSSProperties {
  return { "--char-index": index } as CSSProperties;
}

function externalLinkProps(href: string) {
  return href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

/**
 * Masjid After Hours hero.
 *
 * Three illustration layers (transparent PNGs, multiply-blended on pure white)
 * sit under a real HTML navbar, centred serif headline and bottom ticker.
 * On load the headline reveals character by character, then the artwork and
 * UI illuminate. The animation is CSS-driven with exact easing; JS only adds
 * the phase classes at the right times. Reduced-motion and no-JS visitors see
 * the finished hero immediately.
 */
export function Hero({
  anchor,
  data,
  sections,
  header,
  nav,
  scrollTarget,
}: {
  anchor: string;
  data: HeroData;
  sections: PageSection[];
  header: HeaderContent;
  nav: NavItem[];
  scrollTarget?: string;
}) {
  const rootRef = useRef<HTMLElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const logo = siteConfig.logo;
  const logoAlt = logo.alt.trim() || "Masjid After Hours";
  const showLogoFallback = logoFailed || !logo.src;
  const logoMaxHeight = logo.maxHeight ?? 40;

  const links = useMemo(
    () =>
      nav
        .map((item) => ({ item, href: resolveNavHref(item, sections) }))
        .filter((entry): entry is { item: NavItem; href: string } => Boolean(entry.href)),
    [nav, sections],
  );
  const cta = resolveButton(header.cta, sections);

  const headline = useMemo(() => {
    let offset = 0;
    const lines = data.title.map((line) => {
      const characters = Array.from(line.text.length ? line.text : " ");
      const chars = characters.map((char) => ({ char, index: offset++ }));
      return { text: line.text, chars };
    });
    return { lines, total: offset };
  }, [data.title]);

  const plainHeadline = data.title
    .map((line) => line.text)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  const tickerItems = data.ticker.map((item) => item.text.trim()).filter(Boolean);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      root.classList.add("is-revealing", "is-illuminated");
      return;
    }

    let rafOne = 0;
    let rafTwo = 0;
    let phaseTimer = 0;

    // Two frames guarantee the browser has painted the primed (hidden) state
    // before the transitions begin.
    rafOne = window.requestAnimationFrame(() => {
      rafTwo = window.requestAnimationFrame(() => {
        root.classList.add("is-revealing");
        const lastCharStart = Math.max(0, headline.total - 1) * CHAR_STAGGER_MS;
        const phaseTwoDelay = lastCharStart + CHAR_DURATION_MS + PHASE_TWO_GAP_MS;
        phaseTimer = window.setTimeout(() => {
          root.classList.add("is-illuminated");
        }, phaseTwoDelay);
      });
    });

    return () => {
      window.cancelAnimationFrame(rafOne);
      window.cancelAnimationFrame(rafTwo);
      window.clearTimeout(phaseTimer);
    };
  }, [headline.total]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // Catch a logo that failed before hydration attached the onError handler.
  useEffect(() => {
    if (showLogoFallback) return;
    const img = logoImgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setLogoFailed(true);
    }
  }, [logo.src, showLogoFallback]);

  return (
    <section
      id={anchor}
      ref={rootRef}
      className="mah-hero relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-white text-blue"
    >
      <noscript>
        <style>{`
          .mah-hero .mah-char,
          .mah-hero [data-hero-ui] {
            opacity: 1 !important;
            filter: none !important;
            transform: none !important;
            transition: none !important;
          }
          .mah-hero [data-hero-ui="navbar"],
          .mah-hero [data-hero-ui="navbar"] a,
          .mah-hero [data-hero-ui="navbar"] button,
          .mah-hero [data-hero-ui="arrow"] {
            pointer-events: auto !important;
          }
        `}</style>
      </noscript>

      {/* Illustration layer: z-0, transparent PNGs, no pointer events. */}
      <div
        aria-hidden="true"
        data-hero-ui="art"
        className="mah-hero-art pointer-events-none absolute inset-x-0 top-[var(--mah-nav-h)] bottom-[var(--mah-ticker-h)] z-0 select-none overflow-hidden"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={siteConfig.heroArtwork.topCanopy}
          alt=""
          width={2720}
          height={1530}
          draggable={false}
          decoding="async"
          fetchPriority="high"
          className="mah-art-canopy pointer-events-none absolute inset-x-0 top-0 h-auto w-full object-contain object-top mix-blend-multiply select-none"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={siteConfig.heroArtwork.leftMosque}
          alt=""
          width={2720}
          height={1530}
          draggable={false}
          decoding="async"
          fetchPriority="high"
          className="mah-art-left pointer-events-none absolute bottom-3 left-[-10%] h-auto w-[58%] max-w-[310px] object-contain object-left-bottom opacity-40 mix-blend-multiply select-none sm:bottom-4 sm:left-0 sm:w-[43%] sm:max-w-[430px] sm:opacity-100 lg:bottom-6 lg:w-[38%] lg:max-w-[560px]"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={siteConfig.heroArtwork.rightScene}
          alt=""
          width={2720}
          height={1530}
          draggable={false}
          decoding="async"
          fetchPriority="high"
          className="mah-art-right pointer-events-none absolute right-[-10%] bottom-3 h-auto w-[58%] max-w-[310px] object-contain object-right-bottom opacity-40 mix-blend-multiply select-none sm:right-0 sm:bottom-4 sm:w-[43%] sm:max-w-[430px] sm:opacity-100 lg:bottom-6 lg:w-[38%] lg:max-w-[560px]"
        />
      </div>

      {/* Navbar: z-20 (above artwork, below nothing). */}
      <header
        data-hero-ui="navbar"
        className="mah-hero-nav relative z-30 h-[var(--mah-nav-h)] w-full"
      >
        <div className="mah-nav-grid grid h-full w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-5 sm:gap-4 sm:px-8 lg:px-12 2xl:px-16">
          <nav
            aria-label={header.primaryNavLabel}
            className="hidden items-center gap-5 justify-self-start lg:flex xl:gap-7 2xl:gap-8"
          >
            {links.map(({ item, href }) => (
              <a
                key={item.id}
                href={href}
                {...externalLinkProps(href)}
                className="mah-nav-link relative whitespace-nowrap text-[12px] leading-none font-medium tracking-[0.01em] text-ink transition-colors duration-300 hover:text-blue xl:text-[13px]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mah-hero-mobile-nav"
            aria-label={menuOpen ? header.closeMenuLabel : header.openMenuLabel}
            className="mah-menu-toggle inline-flex items-center gap-2 justify-self-start rounded-full border border-blue/25 px-3 py-2 text-[10px] font-medium tracking-[0.16em] text-ink uppercase transition-colors hover:border-blue/60 hover:text-blue lg:hidden"
          >
            <span aria-hidden="true" className="relative block h-2.5 w-4">
              <span
                className={cn(
                  "absolute left-0 block h-px w-full bg-current transition-transform duration-300",
                  menuOpen ? "top-1/2 rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 block h-px w-full bg-current transition-transform duration-300",
                  menuOpen ? "top-1/2 -rotate-45" : "top-full",
                )}
              />
            </span>
            <span className="hidden sm:inline">Menu</span>
          </button>

          <a
            href={`#${anchor}`}
            aria-label={logoAlt}
            className="mah-hero-logo inline-flex items-center justify-center justify-self-center"
          >
            {showLogoFallback ? (
              <span className="mah-logo-fallback max-w-[150px] text-center font-serif text-[0.72rem] leading-[1.02] font-semibold tracking-[0.08em] text-ink uppercase sm:max-w-[180px] sm:text-[0.8rem]">
                {logoAlt}
              </span>
            ) : (
              // The logo is intentionally a plain <img> so any configured
              // PNG/SVG URL works without Next.js image domain settings.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={logoImgRef}
                src={logo.src}
                alt={logoAlt}
                draggable={false}
                decoding="async"
                onError={() => setLogoFailed(true)}
                style={{ maxHeight: `${logoMaxHeight}px` }}
                className="h-auto max-h-10 w-auto max-w-[180px] object-contain"
              />
            )}
          </a>

          <div className="flex items-center justify-self-end">
            <TallyCta
              cta={cta}
              className="mah-join-pill inline-flex items-center justify-center rounded-full border border-blue/60 bg-transparent px-4 py-2.5 text-[10.5px] leading-none font-medium tracking-[0.14em] text-blue uppercase transition-all duration-300 hover:bg-blue hover:text-white sm:px-6 sm:py-3 sm:text-[11.5px]"
            >
              {cta.label}
            </TallyCta>
          </div>
        </div>

        {menuOpen ? (
          <div
            id="mah-hero-mobile-nav"
            className="mah-mobile-nav absolute inset-x-0 top-full z-30 border-y border-blue/15 bg-white/95 shadow-[0_24px_48px_-36px_rgba(42,46,205,0.45)] backdrop-blur-md lg:hidden"
          >
            <nav
              aria-label={header.mobileNavLabel}
              className="flex flex-col px-5 py-2 sm:px-8"
            >
              {links.map(({ item, href }) => (
                <a
                  key={item.id}
                  href={href}
                  {...externalLinkProps(href)}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-blue/10 py-3 font-serif text-[1.25rem] leading-none tracking-[-0.02em] text-ink transition-colors last:border-b-0 hover:text-blue"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        ) : null}
      </header>

      {/* Hero centre: z-10. */}
      <div className="mah-hero-center relative z-10 flex flex-1 flex-col items-center px-5 sm:px-8">
        <div className="mah-hero-content my-auto flex w-full flex-col items-center text-center">
          <p
            data-hero-ui="eyebrow"
            className="mah-hero-eyebrow max-w-[94vw] text-[10px] leading-[1.6] font-medium tracking-[0.22em] text-blue uppercase sm:text-[11px] sm:tracking-[0.26em] lg:text-xs"
          >
            {data.eyebrow}
          </p>

          <h1 className="mah-hero-title mt-5 w-full max-w-[min(94vw,64rem)] font-serif text-[clamp(2.05rem,9.4vw,3.4rem)] leading-[0.94] font-normal tracking-[-0.03em] text-blue uppercase sm:mt-6 md:text-[clamp(3.4rem,6.4vw,6.2rem)]">
            <span className="sr-only">{plainHeadline}</span>
            <span aria-hidden="true" className="block">
              {headline.lines.map((line, lineIndex) => (
                <span
                  key={`${line.text}-${lineIndex}`}
                  className="mah-line block whitespace-nowrap"
                >
                  {line.chars.map(({ char, index }) => (
                    <span
                      key={`${index}-${char}`}
                      className="mah-char inline-block"
                      style={charStyle(index)}
                    >
                      {char === " " ? "\u00A0" : char}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          </h1>

          {scrollTarget ? (
            <a
              href={`#${scrollTarget}`}
              data-hero-ui="arrow"
              aria-label={data.scrollAriaLabel || "Scroll to the next section"}
              className="mah-hero-arrow mt-7 inline-flex h-11 w-11 items-center justify-center rounded-full border border-blue/45 text-[1.3rem] leading-none text-blue transition-[transform,border-color,background-color] duration-500 hover:translate-y-1 hover:border-blue sm:mt-8"
            >
              <span aria-hidden="true">↓</span>
            </a>
          ) : null}
        </div>
      </div>

      {/* Bottom ticker: pinned to the bottom of the hero, z-20. */}
      {tickerItems.length ? (
        <div
          data-hero-ui="ticker"
          className="mah-hero-ticker relative z-20 flex h-[var(--mah-ticker-h)] w-full items-center overflow-hidden border-t border-blue/20"
        >
          <div className="mah-ticker-track flex w-max items-center" aria-label="Announcements">
            <TickerCopy items={tickerItems} />
            <TickerCopy items={tickerItems} duplicate />
          </div>
        </div>
      ) : null}
    </section>
  );
}

function TickerCopy({ items, duplicate = false }: { items: string[]; duplicate?: boolean }) {
  return (
    <div className="mah-ticker-copy flex shrink-0 items-center" aria-hidden={duplicate ? true : undefined}>
      {items.map((text, index) => (
        <span
          key={`${text}-${index}`}
          className="inline-flex items-center whitespace-nowrap text-[10px] leading-none font-medium tracking-[0.16em] text-blue uppercase sm:text-[11px]"
        >
          <span>{text}</span>
          <span aria-hidden="true" className="mx-5 text-[11px] text-blue/45 sm:mx-7">
            ✦
          </span>
        </span>
      ))}
    </div>
  );
}
