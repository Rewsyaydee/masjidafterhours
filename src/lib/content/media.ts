import type { FocalPoint, ImageRef } from "@/content";

/** Convert a focal point to a CSS object-position value. */
export function focalToPosition(focal?: FocalPoint, fallback = "50% 50%"): string {
  if (!focal) return fallback;
  const x = clampPercent(focal.x);
  const y = clampPercent(focal.y);
  return `${x}% ${y}%`;
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export const FOCAL_PRESETS: Array<{ label: string; focal: FocalPoint }> = [
  { label: "Centre", focal: { x: 50, y: 50 } },
  { label: "Top", focal: { x: 50, y: 20 } },
  { label: "Bottom", focal: { x: 50, y: 80 } },
  { label: "Left", focal: { x: 20, y: 50 } },
  { label: "Right", focal: { x: 80, y: 50 } },
];

export function uploadExtension(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/jpeg") return "jpg";
  return "webp";
}

export function uploadPublicPath(id: string, mime: string): string {
  return `/images/uploads/${id}.${uploadExtension(mime)}`;
}

function looksLikeImageRef(value: unknown): value is ImageRef {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof record.src === "string" && typeof record.alt === "string";
}

/**
 * Deep-clone content and resolve draft upload ids to object URLs for preview.
 * Published content has no upload ids, so this returns an equivalent copy.
 */
export function hydrateContentImages<T>(
  value: T,
  uploadUrls: Record<string, string>,
): T {
  if (Array.isArray(value)) {
    return value.map((item) => hydrateContentImages(item, uploadUrls)) as T;
  }
  if (value && typeof value === "object") {
    if (looksLikeImageRef(value)) {
      const resolved =
        value.uploadId && uploadUrls[value.uploadId]
          ? uploadUrls[value.uploadId]
          : value.src;
      return { ...value, src: resolved } as T;
    }
    const output: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      output[key] = hydrateContentImages(child, uploadUrls);
    }
    return output as T;
  }
  return value;
}

export function resolveImageUrl(
  image: ImageRef | undefined,
  uploadUrls: Record<string, string>,
): string {
  if (!image) return "";
  if (image.uploadId && uploadUrls[image.uploadId]) {
    return uploadUrls[image.uploadId];
  }
  return image.src || "";
}

/** Collect every draft upload id referenced anywhere in the content. */
export function collectUploadIds(value: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) collectUploadIds(item, found);
    return found;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (looksLikeImageRef(value)) {
      if (typeof record.uploadId === "string" && record.uploadId) {
        found.add(record.uploadId);
      }
      return found;
    }
    for (const child of Object.values(record)) collectUploadIds(child, found);
  }
  return found;
}

export function emptyImage(overrides: Partial<ImageRef> = {}): ImageRef {
  return {
    src: "",
    alt: "",
    decorative: false,
    focal: { x: 50, y: 50 },
    ...overrides,
  };
}
