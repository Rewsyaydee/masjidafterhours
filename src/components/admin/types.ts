import type { ContentDraft } from "@/lib/admin/content-store";

export type EditorProps = {
  draft: ContentDraft;
  update: (mutator: (current: ContentDraft) => ContentDraft) => void;
};
