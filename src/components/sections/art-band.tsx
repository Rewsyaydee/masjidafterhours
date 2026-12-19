import type { ArtBandData } from "@/content";
import { Plate } from "@/components/site/plate";
import { cn } from "@/lib/cn";
import { focalToPosition } from "@/lib/content/media";
import { ART_BAND_HEIGHT } from "@/lib/content/page";

/**
 * Full-bleed art break. Rendered as two halves so the motion layer slides
 * them together as the band comes into view, then drifts the plate as it
 * passes. Artwork is always its own band and stays separate from copy.
 */
export function ArtBand({
  anchor,
  data,
}: {
  anchor: string;
  data: ArtBandData;
}) {
  return (
    <section id={anchor} aria-hidden={data.caption.trim() ? undefined : true} className="w-full">
      <div className={cn(data.fade && "art-fade")}>
        <Plate
          image={data.image}
          position={focalToPosition(data.image.focal)}
          halves
          motion="plate"
          className={cn("w-full", ART_BAND_HEIGHT[data.height])}
          seed={5}
        />
      </div>
      {data.caption.trim() ? (
        <p className="edge pt-3 text-[0.6875rem] tracking-[0.16em] text-blue/80 uppercase">
          {data.caption}
        </p>
      ) : null}
    </section>
  );
}
