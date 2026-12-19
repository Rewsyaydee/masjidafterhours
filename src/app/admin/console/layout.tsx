"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { site } from "@/content";
import { Wordmark } from "@/components/site/wordmark";
import { signOut, useAdminSession } from "@/lib/admin/session";

export default function ConsoleLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { signedIn, ready } = useAdminSession();

  useEffect(() => {
    if (ready && !signedIn) router.replace("/admin");
  }, [ready, signedIn, router]);

  if (!ready || !signedIn) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper">
        <p className="label">Checking access…</p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-mist">
      <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur-xl">
        <div className="edge flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Back to the public site" className="text-blue">
              <Wordmark brand={site.brand} />
            </Link>
            <span aria-hidden="true" className="hidden h-5 w-px bg-rule sm:block" />
            <span className="label hidden sm:block">Content console</span>
            <span className="hidden rounded-full border border-rule px-2.5 py-1 text-[0.625rem] tracking-[0.14em] text-blue uppercase sm:inline-block">
              Demo
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="link-underline hidden px-2 text-[0.8125rem] text-blue sm:block"
            >
              View live site ↗
            </Link>
            <button
              type="button"
              onClick={() => {
                signOut();
                router.replace("/admin");
              }}
              className="pill cursor-pointer bg-transparent"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {children}
    </div>
  );
}
