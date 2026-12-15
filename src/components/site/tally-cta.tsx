"use client";

import type { MouseEvent, ReactNode } from "react";
import type { Cta } from "@/content";
import { openTallyForm } from "@/lib/tally";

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
  cta: Cta;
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
      className={className}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children ?? cta.label}
    </a>
  );
}
