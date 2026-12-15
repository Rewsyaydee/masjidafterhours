"use client";

import { useCallback, useEffect, useState } from "react";
import { site } from "@/content";
import type { SiteContent } from "@/content";

/**
 * Content store — the modular seam
 * ----------------------------------------------------------------------------
 * The console edits a `SiteContent` object. Right now it is persisted in
 * localStorage, because this build has no backend.
 *
 * To make this a real CMS later, implement `ContentAdapter` against an API
 * (GET/PATCH /api/content), hand it to `useContentDraft`, and nothing in the
 * UI needs to change.
 *
 * IMPORTANT: nothing here publishes to the live site. Drafts are local to one
 * browser until a developer exports them into src/content/site.ts.
 */

export type ContentDraft = SiteContent;

export const DRAFT_KEY = "mah.content.v1";

export interface ContentAdapter {
  read(): ContentDraft | null;
  write(content: ContentDraft): void;
  clear(): void;
}

export const localStorageAdapter: ContentAdapter = {
  read() {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      // Merge over the shipped content so an older draft can never break a
      // newer site (missing keys fall back to today's copy).
      return mergeContent(site, JSON.parse(raw) as unknown);
    } catch {
      return null;
    }
  },
  write(content) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(content));
    } catch {
      /* quota / private mode — the UI still holds the draft in memory */
    }
  },
  clear() {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* no-op */
    }
  },
};

/** Recursively fill gaps in a stored draft from the shipped content. */
function mergeContent<T>(base: T, saved: unknown): T {
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return base;
  if (!base || typeof base !== "object" || Array.isArray(base)) return base;

  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  const savedRecord = saved as Record<string, unknown>;

  for (const key of Object.keys(result)) {
    const baseValue = result[key];
    if (Array.isArray(baseValue)) {
      if (Array.isArray(savedRecord[key])) result[key] = savedRecord[key];
    } else if (baseValue && typeof baseValue === "object") {
      result[key] = mergeContent(baseValue, savedRecord[key]);
    } else if (savedRecord[key] !== undefined) {
      result[key] = savedRecord[key];
    }
  }

  return result as T;
}

export function useContentDraft() {
  const [draft, setDraft] = useState<ContentDraft>(site);
  const [dirty, setDirty] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // localStorage only exists in the browser — the draft is hydrated after
    // mount so server and client render the same published content first.
    const saved = localStorageAdapter.read();
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDraft(saved);
      setDirty(true);
    }
    setReady(true);
  }, []);

  const update = useCallback((mutator: (current: ContentDraft) => ContentDraft) => {
    setDraft((current) => {
      const next = mutator(current);
      localStorageAdapter.write(next);
      return next;
    });
    setDirty(true);
  }, []);

  const reset = useCallback(() => {
    localStorageAdapter.clear();
    setDraft(site);
    setDirty(false);
  }, []);

  return { draft, update, reset, dirty, ready };
}

export function exportDraft(content: ContentDraft): string {
  return JSON.stringify(content, null, 2);
}

export function downloadDraft(content: ContentDraft) {
  const blob = new Blob([exportDraft(content)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "masjid-after-hours-content.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
