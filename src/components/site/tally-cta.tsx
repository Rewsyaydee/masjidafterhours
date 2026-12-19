"use client";

import type { MouseEvent, ReactNode } from "react";
import type { ResolvedCta } from "@/content";
import { openTallyForm, preloadTally } from "@/lib/tally";

/**
 * A link that stays a real link (works without JS, opens in a new tab) but
 * intercepts the click to show the Tally form as a popup when possible.
 */
export function TallyCta({
  cta,
  className,
  children,
  onClick,
}: {
  cta: ResolvedCta;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
}) {
  const isExternal = cta.href.startsWith("http");

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.();
    if (!cta.tally) return;
    event.preventDefault();
    void openTallyForm(cta.href);
  }

  return (
    <a
      href={cta.href}
      onClick={handleClick}
      onPointerEnter={cta.tally ? preloadTally : undefined}
      onFocus={cta.tally ? preloadTally : undefined}
      className={className}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children ?? cta.label}
    </a>
  );
}
