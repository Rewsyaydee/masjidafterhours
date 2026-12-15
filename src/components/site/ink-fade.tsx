"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Ink fade — the reference's signature move: type arrives as pale grey and
 * settles to full ink as it comes into view.
 *
 * One observer per instance, unobserved after the first hit. Falls back to
 * ink-on-load when IntersectionObserver is missing, and is disabled outright
 * under prefers-reduced-motion.
 */
export function InkFade({
  children,
  className,
  tone = "ink",
  as: Tag = "span",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "ink" | "blue";
  as?: "span" | "p" | "h2" | "h3" | "div" | "blockquote" | "li";
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      node.classList.add("is-inked");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-inked");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={cn(tone === "blue" ? "ink-fade-blue" : "ink-fade", className)}
    >
      {children}
    </Tag>
  );
}
