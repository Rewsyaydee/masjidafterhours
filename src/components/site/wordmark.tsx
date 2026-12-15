import { site } from "@/content";
import { cn } from "@/lib/cn";

/**
 * The wordmark — three stacked lines of serif caps, set centred in the header
 * and again at the top of the footer. A placeholder until the real logo lands:
 * swap this component and every instance changes with it.
 */
export function Wordmark({
  className,
  lines = ["Masjid", "After Hours", "Crew"],
  size = "sm",
}: {
  className?: string;
  lines?: string[];
  size?: "sm" | "lg";
}) {
  return (
    <span
      className={cn(
        "block font-serif uppercase leading-[1.14] tracking-[0.02em]",
        size === "sm" ? "text-[0.78rem] sm:text-[0.86rem]" : "text-[1.6rem] sm:text-[2rem]",
        className,
      )}
    >
      {lines.map((line) => (
        <span key={line} className="block">
          {line}
        </span>
      ))}
      <span className="sr-only">{site.brand.name}</span>
    </span>
  );
}
