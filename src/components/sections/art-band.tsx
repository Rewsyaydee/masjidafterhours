import { Plate } from "@/components/site/plate";

/**
 * Full-bleed art break. Two of these punctuate the page — one drawing, one
 * photograph — the way the reference uses its toile panels.
 *
 * The image is rendered as two halves; the motion layer slides them together
 * as the band comes into view, then drifts the plate as it passes.
 */
export function ArtBand({
  src,
  position = "50% 50%",
  height = "h-[clamp(220px,32vw,420px)]",
  caption,
}: {
  src: string;
  position?: string;
  height?: string;
  caption?: string;
}) {
  return (
    <section aria-hidden={caption ? undefined : true} className="w-full">
      <Plate
        src={src}
        position={position}
        halves
        motion="plate"
        className={`w-full ${height}`}
      />
      {caption ? (
        <p className="edge pt-3 text-[0.6875rem] tracking-[0.16em] text-blue/70 uppercase">
          {caption}
        </p>
      ) : null}
    </section>
  );
}
