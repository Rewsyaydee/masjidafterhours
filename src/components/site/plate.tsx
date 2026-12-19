import type { ImageRef } from "@/content";
import { cn } from "@/lib/cn";
import { AppImage } from "@/components/media/app-image";
import { PlaceholderArt } from "@/components/media/placeholder-art";

/**
 * Full-bleed plate — a band of artwork or photography.
 *
 * `halves` renders the image as two clipped halves so the motion layer can
 * slide them together on scroll (the reference's "curtain" move). Both halves
 * point at the same file, so it is one request.
 */
export function Plate({
  image,
  className,
  position = "50% 50%",
  priority = false,
  sizes = "100vw",
  halves = false,
  motion,
  seed = 3,
}: {
  image: ImageRef;
  className?: string;
  /** object-position — which part of the drawing the band keeps */
  position?: string;
  priority?: boolean;
  sizes?: string;
  halves?: boolean;
  /** data-mo value for the motion layer, e.g. "plate" */
  motion?: string;
  seed?: number;
}) {
  const shared = {
    src: image.src,
    alt: "",
    decorative: true,
    sizes,
    priority,
    className: "object-cover",
    style: { objectPosition: position },
  } as const;

  return (
    <div className={cn("plate", className)} data-mo={motion}>
      {!image.src ? (
        <div role="img" aria-label="Image placeholder" className="absolute inset-0">
          <PlaceholderArt seed={seed} />
        </div>
      ) : halves ? (
        <>
          <div className="plate-half plate-half--l">
            <div className="plate-half__inner">
              <AppImage {...shared} fill />
            </div>
          </div>
          <div className="plate-half plate-half--r">
            <div className="plate-half__inner">
              <AppImage {...shared} fill />
            </div>
          </div>
        </>
      ) : (
        <AppImage {...shared} fill />
      )}
    </div>
  );
}
