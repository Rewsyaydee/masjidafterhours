import type { TickerItem } from "@/content";

/**
 * The running note under the hero: what is coming up, in one long line.
 * Duplicated once for a seamless loop; pauses on hover and under
 * prefers-reduced-motion (see globals.css).
 */
export function Ticker({ items }: { items: TickerItem[] }) {
  const clean = items.filter((item) => item.text.trim());
  if (!clean.length) return null;

  const strip = (duplicate: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={duplicate ? true : undefined}>
      {clean.map((item, index) => (
        <span key={`${item.text}-${index}`} className="flex items-center whitespace-nowrap">
          <span aria-hidden="true" className="px-6 text-blue/70">
            ↗
          </span>
          <span>{item.text}</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="border-y border-rule bg-paper">
      <div className="ticker-mask edge py-3.5 text-[0.9rem] text-blue">
        <div className="ticker-track">
          {strip(false)}
          {strip(true)}
        </div>
      </div>
    </div>
  );
}
