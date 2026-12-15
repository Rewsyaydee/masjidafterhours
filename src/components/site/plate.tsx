import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Engraving plate — a full-bleed band of 19th-century line art, baked to the
 * site's single blue ink. Purely decorative, so it is hidden from screen
 * readers; the section it sits in carries the meaning.
 */
export function Plate({
  src,
  className,
  position = "50% 50%",
  priority = false,
  sizes = "100vw",
  alt = "",
}: {
  src: string;
  className?: string;
  /** object-position — use it to choose which part of the drawing the band keeps */
  position?: string;
  priority?: boolean;
  sizes?: string;
  alt?: string;
}) {
  return (
    <div className={cn("plate", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
        style={{ objectPosition: position }}
        aria-hidden={alt ? undefined : true}
      />
    </div>
  );
}
