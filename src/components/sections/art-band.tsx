import { Plate } from "@/components/site/plate";

/**
 * Full-bleed art break. Two of these punctuate the page — one drawing, one
 * photograph — the way the reference uses its toile panels.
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
      <Plate src={src} position={position} className={`w-full ${height}`} />
      {caption ? (
        <p className="edge pt-3 text-[0.6875rem] tracking-[0.16em] text-blue/70 uppercase">
          {caption}
        </p>
      ) : null}
    </section>
  );
}
