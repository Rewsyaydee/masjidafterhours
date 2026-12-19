import type { SiteContent } from "@/content";
import { collectUploadIds } from "@/lib/content/media";
import { getUploadsById } from "./media-store";

export const HANDOFF_FORMAT = "mah-content-handoff";
export const HANDOFF_VERSION = 2;

export type HandoffUpload = {
  id: string;
  fileName: string;
  mimeType: string;
  ext: string;
  width: number;
  height: number;
  dataBase64: string;
};

export type HandoffPackage = {
  format: typeof HANDOFF_FORMAT;
  version: typeof HANDOFF_VERSION;
  exportedAt: string;
  content: SiteContent;
  uploads: HandoffUpload[];
};

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error("One of the uploaded images could not be read."));
    reader.readAsDataURL(blob);
  });
}

/**
 * Builds a self-contained hand-off file: the full content draft plus every
 * uploaded image still referenced by it. Unused uploads are left out.
 */
export async function buildHandoffPackage(content: SiteContent): Promise<HandoffPackage> {
  const uploadIds = Array.from(collectUploadIds(content)).sort();
  const uploads: HandoffUpload[] = [];

  if (uploadIds.length) {
    const records = await getUploadsById();
    for (const id of uploadIds) {
      const record = records[id];
      if (!record) {
        throw new Error(
          "One of the uploaded images is missing from this browser's storage. Please choose the image again.",
        );
      }
      uploads.push({
        id: record.id,
        fileName: record.name,
        mimeType: record.mime,
        ext: record.ext,
        width: record.width,
        height: record.height,
        dataBase64: await blobToBase64(record.blob),
      });
    }
  }

  return {
    format: HANDOFF_FORMAT,
    version: HANDOFF_VERSION,
    exportedAt: new Date().toISOString(),
    content,
    uploads,
  };
}

export function handoffFileName(date = new Date()): string {
  const stamp = date.toISOString().slice(0, 10);
  return `masjid-after-hours-changes-${stamp}.json`;
}

export function downloadHandoffPackage(pkg: HandoffPackage): string {
  const fileName = handoffFileName();
  const blob = new Blob([JSON.stringify(pkg)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return fileName;
}
