"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { splitChars, splitWords, type SplitResult } from "./split";

gsap.registerPlugin(ScrollTrigger);

/**
 * The motion layer.
 * ----------------------------------------------------------------------------
 * One client component, mounted once, that reproduces the reference site's
 * scroll behaviour:
 *
 *   · Lenis smooth scrolling (the reference uses GSAP's paid ScrollSmoother —
 *     Lenis does the same job with the same feel and is MIT licensed)
 *   · headings that arrive pale and fill in as you scroll, word by word
 *   · paragraphs and list rows that rise into place, reversing on the way back
 *   · engraving bands that assemble from two halves and drift as they pass
 *   · a header that gets out of the way on the way down and returns on the way up
 *
 * Everything is declared as data attributes in the server components, so the
 * markup stays meaningful and the motion is one file to tune.
 *
 * If the visitor asks for reduced motion nothing in here runs: the page is
 * exactly the static design.
 */

const HEADLINE = "[data-mo='headline']";
const RISE = "[data-mo='rise']";
const STAGGER = "[data-mo='stagger']";
const ROWS = "[data-mo='rows']";
const PLATE = "[data-mo='plate']";
const CTA = "[data-mo='cta']";

export function MotionLayer() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const splits: SplitResult[] = [];
    const html = document.documentElement;
    const previousScrollBehaviour = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";

    /* ---------------------------------------------------------------- smooth */
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const onAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const anchor = (event.target as HTMLElement | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      event.preventDefault();
      history.replaceState(null, "", hash);

      // If the mobile menu is closing, let Lenis start before the tween runs —
      // otherwise the glide is cancelled part-way and the section lands short.
      // Lenis subtracts the CSS scroll-padding-top (6.5rem, the clearance for
      // the sticky header) itself, so no offset is needed here.
      const scroll = () => lenis.scrollTo(target, { duration: 1.25 });
      if (document.body.dataset.menuOpen === "true") {
        requestAnimationFrame(() => requestAnimationFrame(scroll));
      } else {
        scroll();
      }
    };
    document.addEventListener("click", onAnchorClick);

    /* ------------------------------------------------------------- timelines */
    const ctx = gsap.context(() => {
      /* Hero: the band settles, the headline assembles. */
      const heroLines = gsap.utils.toArray<HTMLElement>(".hero-line");
      const heroChars = heroLines.flatMap((line) => {
        const split = splitChars(line);
        splits.push(split);
        return split.nodes;
      });

      const heroPlate = document.querySelector<HTMLElement>("[data-mo='hero-plate'] img");
      const heroFades = gsap.utils.toArray<HTMLElement>("[data-mo='hero-fade']");
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (heroPlate) {
        intro.fromTo(
          heroPlate,
          { scale: 1.12, opacity: 0 },
          { scale: 1, opacity: 1, duration: 2.6, ease: "power2.out" },
          0,
        );
      }
      if (heroChars.length) {
        intro.fromTo(
          heroChars,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.1, stagger: 0.022 },
          0.2,
        );
      }
      if (heroFades.length) {
        intro.from(
          heroFades,
          { y: 18, opacity: 0, duration: 1, stagger: 0.1 },
          0.55,
        );
      }

      /* Headings: pale ink that fills in, scrubbed across the section. */
      gsap.utils.toArray<HTMLElement>(HEADLINE).forEach((heading) => {
        const split = splitWords(heading);
        splits.push(split);
        const words = split.nodes;
        if (!words.length) return;
        gsap.set(words, { opacity: 0.14 });
        gsap.to(words, {
          opacity: 1,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: {
            trigger: heading,
            start: "top bottom",
            end: "bottom 55%",
            scrub: 0.6,
          },
        });
      });

      /* Paragraph blocks. */
      gsap.utils.toArray<HTMLElement>(RISE).forEach((block) => {
        gsap.from(block, {
          y: 34,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: block,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        });
      });

      /* Groups of small things — cards, columns, steps. */
      gsap.utils.toArray<HTMLElement>(STAGGER).forEach((group) => {
        const items = Array.from(group.children) as HTMLElement[];
        if (!items.length) return;
        gsap.from(items, {
          y: 30,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          stagger: 0.07,
          scrollTrigger: {
            trigger: group,
            start: "top 86%",
            toggleActions: "play none none reverse",
          },
        });
      });

      /* The long registers — programme rows, crew, notices. */
      gsap.utils.toArray<HTMLElement>(ROWS).forEach((list) => {
        const items = Array.from(list.children) as HTMLElement[];
        if (!items.length) return;
        gsap.from(items, {
          y: 26,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.055,
          scrollTrigger: {
            trigger: list,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        });
      });

      /* Engraving bands: two halves that close, over a slow drift. */
      gsap.utils.toArray<HTMLElement>(PLATE).forEach((band) => {
        const halves = Array.from(band.querySelectorAll<HTMLElement>(".plate-half"));
        if (halves.length === 2) {
          gsap.fromTo(
            halves,
            { xPercent: (index: number) => (index === 0 ? -18 : 18), opacity: 0.2 },
            {
              xPercent: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: band,
                start: "top 95%",
                end: "bottom 80%",
                scrub: 0.6,
              },
            },
          );
        }

        const image = band.querySelector("img");
        if (image) {
          gsap.fromTo(
            image,
            { yPercent: -5, scale: 1.14 },
            {
              yPercent: 5,
              scale: 1.14,
              ease: "none",
              scrollTrigger: {
                trigger: band,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      });

      /* Blue panels (Join us and any blue call-to-action sections). */
      gsap.utils.toArray<HTMLElement>(CTA).forEach((cta) => {
        gsap.from(cta, {
          scale: 0.965,
          opacity: 0.55,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: cta,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        });
      });

      /* Header: leaves on the way down, returns on the way up. */
      const header = document.querySelector<HTMLElement>("[data-site-header]");
      if (header) {
        const setY = gsap.quickTo(header, "yPercent", { duration: 0.45, ease: "power3.out" });
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            const scrolled = self.scroll() > 64;
            header.classList.toggle("is-stuck", scrolled);
            if (document.body.dataset.menuOpen === "true") {
              setY(0);
              return;
            }
            setY(scrolled && self.direction === 1 ? -120 : 0);
          },
        });
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onToggle: () => {
            const scrolled = window.scrollY > 64;
            header.classList.toggle("is-stuck", scrolled);
          },
        });
      }
    });

    /* While the mobile menu or a dialog is open the page must not scroll
       underneath it. Both set a data flag on <body>; Lenis stops off the same
       signal as the DOM. */
    const syncScrollLock = () => {
      const locked =
        document.body.dataset.menuOpen === "true" ||
        document.body.dataset.modalOpen === "true";
      if (locked) lenis.stop();
      else lenis.start();
    };
    const overlayObserver = new MutationObserver(syncScrollLock);
    overlayObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-menu-open", "data-modal-open"],
    });

    /* ---------------------------------------------------------------- refresh */
    const refresh = () => ScrollTrigger.refresh();
    const settle = window.setTimeout(refresh, 1400);
    document.fonts?.ready.then(refresh).catch(() => {});
    window.addEventListener("load", refresh);

    return () => {
      window.clearTimeout(settle);
      overlayObserver.disconnect();
      window.removeEventListener("load", refresh);
      document.removeEventListener("click", onAnchorClick);
      gsap.ticker.remove(raf);
      lenis.destroy();
      ctx.revert();
      splits.forEach((split) => split.restore());
      html.style.scrollBehavior = previousScrollBehaviour;
    };
  }, []);

  return null;
}
