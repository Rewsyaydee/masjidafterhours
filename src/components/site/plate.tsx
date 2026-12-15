import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Engraving plate — a full-bleed band of 19th-century line art, baked to the
 * site's single blue ink.
 *
 * `halves` renders the image as two clipped halves so the motion layer can
 * slide them together on scroll (the reference's signature "curtain" move).
 * Both halves point at the same file, so it is one request.
 */
export function Plate({
  src,
  className,
  position = "50% 50%",
  priority = false,
  sizes = "100vw",
  alt = "",
  halves = false,
  motion,
}: {
  src: string;
  className?: string;
  /** object-position — use it to choose which part of the drawing the band keeps */
  position?: string;
  priority?: boolean;
  sizes?: string;
  alt?: string;
  halves?: boolean;
  /** data-mo value for the motion layer, e.g. "plate" */
  motion?: string;
}) {
  const shared = {
    src,
    alt,
    sizes,
    priority,
    className: "object-cover",
    style: { objectPosition: position },
  } as const;

  return (
    <div className={cn("plate", className)} data-mo={motion}>
      {halves ? (
        <>
          <div className="plate-half plate-half--l">
            <div className="plate-half__inner">
              <Image {...shared} alt={alt} fill aria-hidden={alt ? undefined : true} />
            </div>
          </div>
          <div className="plate-half plate-half--r">
            <div className="plate-half__inner">
              <Image {...shared} alt={alt} fill aria-hidden={alt ? undefined : true} />
            </div>
          </div>
        </>
      ) : (
        <Image {...shared} alt={alt} fill aria-hidden={alt ? undefined : true} />
      )}
    </div>
  );
}
