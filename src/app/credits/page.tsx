import type { Metadata } from "next";
import Link from "next/link";
import { credits } from "@/content/credits";
import { site } from "@/content";
import { Wordmark } from "@/components/site/wordmark";

export const metadata: Metadata = {
  title: "Credits",
  description: "Photography, drawings and type used on the Masjid After Hours Crew site.",
  robots: { index: true, follow: true },
};

/**
 * Credits page — the visible half of the attribution required by the CC
 * licences on the photography and the 1849 lithograph. Mirrors CREDITS.md.
 */
export default function CreditsPage() {
  return (
    <main className="edge flex min-h-dvh flex-col">
      <header className="flex items-center justify-between pt-5 pb-6">
        <Link href="/" aria-label={site.brand.name}>
          <Wordmark />
        </Link>
        <Link href="/" className="pill">
          Back to the masjid
        </Link>
      </header>

      <div className="border-t border-rule py-[clamp(2.5rem,6vw,5rem)]">
        <p className="label">Credits</p>
        <h1 className="mast mt-5 max-w-[18ch] text-[clamp(2.2rem,6vw,4.6rem)]">
          Drawings and photographs
        </h1>
        <p className="mt-6 max-w-[42ch] text-[1.0625rem] leading-[1.5] tracking-[-0.01em]">
          The pencil studies are by Friedrich Maximilian Hessemer, drawn in Cairo in
          1829–1830 and held by the Städel Museum. The lithograph is by David
          Roberts, printed by Louis Haghe in 1849. The photographs are the work of
          the people named below. Everything is public domain or openly licensed;
          none of it is AI-generated.
        </p>
      </div>

      <ul className="border-b border-rule">
        {credits.map((credit) => (
          <li key={credit.title} className="grid grid-cols-12 gap-x-0 gap-y-2 border-t border-rule py-6 md:gap-x-6">
            <div className="col-span-12 md:col-span-4">
              <p className="font-serif text-[1.35rem] leading-[1.15] tracking-[-0.025em]">{credit.title}</p>
              <p className="mt-1 text-[0.85rem] text-ink/60">{credit.date}</p>
            </div>
            <div className="col-span-12 md:col-span-4">
              <p className="text-[0.95rem]">{credit.maker}</p>
              <p className="mt-1 text-[0.85rem] text-ink/60">
                {credit.licence}
                {credit.licenceUrl ? (
                  <>
                    {" · "}
                    <a href={credit.licenceUrl} className="underline decoration-rule underline-offset-2" target="_blank" rel="noopener noreferrer">
                      licence
                    </a>
                  </>
                ) : null}
              </p>
            </div>
            <div className="col-span-12 md:col-span-4">
              <a
                href={credit.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[0.9rem] text-blue underline decoration-rule underline-offset-2"
              >
                {credit.source}
              </a>
              {credit.note ? <p className="mt-2 text-[0.8rem] leading-[1.4] text-ink/55">{credit.note}</p> : null}
            </div>
          </li>
        ))}
      </ul>

      <p className="py-8 text-[0.8rem] leading-[1.5] text-ink/60">
        Type: Newsreader and Inter, both open source (SIL Open Font License), served
        by Google Fonts. Built with Next.js and Tailwind CSS.
      </p>

      <footer className="border-t border-rule py-6 text-[0.75rem] tracking-[0.08em] text-ink/50 uppercase">
        {site.footer.legal}
      </footer>
    </main>
  );
}
