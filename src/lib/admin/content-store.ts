"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ImageRef, SiteContent } from "@/content";
import { cloneData } from "@/lib/content/defaults";
import { resolveImageUrl } from "@/lib/content/media";
import { idbDelete, idbGet, idbPut } from "./idb";
import {
  clearUploads,
  getAllUploads,
  saveUpload,
  uploadRecordToRef,
} from "./media-store";
import { migrateLegacyDraft } from "./migration";

export const DRAFT_KEY = "mah.content.v2";
export const LEGACY_DRAFT_KEY = "mah.content.v1";
/** Small synchronous preview cache so a new preview tab always sees the latest edit. */
export const PREVIEW_KEY = "mah.preview.v2";

export type SaveState = "loading" | "saved" | "saving" | "error";

export type DraftSnapshot = {
  content: SiteContent;
  uploadUrls: Record<string, string>;
  isDirty: boolean;
};

function readLegacyDraft(published: SiteContent): SiteContent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LEGACY_DRAFT_KEY);
    if (!raw) return null;
    return migrateLegacyDraft(JSON.parse(raw) as unknown, published);
  } catch {
    return null;
  }
}

async function loadUploadUrls(): Promise<Record<string, string>> {
  const urls: Record<string, string> = {};
  try {
    const uploads = await getAllUploads();
    for (const upload of uploads) {
      urls[upload.id] = URL.createObjectURL(upload.blob);
    }
  } catch {
    // Storage unavailable — previews fall back to the future public path.
  }
  return urls;
}

/**
 * Loads the browser draft (and uploaded image URLs) for previews and the
 * console. Migrates an old `mah.content.v1` localStorage draft once, then
 * removes the legacy copy so a reset cannot bring it back.
 */
export async function loadDraftSnapshot(published: SiteContent): Promise<DraftSnapshot> {
  let content: SiteContent = published;
  let foundDraft = false;

  try {
    const stored = await idbGet<SiteContent>("drafts", DRAFT_KEY);
    if (stored) {
      content = stored;
      foundDraft = true;
    } else {
      const legacy = readLegacyDraft(published);
      if (legacy) {
        content = legacy;
        foundDraft = true;
        try {
          await idbPut("drafts", DRAFT_KEY, content);
          window.localStorage.removeItem(LEGACY_DRAFT_KEY);
        } catch {
          // Keep the draft in memory even if IndexedDB is unavailable.
        }
      }
    }
  } catch {
    const legacy = readLegacyDraft(published);
    if (legacy) {
      content = legacy;
      foundDraft = true;
    }
  }

  const uploadUrls = await loadUploadUrls();
  const isDirty = foundDraft && JSON.stringify(content) !== JSON.stringify(published);
  return { content, uploadUrls, isDirty };
}

/** Loads the current draft for the preview tab without writing anything. */
export async function loadPreviewSnapshot(published: SiteContent): Promise<{
  content: SiteContent;
  uploadUrls: Record<string, string>;
}> {
  let content: SiteContent | null = null;
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(PREVIEW_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (
          parsed &&
          typeof parsed === "object" &&
          (parsed as { version?: unknown }).version === 2 &&
          Array.isArray((parsed as { sections?: unknown }).sections)
        ) {
          content = parsed as SiteContent;
        }
      }
    } catch {
      content = null;
    }
  }
  const uploadUrls = await loadUploadUrls();
  if (content) return { content, uploadUrls };
  const snapshot = await loadDraftSnapshot(published);
  return { content: snapshot.content, uploadUrls };
}

export type ContentDraftApi = {
  draft: SiteContent;
  ready: boolean;
  dirty: boolean;
  saveState: SaveState;
  storageError: string | null;
  uploadUrls: Record<string, string>;
  update: (mutator: (current: SiteContent) => SiteContent) => void;
  reset: () => Promise<void>;
  uploadImage: (file: File) => Promise<{ uploadId: string; src: string }>;
  resolveImage: (image: ImageRef | undefined) => string;
};

export function useContentDraft(published: SiteContent): ContentDraftApi {
  const [draft, setDraft] = useState<SiteContent>(() => cloneData(published));
  const [ready, setReady] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("loading");
  const [storageError, setStorageError] = useState<string | null>(null);
  const [uploadUrls, setUploadUrls] = useState<Record<string, string>>({});
  const objectUrlsRef = useRef<Set<string>>(new Set());
  const lastSavedRef = useRef<string | null>(null);

  const dirty = useMemo(
    () => ready && JSON.stringify(draft) !== JSON.stringify(published),
    [draft, published, ready],
  );

  // Initial load: draft + uploaded image preview URLs.
  useEffect(() => {
    let cancelled = false;
    const trackedUrls = objectUrlsRef.current;

    (async () => {
      try {
        const snapshot = await loadDraftSnapshot(published);
        if (cancelled) {
          for (const url of Object.values(snapshot.uploadUrls)) URL.revokeObjectURL(url);
          return;
        }
        for (const url of Object.values(snapshot.uploadUrls)) trackedUrls.add(url);
        lastSavedRef.current = JSON.stringify(snapshot.content);
        setDraft(snapshot.content);
        setUploadUrls(snapshot.uploadUrls);
        setReady(true);
        setSaveState("saved");
      } catch (error) {
        if (cancelled) return;
        setReady(true);
        setSaveState("error");
        setStorageError(
          error instanceof Error ? error.message : "Browser storage is unavailable.",
        );
      }
    })();

    return () => {
      cancelled = true;
      for (const url of trackedUrls) URL.revokeObjectURL(url);
      trackedUrls.clear();
    };
  }, [published]);

  // Keep a small synchronous preview cache in step with every committed edit.
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(PREVIEW_KEY, JSON.stringify(draft));
    } catch {
      // Preview falls back to the saved IndexedDB draft if the cache is full.
    }
  }, [draft, ready]);

  // Auto-save the content draft to IndexedDB after each change.
  useEffect(() => {
    if (!ready) return;
    const serialized = JSON.stringify(draft);
    if (serialized === lastSavedRef.current) return;
    const timer = window.setTimeout(async () => {
      try {
        await idbPut("drafts", DRAFT_KEY, draft);
        lastSavedRef.current = JSON.stringify(draft);
        setSaveState("saved");
        setStorageError(null);
      } catch (error) {
        setSaveState("error");
        setStorageError(
          error instanceof Error
            ? error.message
            : "This browser could not save your changes.",
        );
      }
    }, 280);
    return () => window.clearTimeout(timer);
  }, [draft, ready]);

  const update = useCallback((mutator: (current: SiteContent) => SiteContent) => {
    setDraft((current) => mutator(current));
    setSaveState("saving");
  }, []);

  const reset = useCallback(async () => {
    for (const url of objectUrlsRef.current) URL.revokeObjectURL(url);
    objectUrlsRef.current.clear();
    const fresh = cloneData(published);
    lastSavedRef.current = JSON.stringify(fresh);
    setUploadUrls({});
    setDraft(fresh);
    setSaveState("saved");
    try {
      await idbDelete("drafts", DRAFT_KEY);
      await clearUploads();
      window.localStorage.removeItem(LEGACY_DRAFT_KEY);
      setStorageError(null);
    } catch (error) {
      setStorageError(
        error instanceof Error ? error.message : "Could not clear saved changes completely.",
      );
    }
  }, [published]);

  const uploadImage = useCallback(async (file: File) => {
    const record = await saveUpload(file);
    const previewUrl = URL.createObjectURL(record.blob);
    objectUrlsRef.current.add(previewUrl);
    setUploadUrls((current) => ({ ...current, [record.id]: previewUrl }));
    return uploadRecordToRef(record);
  }, []);

  const resolveImage = useCallback(
    (image: ImageRef | undefined) => resolveImageUrl(image, uploadUrls),
    [uploadUrls],
  );

  return {
    draft,
    ready,
    dirty,
    saveState,
    storageError,
    uploadUrls,
    update,
    reset,
    uploadImage,
    resolveImage,
  };
}
