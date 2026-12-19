"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ImageRef, SiteContent } from "@/content";

export type MediaLibraryItem = { src: string; label: string; group: string };

export type WorkspaceValue = {
  draft: SiteContent;
  update: (mutator: (current: SiteContent) => SiteContent) => void;
  uploadUrls: Record<string, string>;
  resolveImage: (image: ImageRef | undefined) => string;
  uploadImage: (file: File) => Promise<{ uploadId: string; src: string }>;
  library: MediaLibraryItem[];
};

const WorkspaceContext = createContext<WorkspaceValue | null>(null);

export function WorkspaceProvider({
  value,
  children,
}: {
  value: WorkspaceValue;
  children: ReactNode;
}) {
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceValue {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error("Admin editor used outside the workspace provider.");
  return value;
}
