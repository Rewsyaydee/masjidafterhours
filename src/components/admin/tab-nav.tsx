"use client";

import { cn } from "@/lib/cn";

export type TabId = "copy" | "programmes" | "updates" | "media" | "export";

export const TABS: Array<{ id: TabId; label: string; note: string }> = [
  { id: "copy", label: "Copy", note: "Headlines and paragraphs" },
  { id: "programmes", label: "Programmes", note: "Cards and descriptions" },
  { id: "updates", label: "Updates", note: "Article drafts" },
  { id: "media", label: "Media", note: "Image slots" },
  { id: "export", label: "Export", note: "Hand off to a developer" },
];

export function TabNav({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (id: TabId) => void;
}) {
  return (
    <nav aria-label="Console sections" className="lg:sticky lg:top-24">
      <ul className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-2 lg:mx-0 lg:flex-col lg:gap-0.5 lg:px-0">
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          return (
            <li key={tab.id} className="shrink-0">
              <button
                type="button"
                onClick={() => onChange(tab.id)}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "group flex w-full flex-col items-start gap-0.5 rounded-xl px-3 py-2 text-left transition-colors",
                  isActive
                    ? "bg-white text-ink shadow-[0_1px_2px_rgba(6,11,24,0.06)]"
                    : "text-muted hover:bg-white/60 hover:text-ink",
                )}
              >
                <span className="text-[13px] font-medium">{tab.label}</span>
                <span className="hidden text-[10.5px] text-muted/70 lg:block">
                  {tab.note}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
