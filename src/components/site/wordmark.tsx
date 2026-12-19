import type { Brand } from "@/content";
import { cn } from "@/lib/cn";
import { AppImage } from "@/components/media/app-image";

/**
 * The wordmark — stacked lines of serif caps, or an uploaded logo image when
 * one is set. Used in the header, footer, credits page, 404 page and admin.
 */
export function Wordmark({
  brand,
  className,
  size = "sm",
}: {
  brand: Brand;
  className?: string;
  size?: "sm" | "lg";
}) {
  const logo = brand.logo;
  if (logo?.src) {
    return (
      <span className={cn("block", className)}>
        <AppImage
          src={logo.src}
          alt={logo.alt || brand.name}
          decorative={logo.decorative}
          width={size === "lg" ? 360 : 180}
          height={size === "lg" ? 108 : 44}
          className={cn(
            "w-auto object-contain",
            size === "lg"
              ? "h-[clamp(2.6rem,5vw,4.2rem)]"
              : "h-8 max-w-[10rem] sm:h-9",
          )}
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "block font-serif uppercase",
        size === "lg"
          ? "text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[0.95] tracking-[-0.035em]"
          : "text-[0.78rem] leading-[1.14] tracking-[0.02em] sm:text-[0.86rem]",
        className,
      )}
    >
      {brand.wordmarkLines.map((line, index) => (
        <span key={`${line}-${index}`} className="block">
          {line}
        </span>
      ))}
      <span className="sr-only">{brand.name}</span>
    </span>
  );
}
