"use client";

import type { ContentDraft } from "@/lib/admin/content-store";

/**
 * A small, honest preview of the hero copy while it is being edited.
 * It renders with the real site typography so the client can judge the words
 * in context — it does not touch the published page.
 */
export function HeroPreview({ draft }: { draft: ContentDraft }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="border-b border-line bg-mist px-4 py-2 font-mono text-[9px] tracking-[0.2em] text-muted uppercase">
        Draft preview · hero
      </div>
      <div className="p-5">
        <span className="font-mono text-[8.5px] tracking-[0.18em] text-muted uppercase">
          {draft.hero.eyebrow}
        </span>
        <p className="display mt-3 text-[1.75rem] leading-[0.95] text-ink">
          {draft.hero.title.map((line) => (
            <span
              key={`${line.text}-${line.accent ? "a" : "n"}`}
              className={line.accent ? "block text-blue italic" : "block"}
            >
              {line.text || "\u00a0"}
            </span>
          ))}
        </p>
        <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
          {draft.hero.lead}
        </p>
        <span className="btn btn-primary btn-sm mt-4">
          {draft.hero.primaryCta.label}
        </span>
      </div>
    </div>
  );
}
