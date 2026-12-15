import { site } from "@/content";
import { Plate } from "@/components/site/plate";
import { Ticker } from "@/components/site/ticker";

/**
 * Hero — engraving across the top edge, headline on clean paper, ticker along
 * the bottom. The whole screen is a single composition; nothing competes.
 */
export function Hero() {
  return (
    <section id="home" className="relative flex min-h-[calc(100svh-9.5rem)] flex-col">
      <div data-mo="hero-plate">
        <Plate
          src="/art/ibn-tulun.jpg"
          className="h-[clamp(96px,14vw,200px)] w-full"
          position="50% 62%"
          priority
          alt=""
        />
      </div>

      <div className="edge flex flex-1 flex-col items-center justify-center py-[clamp(1.75rem,4.5vw,3.5rem)] text-center">
        <p className="label" data-mo="hero-fade">{site.hero.eyebrow}</p>

        <h1 className="mast mt-5 text-[clamp(2.5rem,7.2vw,6.6rem)]">
          {site.hero.title.map((line) => (
            <span key={line.text} className={line.accent ? "hero-line block italic" : "hero-line block"}>
              {line.text}
            </span>
          ))}
        </h1>

        <a
          href="#about"
          aria-label="Scroll to about"
          data-mo="hero-fade"
          className="mt-9 text-[1.35rem] text-blue transition-transform duration-500 hover:translate-y-1"
        >
          <span aria-hidden="true">↓</span>
        </a>
      </div>

      <Ticker />
    </section>
  );
}
