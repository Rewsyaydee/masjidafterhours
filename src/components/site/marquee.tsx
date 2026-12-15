import { cn } from "@/lib/cn";

/**
 * A slow, endlessly looping strip. Two identical halves so the -50% translate
 * is seamless. Pauses on hover; motion is disabled by the global reduced-motion
 * rules.
 */
export function Marquee({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  return (
    <div className={cn("marquee overflow-hidden border-y border-line py-5", className)}>
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1}
            className="flex shrink-0 items-center gap-10 pr-10"
          >
            {items.map((item) => (
              <span key={`${copy}-${item}`} className="flex items-center gap-10">
                <span className="font-serif text-2xl tracking-tight text-ink/80 italic sm:text-3xl">
                  {item}
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-blue/60"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
