"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { SectionType, SiteContent } from "@/content";
import { cn } from "@/lib/cn";
import {
  buildHandoffPackage,
  downloadHandoffPackage,
} from "@/lib/admin/handoff";
import { useContentDraft } from "@/lib/admin/content-store";
import {
  blockingIssues,
  validateDraftForExport,
  type DraftIssue,
} from "@/lib/admin/validate";
import { setSectionHidden } from "@/lib/content/mutations";
import {
  getSectionLabel,
  getSectionTypeLabel,
  getVisibleSections,
} from "@/lib/content/page";
import { SectionEditor } from "./section-editors";
import { SectionsPanel } from "./sections-panel";
import {
  CreditsPageEditor,
  FooterEditor,
  HeaderEditor,
  NotFoundEditor,
  SiteDetailsEditor,
} from "./site-editors";
import {
  WorkspaceProvider,
  type MediaLibraryItem,
  type WorkspaceValue,
} from "./workspace";

const SECTION_HINTS: Record<SectionType, string> = {
  hero: "The top of the page: illustrated artwork, headline and scrolling messages.",
  about: "The story, mission points and framed photo.",
  artBand: "A full-width strip of artwork with an optional caption.",
  programmes: "The programme list and its pop-up sheets.",
  join: "The blue joining panel and its photo background.",
  crew: "The people who make things happen.",
  voices: "Quotes from people who came back.",
  updates: "Dated notes and their pop-up sheets.",
  text: "A heading, paragraphs and an optional button.",
  image: "One photo with an optional caption.",
  gallery: "A grid of photos with captions.",
  quote: "One large quote with a name and detail.",
  cta: "A heading, short text and buttons.",
};

const SPECIAL_VIEWS: Record<string, { title: string; kicker: string; note: string }> = {
  sections: {
    title: "Page sections",
    kicker: "Home page",
    note: "Show, hide, reorder and add sections on your home page.",
  },
  header: {
    title: "Header",
    kicker: "Shared across the site",
    note: "Menu links, the header button and screen-reader wording for the menu.",
  },
  footer: {
    title: "Footer",
    kicker: "Shared across the site",
    note: "The blue footer block: words, headings and bottom artwork.",
  },
  site: {
    title: "Site details",
    kicker: "Shared across the site",
    note: "Site name, logo, browser details and contact information.",
  },
  credits: {
    title: "Credits page",
    kicker: "Other pages",
    note: "Everything shown on the Credits page.",
  },
  notfound: {
    title: "404 page",
    kicker: "Other pages",
    note: "The page visitors see when a web address does not exist.",
  },
};

const SECTION_VIEW_PREFIX = "section:";

function viewForSection(sectionId: string): string {
  return `${SECTION_VIEW_PREFIX}${sectionId}`;
}

function issueView(issue: DraftIssue, draft: SiteContent): string | null {
  if (!issue.sectionId) return null;
  if (SPECIAL_VIEWS[issue.sectionId]) return issue.sectionId;
  if (draft.sections.some((section) => section.id === issue.sectionId)) {
    return viewForSection(issue.sectionId);
  }
  return null;
}

export function AdminConsole({
  published,
  library,
}: {
  published: SiteContent;
  library: MediaLibraryItem[];
}) {
  const draftApi = useContentDraft(published);
  const {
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
  } = draftApi;

  const workspaceValue = useMemo<WorkspaceValue>(
    () => ({
      draft,
      update,
      uploadUrls,
      resolveImage,
      uploadImage,
      library,
    }),
    [draft, update, uploadUrls, resolveImage, uploadImage, library],
  );

  const [view, setView] = useState(() => viewForSection("hero"));
  const [issues, setIssues] = useState<DraftIssue[] | null>(null);
  const [downloaded, setDownloaded] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const activeSectionId = view.startsWith(SECTION_VIEW_PREFIX)
    ? view.slice(SECTION_VIEW_PREFIX.length)
    : null;
  const activeSection = activeSectionId
    ? draft.sections.find((section) => section.id === activeSectionId)
    : undefined;
  const effectiveView =
    activeSectionId && !activeSection ? "sections" : view;
  const visibleCount = getVisibleSections(draft.sections).length;

  function goTo(nextView: string) {
    setView(nextView);
    window.scrollTo({ top: 0 });
  }

  async function handleDownload() {
    setExporting(true);
    setDownloaded(null);
    const found = validateDraftForExport(draft);
    const blocking = blockingIssues(found);
    if (blocking.length) {
      setIssues(found);
      setExporting(false);
      goTo("sections");
      return;
    }
    try {
      const pkg = await buildHandoffPackage(draft);
      const fileName = downloadHandoffPackage(pkg);
      setDownloaded(fileName);
      setIssues(found.length ? found : null);
    } catch (error) {
      setIssues([
        {
          message:
            error instanceof Error
              ? error.message
              : "The file could not be prepared. Please try again.",
          blocking: true,
        },
      ]);
    } finally {
      setExporting(false);
    }
  }

  async function handleReset() {
    const confirmed = window.confirm(
      "Start over from the live website? This removes all your saved changes on this device. This cannot be undone.",
    );
    if (!confirmed) return;
    await reset();
    setIssues(null);
    setDownloaded(null);
    setView("sections");
    window.scrollTo({ top: 0 });
  }

  if (!ready) {
    return (
      <main className="shell grid min-h-[60vh] place-items-center py-16">
        <div className="text-center">
          <p className="label">Content console</p>
          <p className="mt-3 text-[14px] text-muted">Opening your saved changes…</p>
        </div>
      </main>
    );
  }

  const statusText =
    saveState === "error"
      ? "Could not save on this device — check browser storage"
      : saveState === "saving"
        ? "Saving…"
        : dirty
          ? "Saved on this device — not live yet"
          : "No changes yet — matches the live website";
  const statusDot =
    saveState === "error"
      ? "bg-red-500"
      : saveState === "saving"
        ? "bg-amber-400"
        : dirty
          ? "bg-blue"
          : "bg-emerald-500";

  const hasBlocking = Boolean(issues?.some((issue) => issue.blocking));
  const special = SPECIAL_VIEWS[effectiveView];
  const viewTitle = activeSection ? getSectionLabel(activeSection) : special?.title ?? "Content";
  const viewKicker = activeSection
    ? getSectionTypeLabel(activeSection)
    : special?.kicker ?? "";
  const viewNote = activeSection
    ? SECTION_HINTS[activeSection.type]
    : special?.note ?? "";

  const isActive = (target: string) => effectiveView === target;

  return (
    <WorkspaceProvider value={workspaceValue}>
      {/* Action bar */}
      <div className="sticky top-16 z-30 border-b border-line bg-paper/95 backdrop-blur-xl">
        <div className="edge flex flex-col gap-3 py-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-2.5" aria-live="polite">
            <span
              aria-hidden="true"
              className={cn(
                "h-2 w-2 shrink-0 rounded-full",
                statusDot,
                saveState === "saving" && "animate-pulse",
              )}
            />
            <p className="text-[12.5px] leading-snug text-muted">
              {statusText}
              {storageError && saveState === "error" ? (
                <span className="block text-[11.5px] text-red-600">{storageError}</span>
              ) : null}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/preview"
              className="btn btn-ghost btn-sm"
              title="Shows your saved draft in this tab. Use “Back to editor” to return."
            >
              Preview website
            </Link>
            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={exporting}
              className="btn btn-primary btn-sm disabled:cursor-wait disabled:opacity-70"
            >
              {exporting ? "Preparing file…" : "Download changes for developer"}
            </button>
            <button
              type="button"
              onClick={() => void handleReset()}
              className="rounded-lg px-2.5 py-2 text-[12px] text-muted transition-colors hover:text-red-500"
            >
              Start over from live site
            </button>
          </div>
        </div>
      </div>

      <main className="shell py-6 lg:py-8">
        {/* Download / validation feedback */}
        {downloaded ? (
          <div
            role="status"
            className="mb-5 flex flex-col gap-2 rounded-2xl border border-blue/20 bg-ice px-4 py-3.5 text-[13px] leading-relaxed text-blue sm:flex-row sm:items-center sm:justify-between"
          >
            <p>
              <span className="font-medium">Downloaded {downloaded}.</span> Send this file to your
              developer to make these changes live on the website.
            </p>
            <button
              type="button"
              onClick={() => setDownloaded(null)}
              className="shrink-0 text-[12px] underline underline-offset-2"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {issues && issues.length ? (
          <div
            role={hasBlocking ? "alert" : "status"}
            className={cn(
              "mb-5 rounded-2xl border px-4 py-4 text-[13px] leading-relaxed",
              hasBlocking
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-amber-200 bg-amber-50 text-amber-900",
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="font-medium">
                {hasBlocking
                  ? "Please fix these before downloading the changes:"
                  : "A few things worth checking (optional):"}
              </p>
              <button
                type="button"
                onClick={() => setIssues(null)}
                className="shrink-0 text-[12px] underline underline-offset-2"
              >
                Dismiss
              </button>
            </div>
            <ul className="mt-2 grid gap-1.5">
              {issues.map((issue, index) => {
                const target = issueView(issue, draft);
                return (
                  <li key={`${issue.message}-${index}`} className="flex flex-wrap items-start gap-2">
                    <span>
                      {issue.blocking ? "•" : "–"} {issue.message}
                    </span>
                    {target ? (
                      <button
                        type="button"
                        onClick={() => goTo(target)}
                        className="underline underline-offset-2"
                      >
                        Go there
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
          {/* Sidebar */}
          <aside className="hidden min-w-0 lg:block">
            <nav aria-label="Content sections" className="sticky top-36 grid min-w-0 gap-6">
              <div>
                <p className="px-3 font-mono text-[9.5px] tracking-[0.18em] text-muted/70 uppercase">
                  Page
                </p>
                <div className="mt-2 grid gap-0.5">
                  <button
                    type="button"
                    onClick={() => goTo("sections")}
                    aria-current={isActive("sections") ? "page" : undefined}
                    className={cn(
                      "flex w-full min-w-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] transition-colors",
                      isActive("sections")
                        ? "bg-white font-medium text-blue shadow-[0_1px_2px_rgba(6,11,24,0.05)]"
                        : "text-muted hover:bg-white/60 hover:text-ink",
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate">Page sections</span>
                    <span className="shrink-0 font-mono text-[10px] text-muted/70">
                      {visibleCount}/{draft.sections.length}
                    </span>
                  </button>
                  {draft.sections.map((section) => (
                    <button
                      key={section.id}
                      type="button"
                      onClick={() => goTo(viewForSection(section.id))}
                      aria-current={isActive(viewForSection(section.id)) ? "page" : undefined}
                      className={cn(
                        "flex w-full min-w-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] transition-colors",
                        isActive(viewForSection(section.id))
                          ? "bg-white font-medium text-blue shadow-[0_1px_2px_rgba(6,11,24,0.05)]"
                          : "text-muted hover:bg-white/60 hover:text-ink",
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">{getSectionLabel(section)}</span>
                      {section.hidden ? (
                        <span className="shrink-0 text-[9.5px] tracking-[0.08em] text-amber-700 uppercase">
                          Hidden
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="px-3 font-mono text-[9.5px] tracking-[0.18em] text-muted/70 uppercase">
                  Site
                </p>
                <div className="mt-2 grid gap-0.5">
                  {(
                    [
                      ["header", "Header"],
                      ["footer", "Footer"],
                      ["site", "Site details"],
                      ["credits", "Credits page"],
                      ["notfound", "404 page"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => goTo(key)}
                      aria-current={isActive(key) ? "page" : undefined}
                      className={cn(
                        "w-full min-w-0 truncate rounded-lg px-3 py-2 text-left text-[13px] transition-colors",
                        isActive(key)
                          ? "bg-white font-medium text-blue shadow-[0_1px_2px_rgba(6,11,24,0.05)]"
                          : "text-muted hover:bg-white/60 hover:text-ink",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </nav>
          </aside>

          {/* Main column */}
          <div className="min-w-0">
            <div className="mb-5 lg:hidden">
              <label className="block">
                <span className="font-mono text-[9.5px] tracking-[0.18em] text-muted/70 uppercase">
                  Go to
                </span>
                <select
                  value={effectiveView}
                  onChange={(event) => goTo(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink focus:border-blue focus:outline-none"
                >
                  <optgroup label="Page">
                    <option value="sections">Page sections</option>
                    {draft.sections.map((section) => (
                      <option key={section.id} value={viewForSection(section.id)}>
                        {getSectionLabel(section)}
                        {section.hidden ? " (hidden)" : ""}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Site">
                    <option value="header">Header</option>
                    <option value="footer">Footer</option>
                    <option value="site">Site details</option>
                    <option value="credits">Credits page</option>
                    <option value="notfound">404 page</option>
                  </optgroup>
                </select>
              </label>
            </div>

            <header className="mb-5 border-b border-line pb-4">
              <p className="label">{viewKicker}</p>
              <h1 className="mt-1 font-serif text-[1.8rem] leading-tight text-ink">{viewTitle}</h1>
              <p className="mt-1 max-w-prose text-[13px] leading-relaxed text-muted">{viewNote}</p>
              {activeSection?.hidden ? (
                <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12.5px] text-amber-900">
                  <span>This section is hidden from the website right now.</span>
                  <button
                    type="button"
                    onClick={() =>
                      update((current) => setSectionHidden(current, activeSection.id, false))
                    }
                    className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[12px] font-medium text-amber-900 transition-colors hover:border-amber-400"
                  >
                    Show on website
                  </button>
                </div>
              ) : null}
            </header>

            {effectiveView === "sections" ? (
              <SectionsPanel onEdit={(sectionId) => goTo(viewForSection(sectionId))} />
            ) : null}

            {activeSection && effectiveView === viewForSection(activeSection.id) ? (
              <SectionEditor section={activeSection} />
            ) : null}

            {effectiveView === "header" ? <HeaderEditor /> : null}
            {effectiveView === "footer" ? <FooterEditor /> : null}
            {effectiveView === "site" ? <SiteDetailsEditor /> : null}
            {effectiveView === "credits" ? <CreditsPageEditor /> : null}
            {effectiveView === "notfound" ? <NotFoundEditor /> : null}

            <p className="mt-8 text-[11.5px] leading-relaxed text-muted/70">
              Your edits save automatically on this device. Nothing goes live until your developer
              applies the file you download.
            </p>
          </div>
        </div>
      </main>
    </WorkspaceProvider>
  );
}
