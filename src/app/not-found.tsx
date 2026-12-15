import Link from "next/link";
import { Wordmark } from "@/components/site/wordmark";
import { site } from "@/content";

export default function NotFound() {
  return (
    <main className="edge flex min-h-dvh flex-col">
      <header className="flex items-center justify-between pt-5 pb-6">
        <Wordmark />
        <Link href="/" className="pill">
          Back to the masjid
        </Link>
      </header>

      <div className="flex flex-1 flex-col items-start justify-center border-t border-rule py-16">
        <p className="label">Error 404</p>
        <h1 className="mast mt-6 max-w-[16ch] text-[clamp(2.6rem,8vw,6.5rem)]">
          This page is <span className="italic">after hours</span>.
        </h1>
        <p className="mt-6 max-w-[38ch] text-[1.0625rem] leading-[1.5] tracking-[-0.01em]">
          It is not here, or it never was. Either way, the masjid is still open.
        </p>
        <Link href="/" className="mt-9 text-[0.95rem] text-blue underline decoration-rule underline-offset-4">
          Back to the homepage
        </Link>
        <p className="mt-12 text-[0.6875rem] tracking-[0.16em] text-blue/50 uppercase">
          {site.brand.name}
        </p>
      </div>
    </main>
  );
}
