"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { PlaceholderArt } from "@/components/media/placeholder-art";
import { ADMIN_PASSWORD, ADMIN_USERNAME } from "@/lib/admin/credentials";
import { isSignedIn, signIn } from "@/lib/admin/session";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isSignedIn()) router.replace("/admin/console");
  }, [router]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    const valid =
      username.trim().toLowerCase() === ADMIN_USERNAME &&
      password === ADMIN_PASSWORD;

    // A short beat so the state change is visible rather than a jarring jump.
    window.setTimeout(() => {
      if (valid) {
        signIn(username.trim());
        router.replace("/admin/console");
      } else {
        setError("Those details don't match. Check and try again.");
        setBusy(false);
      }
    }, 320);
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      {/* Left — the quiet side */}
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 -right-32 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(51,88,255,0.32),rgba(51,88,255,0)_62%)] blur-3xl" />
          <div className="grain absolute inset-0 opacity-40" />
        </div>

        <div className="relative">
          <Logo variant="light" />
        </div>

        <div className="relative">
          <div className="arch h-[220px] w-[180px] border border-white/10">
            <PlaceholderArt seed={5} />
          </div>
          <h1 className="display mt-8 text-[2.6rem] leading-[0.95] text-white">
            The room behind
            <br />
            <span className="text-sky italic">the room.</span>
          </h1>
          <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-white/45">
            Edit copy, programme cards and article drafts. Nothing here is
            published — the crew&apos;s developer applies the exported file.
          </p>
        </div>

        <p className="relative font-mono text-[9px] tracking-[0.2em] text-white/30 uppercase">
          Demo access gate · not production security
        </p>
      </aside>

      {/* Right — the form */}
      <div className="relative flex flex-col justify-center px-6 py-14 sm:px-10">
        <Link
          href="/"
          className="link-underline absolute top-7 right-7 text-[12px] text-muted hover:text-ink"
        >
          ← Back to site
        </Link>

        <div className="mx-auto w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo compact />
          </div>
          <span className="eyebrow">Restricted</span>
          <h2 className="display-md mt-4 text-[2.2rem] text-ink">Admin access</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Sign in to open the content console. This is a demonstration gate
            for one client, not a public account system.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
            <label className="block">
              <span className="font-mono text-[9.5px] tracking-[0.16em] text-muted uppercase">
                Username
              </span>
              <input
                type="text"
                name="username"
                autoComplete="username"
                autoFocus
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink transition-colors focus:border-blue focus:outline-none"
                placeholder="admin"
              />
            </label>

            <label className="block">
              <span className="font-mono text-[9.5px] tracking-[0.16em] text-muted uppercase">
                Password
              </span>
              <span className="relative mt-1.5 block">
                <input
                  type={reveal ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-line bg-white px-4 py-3 pr-12 text-sm text-ink transition-colors focus:border-blue focus:outline-none"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setReveal((value) => !value)}
                  aria-label={reveal ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition-colors hover:text-ink"
                >
                  {reveal ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </span>
            </label>

            {error ? (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] text-red-700"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="btn btn-primary mt-1 w-full disabled:cursor-not-allowed disabled:opacity-70"
            >
              {busy ? "Checking…" : "Sign in"}
            </button>
          </form>

          <div className="mt-8 rounded-xl border border-dashed border-line bg-mist/60 p-4">
            <p className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
              About this gate
            </p>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
              Credentials are compiled into this page, so this is not secure
              authentication. Do not use it to protect anything confidential.
              Replace it with a real auth provider before production.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M1.8 10S4.9 4.6 10 4.6 18.2 10 18.2 10 15.1 15.4 10 15.4 1.8 10 1.8 10Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M1.8 10S4.9 4.6 10 4.6c1.4 0 2.6.4 3.6 1M18.2 10S15.1 15.4 10 15.4c-1.4 0-2.6-.4-3.6-1"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path d="m3 3 14 14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
