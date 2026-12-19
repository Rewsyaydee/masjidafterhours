import Link from "next/link";
import { site } from "@/content";
import { Wordmark } from "@/components/site/wordmark";

export default function NotFound() {
  const page = site.notFoundPage;

  return (
    <main className="edge flex min-h-dvh flex-col">
      <header className="flex items-center justify-between pt-5 pb-6">
        <Link href="/" aria-label={site.brand.name}>
          <Wordmark brand={site.brand} />
        </Link>
        <Link href="/" className="pill">
          {page.pillLabel}
        </Link>
      </header>

      <div className="flex flex-1 flex-col items-start justify-center border-t border-rule py-16">
        <p className="label">{page.eyebrow}</p>
        <h1 className="mast mt-6 max-w-[16ch] text-[clamp(2.6rem,8vw,6.5rem)]">
          {page.title.map((line, index) => (
            <span key={`${line.text}-${index}`} className={line.accent ? "italic" : undefined}>
              {line.text}
            </span>
          ))}
        </h1>
        <p className="mt-6 max-w-[38ch] text-[1.0625rem] leading-[1.5] tracking-[-0.01em]">
          {page.body}
        </p>
        <Link
          href="/"
          className="mt-9 text-[0.95rem] text-blue underline decoration-rule underline-offset-4"
        >
          {page.homeCtaLabel}
        </Link>
        <p className="mt-12 text-[0.6875rem] tracking-[0.16em] text-blue/80 uppercase">
          {site.brand.name}
        </p>
      </div>
    </main>
  );
}
