import Link from "next/link";
import { Logo } from "@/components/site/logo";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_40%,rgba(27,57,224,0.10),transparent_60%)]"
      />
      <Logo />
      <p className="mt-14 font-mono text-[10px] tracking-[0.24em] text-muted uppercase">
        Error 404
      </p>
      <h1 className="display-md mt-4 max-w-[18ch]">
        This page is <span className="accent-italic">after hours</span>.
      </h1>
      <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-muted">
        It is not here, or it never was. Either way, the masjid is still open.
      </p>
      <Link href="/" className="btn btn-primary mt-8">
        Back to the homepage
      </Link>
    </main>
  );
}
