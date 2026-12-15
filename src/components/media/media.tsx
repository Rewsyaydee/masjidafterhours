import Image from "next/image";
import type { ImageRef } from "@/content";
import { cn } from "@/lib/cn";
import { PlaceholderArt } from "./placeholder-art";

const FOCAL: Record<NonNullable<ImageRef["focal"]>, string> = {
  center: "50% 50%",
  top: "50% 22%",
  bottom: "50% 78%",
  left: "22% 50%",
  right: "78% 50%",
};

/**
 * Media
 * ----------------------------------------------------------------------------
 * Renders a real photograph when `image.src` is set, and a designed, clearly
 * labelled placeholder otherwise. Swapping in photography is a one-line change
 * in the content file.
 *
 * The label is DOM (not part of the artwork) so it stays pinned to the corner
 * whatever the crop, and is hidden entirely in small admin thumbnails.
 */
export function Media({
  image,
  seed = 0,
  label,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  showLabel = true,
  className,
  imageClassName,
}: {
  image: ImageRef;
  seed?: number;
  /** Filename hint shown in the placeholder badge, e.g. "after-isha-circles.jpg" */
  label?: string;
  sizes?: string;
  priority?: boolean;
  showLabel?: boolean;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden bg-ice", className)}>
      {image.src ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", imageClassName)}
          style={{ objectPosition: FOCAL[image.focal ?? "center"] }}
        />
      ) : (
        <>
          <div role="img" aria-label={image.alt} className="absolute inset-0">
            <PlaceholderArt seed={seed} />
          </div>
          {showLabel ? (
            <span className="pointer-events-none absolute bottom-4 left-4 inline-flex flex-col gap-0.5 rounded-lg bg-white/85 px-2.5 py-1.5 ring-1 ring-black/5 backdrop-blur-[2px]">
              <span className="flex items-center gap-1.5 font-mono text-[8px] leading-none tracking-[0.18em] text-ink/60 uppercase">
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-blue" />
                Image placeholder
              </span>
              {label ? (
                <span className="font-mono text-[7.5px] leading-none tracking-wide text-ink/40">
                  {label}
                </span>
              ) : null}
            </span>
          ) : null}
        </>
      )}
    </div>
  );
}
