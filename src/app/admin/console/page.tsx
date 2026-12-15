"use client";

import { useState } from "react";
import { useContentDraft } from "@/lib/admin/content-store";
import { TABS, TabNav, type TabId } from "@/components/admin/tab-nav";
import { CopyTab } from "@/components/admin/tabs/copy-tab";
import { ProgrammesTab } from "@/components/admin/tabs/programmes-tab";
import { UpdatesTab } from "@/components/admin/tabs/updates-tab";
import { MediaTab } from "@/components/admin/tabs/media-tab";
import { ExportTab } from "@/components/admin/tabs/export-tab";

export default function ConsolePage() {
  const { draft, update, reset, dirty, ready } = useContentDraft();
  const [tab, setTab] = useState<TabId>("copy");
  const activeTab = TABS.find((item) => item.id === tab);

  function handleReset() {
    const confirmed = window.confirm(
      "Discard this browser's draft and go back to the published content?",
    );
    if (confirmed) reset();
  }

  return (
    <main className="shell py-7 lg:py-9">
      <div className="rounded-2xl border border-[#eeddb4] bg-[#fffaf0] px-4 py-3.5 sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#f2c96d]/35 font-mono text-[10px] text-[#7a5c1c]"
            >
              !
            </span>
            <div>
              <p className="text-[12.5px] font-medium text-[#6b5220]">Draft mode</p>
              <p className="mt-0.5 max-w-[70ch] text-[11.5px] leading-relaxed text-[#8a6d33]">
                Edits are saved in this browser only — never to the live site.
                Export the content file when you are done.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:pl-4">
            <span className="chip border-[#eeddb4] bg-white/70 text-[#7a5c1c]">
              {dirty ? "Local draft" : "Published copy"}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-[#eeddb4] bg-white/70 px-2.5 py-1.5 text-[11px] text-[#7a5c1c] transition-colors hover:bg-white"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="mt-7 grid gap-7 lg:grid-cols-[196px_minmax(0,1fr)] lg:gap-9">
        <TabNav active={tab} onChange={setTab} />

        <div>
          <header className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
            <div>
              <h1 className="font-serif text-[1.6rem] leading-tight text-ink">
                {activeTab?.label ?? "Content"}
              </h1>
              <p className="mt-0.5 text-[11.5px] text-muted">{activeTab?.note}</p>
            </div>
            <p className="hidden font-mono text-[9px] tracking-[0.16em] text-muted/60 uppercase sm:block">
              {ready ? "Local storage" : "Loading…"}
            </p>
          </header>

          {!ready ? (
            <div className="grid place-items-center rounded-2xl border border-dashed border-line py-24">
              <p className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                Loading draft…
              </p>
            </div>
          ) : (
            <>
              {tab === "copy" ? <CopyTab draft={draft} update={update} /> : null}
              {tab === "programmes" ? (
                <ProgrammesTab draft={draft} update={update} />
              ) : null}
              {tab === "updates" ? <UpdatesTab draft={draft} update={update} /> : null}
              {tab === "media" ? <MediaTab draft={draft} update={update} /> : null}
              {tab === "export" ? <ExportTab draft={draft} update={update} /> : null}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
