"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { signOut, useAdminSession } from "@/lib/admin/session";

export default function ConsoleLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { signedIn, ready } = useAdminSession();

  useEffect(() => {
    if (ready && !signedIn) router.replace("/admin");
  }, [ready, signedIn, router]);

  if (!ready || !signedIn) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <p className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
          Checking access…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-mist">
      <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-xl">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Back to the public site">
              <Logo compact />
            </Link>
            <span aria-hidden="true" className="hidden h-4 w-px bg-line sm:block" />
            <span className="hidden font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase sm:block">
              Content console
            </span>
            <span className="chip chip-ice hidden sm:inline-flex">Demo</span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="hidden text-[12px] text-muted transition-colors hover:text-ink sm:block"
            >
              View site ↗
            </Link>
            <button
              type="button"
              onClick={() => {
                signOut();
                router.replace("/admin");
              }}
              className="btn btn-ghost btn-sm"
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
