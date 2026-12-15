import { site } from "@/content";

/**
 * The running note under the hero: what is coming up, in one long line.
 * Duplicated once for a seamless loop; pauses on hover and under
 * prefers-reduced-motion (see globals.css).
 */
export function Ticker() {
  const items = site.ticker;
  const strip = (
    <div className="flex shrink-0 items-center">
      {items.map((item, index) => (
        <span key={`${item.text}-${index}`} className="flex items-center whitespace-nowrap">
          <span aria-hidden="true" className="px-6 text-blue/60">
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
          {strip}
          {strip}
        </div>
      </div>
    </div>
  );
}
