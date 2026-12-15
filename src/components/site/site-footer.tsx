import Link from "next/link";
import { site } from "@/content";
import { Plate } from "@/components/site/plate";

/**
 * Footer — the second blue field. Wordmark left, contact and links right,
 * then a strip of the 1849 lithograph along the very bottom edge.
 */
export function SiteFooter() {
  return (
    <footer className="edge pt-[clamp(2.5rem,5vw,4rem)]">
      <div className="bg-blue text-white">
        <div className="grid grid-cols-12 gap-x-0 gap-y-10 md:gap-x-8 p-[clamp(1.5rem,4.5vw,4rem)]">
          <div className="col-span-12 md:col-span-5">
            <p className="font-serif text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[0.95] tracking-[-0.035em] uppercase">
              <span className="block">Masjid</span>
              <span className="block">After Hours</span>
              <span className="block">Crew</span>
            </p>
            <p className="mt-6 max-w-[22rem] text-[0.95rem] leading-[1.5] text-white/70">
              {site.footer.tagline}
            </p>
          </div>

          <div className="col-span-6 md:col-span-2 md:col-start-7">
            <p className="text-[0.6875rem] tracking-[0.16em] text-white/50 uppercase">Go to</p>
            <ul className="mt-4 space-y-2 text-[0.95rem]">
              {site.nav
                .filter((item) => item.href.startsWith("#"))
                .map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="transition-colors duration-300 hover:text-white/70">
                      {item.label}
                    </a>
                  </li>
                ))}
            </ul>
          </div>

          <div className="col-span-6 md:col-span-3 md:col-start-10">
            <p className="text-[0.6875rem] tracking-[0.16em] text-white/50 uppercase">Say hello</p>
            <a
              href={`mailto:${site.contact.email}`}
              className="mt-4 block break-words text-[0.95rem] underline decoration-white/30 underline-offset-4 transition-colors duration-300 hover:text-white/70"
            >
              {site.contact.email}
            </a>
            <p className="mt-4 text-[0.9rem] leading-[1.5] text-white/60">{site.contact.location}</p>
            <p className="mt-1 text-[0.9rem] leading-[1.5] text-white/60">{site.contact.note}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/25 px-[clamp(1.5rem,4.5vw,4rem)] py-5 text-[0.75rem] tracking-[0.08em] text-white/55 uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>{site.footer.legal}</p>
          <p>{site.footer.note}</p>
          <Link href="/credits" className="transition-colors duration-300 hover:text-white">
            Credits
          </Link>
        </div>
      </div>

      {/* bottom plate — a nod to the drawings the site is built around */}
      <Plate
        src="/art/cairo-panorama.jpg"
        position="50% 26%"
        className="mt-3 h-[clamp(56px,7vw,96px)] w-full opacity-70"
        sizes="100vw"
        motion="plate"
      />
    </footer>
  );
}
