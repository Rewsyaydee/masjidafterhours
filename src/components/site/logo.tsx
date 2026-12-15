import Image from "next/image";
import { site } from "@/content";
import { cn } from "@/lib/cn";

/**
 * Temporary logo mark.
 * ----------------------------------------------------------------------------
 * The real mark is still being designed. Until it lands, this renders a simple
 * monogram tile + wordmark. To swap in the finished logo:
 *
 *   1. Drop the file at /public/images/logo.svg
 *   2. Set `logoSrc: "/images/logo.svg"` in src/content/site.ts
 *
 * Nothing else needs to change.
 */
export function Logo({
  variant = "dark",
  compact = false,
  className,
}: {
  variant?: "dark" | "light";
  compact?: boolean;
  className?: string;
}) {
  const light = variant === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {site.brand.logoSrc ? (
        <Image
          src={site.brand.logoSrc}
          alt={`${site.brand.name} logo`}
          width={40}
          height={40}
          className="h-9 w-9 object-contain"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-[11px] font-serif text-[15px] leading-none",
            light ? "bg-white text-ink" : "bg-ink text-white",
          )}
        >
          {site.brand.initials}
        </span>
      )}

      {compact ? (
        <span
          className={cn(
            "text-[15px] font-medium tracking-[-0.01em]",
            light ? "text-white" : "text-ink",
          )}
        >
          {site.brand.shortName}
        </span>
      ) : (
        <span className="flex flex-col justify-center gap-[3px]">
          <span
            className={cn(
              "text-[13px] leading-none font-medium tracking-[-0.01em]",
              light ? "text-white" : "text-ink",
            )}
          >
            Masjid After Hours
          </span>
          <span
            className={cn(
              "font-mono text-[9px] leading-none tracking-[0.3em] uppercase",
              light ? "text-white/50" : "text-muted",
            )}
          >
            Crew
          </span>
        </span>
      )}
    </span>
  );
}
