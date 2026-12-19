"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { site } from "@/content";
import { Wordmark } from "@/components/site/wordmark";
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
      <aside className="relative hidden overflow-hidden bg-blue p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="relative">
          <Link href="/" aria-label="Back to the public site" className="inline-block text-white">
            <Wordmark brand={site.brand} />
          </Link>
        </div>

        <div className="relative">
          <p className="text-[0.6875rem] tracking-[0.16em] text-white/80 uppercase">
            Restricted · Content console
          </p>
          <h1 className="mast mt-6 text-[clamp(2.6rem,4.5vw,4rem)] text-white">
            The room behind
            <br />
            <span className="italic">the room.</span>
          </h1>
          <p className="mt-5 max-w-[34ch] text-[0.95rem] leading-[1.55] text-white/80">
            Edit every word, image and section. Nothing here is published — the
            crew&apos;s developer applies the file you download.
          </p>
        </div>

        <p className="relative text-[0.625rem] tracking-[0.16em] text-white/80 uppercase">
          Demo access gate · not production security
        </p>
      </aside>

      {/* Right — the form */}
      <div className="relative flex flex-col bg-paper px-6 py-14 sm:px-10">
        <Link
          href="/"
          className="link-underline absolute top-7 right-7 text-[0.8125rem] text-blue hover:text-blue/80"
        >
          ← Back to site
        </Link>

        <div className="mx-auto my-auto w-full max-w-sm">
          <div className="mb-10 text-blue lg:hidden">
            <Wordmark brand={site.brand} />
          </div>
          <p className="label">Restricted</p>
          <h2 className="mast mt-4 text-[clamp(2rem,4vw,2.7rem)]">Admin access</h2>
          <p className="mt-4 text-[0.95rem] leading-[1.55] text-ink/80">
            Sign in to open the content console. This is a simple demonstration
            gate for one client, not a secure account system.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
            <label className="block">
              <span className="label text-blue/80">Username</span>
              <input
                type="text"
                name="username"
                autoComplete="username"
                autoFocus
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-rule bg-paper px-4 py-3 text-sm text-ink transition-colors placeholder:text-ink/40 focus:border-blue focus:outline-none"
                placeholder="admin"
              />
            </label>

            <label className="block">
              <span className="label text-blue/80">Password</span>
              <span className="relative mt-1.5 block">
                <input
                  type={reveal ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-rule bg-paper px-4 py-3 pr-12 text-sm text-ink transition-colors placeholder:text-ink/40 focus:border-blue focus:outline-none"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setReveal((value) => !value)}
                  aria-label={reveal ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-lg text-blue transition-colors hover:text-blue/70"
                >
                  {reveal ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </span>
            </label>

            {error ? (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[0.8125rem] text-red-700"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="cta mt-1 w-full disabled:cursor-not-allowed disabled:opacity-70"
            >
              {busy ? "Checking…" : "Sign in"}
            </button>
          </form>

          <div className="mt-8 border-t border-rule pt-4">
            <p className="label text-blue/80">About this gate</p>
            <p className="mt-2 text-[0.75rem] leading-[1.55] text-ink/70">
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
