"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { site, type SiteContent } from "@/content";
import { loadPreviewSnapshot } from "@/lib/admin/content-store";
import { useAdminSession } from "@/lib/admin/session";
import { hydrateContentImages } from "@/lib/content/media";
import { SectionRenderer } from "@/components/page/section-renderer";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { MotionLayer } from "@/components/motion/motion-layer";

/**
 * Draft preview — shows the current browser draft using the exact public
 * components. Kept under /admin so it inherits noindex and is never listed in
 * the sitemap. It never writes to the live site.
 */
export default function PreviewPage() {
  const router = useRouter();
  const { signedIn, ready: sessionReady } = useAdminSession();
  const [snapshot, setSnapshot] = useState<{
    content: SiteContent;
    uploadUrls: Record<string, string>;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionReady && !signedIn) router.replace("/admin");
  }, [sessionReady, signedIn, router]);

  useEffect(() => {
    if (!sessionReady || !signedIn) return;
    let cancelled = false;
    let urlsToRevoke: string[] = [];

    (async () => {
      try {
        const snap = await loadPreviewSnapshot(site);
        if (cancelled) {
          for (const url of Object.values(snap.uploadUrls)) URL.revokeObjectURL(url);
          return;
        }
        urlsToRevoke = Object.values(snap.uploadUrls);
        setSnapshot(snap);
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "The preview could not be loaded.",
          );
        }
      }
    })();

    return () => {
      cancelled = true;
      for (const url of urlsToRevoke) URL.revokeObjectURL(url);
    };
  }, [sessionReady, signedIn]);

  if (!sessionReady || !signedIn) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper">
        <p className="label">Checking access…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper px-6">
        <div className="max-w-md rounded-2xl border border-line bg-white p-6 text-center">
          <p className="label">Preview</p>
          <p className="mt-3 text-[14px] text-ink">{error}</p>
          <Link href="/admin/console" className="btn btn-primary btn-sm mt-5 inline-flex">
            Back to editor
          </Link>
        </div>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper">
        <p className="label">Loading preview…</p>
      </div>
    );
  }

  const content = hydrateContentImages(snapshot.content, snapshot.uploadUrls);

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-blue/20 bg-blue px-4 py-3 text-white sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-[12.5px] leading-snug font-medium">
          Preview only — not live yet. This shows your saved changes on this device.
        </p>
        <div className="flex shrink-0 items-center gap-2 text-[12px]">
          <Link
            href="/admin/console"
            className="rounded-full border border-white/40 px-3 py-1 transition-colors hover:bg-white/10"
          >
            Back to editor
          </Link>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-white/40 px-3 py-1 transition-colors hover:bg-white/10"
          >
            View live site ↗
          </Link>
        </div>
      </div>

      <SiteHeader
        brand={content.brand}
        header={content.header}
        nav={content.nav}
        sections={content.sections}
      />

      <main id="main">
        <SectionRenderer sections={content.sections} />
      </main>

      <SiteFooter
        brand={content.brand}
        contact={content.contact}
        footer={content.footer}
        nav={content.nav}
        sections={content.sections}
      />

      <MotionLayer />
    </>
  );
}
