import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content";
import { Wordmark } from "@/components/site/wordmark";

const page = site.creditsPage;

export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
  robots: { index: true, follow: true },
};

/**
 * Credits page — the visible half of the attribution required by the open
 * licences on the photography and artwork. Copy and entries are editable from
 * the admin console; CREDITS.md mirrors the current published attributions.
 */
export default function CreditsPage() {
  return (
    <main className="edge flex min-h-dvh flex-col">
      <header className="flex items-center justify-between pt-5 pb-6">
        <Link href="/" aria-label={site.brand.name}>
          <Wordmark brand={site.brand} />
        </Link>
        <Link href="/" className="pill">
          {page.backLabel}
        </Link>
      </header>

      <div className="border-t border-rule py-[clamp(2.5rem,6vw,5rem)]">
        <p className="label">{page.eyebrow}</p>
        <h1 className="mast mt-5 max-w-[18ch] text-[clamp(2.2rem,6vw,4.6rem)]">
          {page.title}
        </h1>
        <p className="mt-6 max-w-[42ch] text-[1.0625rem] leading-[1.5] tracking-[-0.01em]">
          {page.intro}
        </p>
      </div>

      <ul className="border-b border-rule">
        {page.entries.map((credit) => (
          <li
            key={credit.id}
            className="grid grid-cols-12 gap-x-0 gap-y-2 border-t border-rule py-6 md:gap-x-6"
          >
            <div className="col-span-12 md:col-span-4">
              <p className="font-serif text-[1.35rem] leading-[1.15] tracking-[-0.025em]">
                {credit.title}
              </p>
              <p className="mt-1 text-[0.85rem] text-ink/70">{credit.date}</p>
            </div>
            <div className="col-span-12 md:col-span-4">
              <p className="text-[0.95rem]">{credit.maker}</p>
              <p className="mt-1 text-[0.85rem] text-ink/70">
                {credit.licence}
                {credit.licenceUrl ? (
                  <>
                    {" · "}
                    <a
                      href={credit.licenceUrl}
                      className="underline decoration-rule underline-offset-2"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {page.licenceLinkLabel}
                    </a>
                  </>
                ) : null}
              </p>
            </div>
            <div className="col-span-12 md:col-span-4">
              {credit.sourceUrl ? (
                <a
                  href={credit.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[0.9rem] text-blue underline decoration-rule underline-offset-2"
                >
                  {credit.source}
                </a>
              ) : (
                <p className="text-[0.9rem]">{credit.source}</p>
              )}
              {credit.note ? (
                <p className="mt-2 text-[0.8rem] leading-[1.4] text-ink/70">{credit.note}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <p className="py-8 text-[0.8rem] leading-[1.5] text-ink/70">{page.colophon}</p>

      <footer className="border-t border-rule py-6 text-[0.75rem] tracking-[0.08em] text-ink/70 uppercase">
        {site.footer.legal}
      </footer>
    </main>
  );
}
