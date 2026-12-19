import { idbClear, idbGet, idbGetAll, idbPut } from "./idb";
import { prepareImage, type PreparedImage } from "./image-processing";
import { uploadPublicPath } from "@/lib/content/media";

export type StoredUpload = {
  id: string;
  /** Original file name, shown only to the client and kept for hand-off. */
  name: string;
  mime: string;
  ext: string;
  width: number;
  height: number;
  size: number;
  blob: Blob;
  createdAt: number;
};

function newUploadId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `up-${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
  }
  return `up-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

export async function saveUpload(file: File): Promise<StoredUpload> {
  const prepared: PreparedImage = await prepareImage(file);
  const id = newUploadId();
  const record: StoredUpload = {
    id,
    name: file.name || "upload",
    mime: prepared.mime,
    ext: prepared.ext,
    width: prepared.width,
    height: prepared.height,
    size: prepared.blob.size,
    blob: prepared.blob,
    createdAt: Date.now(),
  };
  await idbPut("media", id, record);
  return record;
}

export function uploadRecordToRef(record: StoredUpload): {
  uploadId: string;
  src: string;
} {
  return {
    uploadId: record.id,
    src: uploadPublicPath(record.id, record.mime),
  };
}

export async function getUpload(id: string): Promise<StoredUpload | undefined> {
  return idbGet<StoredUpload>("media", id);
}

export async function getAllUploads(): Promise<StoredUpload[]> {
  return idbGetAll<StoredUpload>("media");
}

export async function getUploadsById(): Promise<Record<string, StoredUpload>> {
  const all = await getAllUploads();
  return Object.fromEntries(all.map((upload) => [upload.id, upload]));
}

export async function clearUploads(): Promise<void> {
  await idbClear("media");
}
