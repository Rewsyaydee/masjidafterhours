"use client";

import { useState } from "react";
import type { PrebuiltSectionType } from "@/content";
import { Modal } from "@/components/site/modal";
import {
  addSection,
  duplicateSection,
  removeSection,
  reorderSection,
  setSectionHidden,
} from "@/lib/content/mutations";
import {
  canDeleteSection,
  canDuplicateSection,
  getSectionLabel,
  getSectionTypeLabel,
  getVisibleSections,
  PREBUILT_SECTION_META,
  PREBUILT_SECTION_TYPES,
} from "@/lib/content/page";
import { cn } from "@/lib/cn";
import { useWorkspace } from "./workspace";

export function SectionsPanel({ onEdit }: { onEdit: (sectionId: string) => void }) {
  const { draft, update } = useWorkspace();
  const [addOpen, setAddOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const sections = draft.sections;
  const visibleCount = getVisibleSections(sections).length;
  const heroIndex = sections.findIndex((section) => section.type === "hero");
  const movableFloor = heroIndex === 0 ? 1 : 0;

  function toggleVisible(sectionId: string, visible: boolean) {
    setNotice(null);
    const section = sections.find((item) => item.id === sectionId);
    if (!section) return;
    if (!visible && !section.hidden && visibleCount <= 1) {
      setNotice("Keep at least one section visible on the website.");
      return;
    }
    update((current) => setSectionHidden(current, sectionId, !visible));
  }

  function move(sectionId: string, direction: "up" | "down") {
    setNotice(null);
    update((current) => reorderSection(current, sectionId, direction));
  }

  function duplicate(sectionId: string) {
    setNotice(null);
    const result = duplicateSection(draft, sectionId);
    if (!result) return;
    update(() => result.content);
    setNotice("Added a copy just below the original. You can now edit the copy.");
  }

  function remove(sectionId: string) {
    setNotice(null);
    const section = sections.find((item) => item.id === sectionId);
    if (!section) return;
    if (!canDeleteSection(section)) return;
    if (!section.hidden && visibleCount <= 1) {
      setNotice("Keep at least one section visible on the website, so this one cannot be removed.");
      return;
    }
    if (!window.confirm(`Remove “${getSectionLabel(section)}”? This cannot be undone.`)) return;
    update((current) => removeSection(current, sectionId));
  }

  function add(type: PrebuiltSectionType) {
    setNotice(null);
    const result = addSection(draft, type);
    update(() => result.content);
    setAddOpen(false);
    onEdit(result.sectionId);
  }

  return (
    <div className="grid gap-5">
      <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-[15px] font-medium text-ink">All sections</h2>
            <p className="mt-1 max-w-prose text-[13px] leading-relaxed text-muted">
              These are the blocks on your home page, in the order visitors see them. Hide a
              section to take it off the website without losing its words, or add a new section
              from the list.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="btn btn-primary btn-sm shrink-0"
          >
            + Add a section
          </button>
        </div>

        <div className="mt-4 grid gap-2 rounded-xl border border-line bg-mist/50 px-4 py-3 text-[12px] leading-relaxed text-muted">
          <p>
            <span className="font-medium text-ink">Main sections</span> (Hero, About us,
            Programmes, Join us, The crew, Voices, Updates) can be hidden and reordered, but not
            deleted.
          </p>
          <p>
            <span className="font-medium text-ink">Art bands and sections you add</span> can also
            be duplicated or removed. The Hero always stays first.
          </p>
        </div>

        {notice ? (
          <p
            role="status"
            className="mt-4 rounded-xl border border-blue/20 bg-ice px-4 py-3 text-[13px] leading-relaxed text-blue"
          >
            {notice}
          </p>
        ) : null}

        <ul className="mt-5 grid gap-3">
          {sections.map((section, index) => {
            const isHero = section.type === "hero";
            const canMoveUp = !isHero && index > movableFloor;
            const canMoveDown = !isHero && index < sections.length - 1;
            const canDuplicate = canDuplicateSection(section);
            const canDelete = canDeleteSection(section);
            return (
              <li
                key={section.id}
                className={cn(
                  "rounded-xl border border-line p-4 transition-colors",
                  section.hidden ? "bg-mist/60" : "bg-white",
                )}
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] tracking-[0.14em] text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="truncate text-[14px] font-medium text-ink">
                        {getSectionLabel(section)}
                      </p>
                      <span className="rounded-full border border-line px-2 py-0.5 text-[10px] tracking-[0.08em] text-muted uppercase">
                        {getSectionTypeLabel(section)}
                      </span>
                      {section.hidden ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium tracking-[0.06em] text-amber-800 uppercase">
                          Hidden
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 font-mono text-[10.5px] text-muted/70">#{section.anchor}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(section.id)}
                      className="rounded-lg border border-line bg-white px-3 py-1.5 text-[12px] font-medium text-blue transition-colors hover:border-blue/40"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-pressed={!section.hidden}
                      onClick={() => toggleVisible(section.id, Boolean(section.hidden))}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-[12px] transition-colors",
                        section.hidden
                          ? "border-blue bg-blue text-white"
                          : "border-line bg-white text-ink hover:border-blue/40",
                      )}
                    >
                      {section.hidden ? "Show on website" : "Hide from website"}
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${getSectionLabel(section)} up`}
                      title="Move up"
                      disabled={!canMoveUp}
                      onClick={() => move(section.id, "up")}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-white text-[13px] text-muted transition-colors hover:border-blue/40 hover:text-blue disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${getSectionLabel(section)} down`}
                      title="Move down"
                      disabled={!canMoveDown}
                      onClick={() => move(section.id, "down")}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-white text-[13px] text-muted transition-colors hover:border-blue/40 hover:text-blue disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      ↓
                    </button>
                    {canDuplicate ? (
                      <button
                        type="button"
                        onClick={() => duplicate(section.id)}
                        className="rounded-lg border border-line bg-white px-3 py-1.5 text-[12px] text-ink transition-colors hover:border-blue/40 hover:text-blue"
                      >
                        Duplicate
                      </button>
                    ) : null}
                    {canDelete ? (
                      <button
                        type="button"
                        onClick={() => remove(section.id)}
                        className="rounded-lg px-2.5 py-1.5 text-[12px] text-muted transition-colors hover:text-red-500"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {addOpen ? (
        <Modal onClose={() => setAddOpen(false)} labelledBy="add-section-title">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label">Page sections</p>
              <h2 id="add-section-title" className="statement mt-2 text-[clamp(1.6rem,3vw,2.1rem)]">
                Add a section
              </h2>
              <p className="mt-2 max-w-prose text-[13px] leading-relaxed text-muted">
                Pick the kind of block you want. It is added to the end of the page, and you can
                move it up afterwards.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              aria-label="Close add section window"
              className="icon-btn"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {PREBUILT_SECTION_TYPES.map((type) => {
              const meta = PREBUILT_SECTION_META[type];
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => add(type)}
                  className="group flex items-start gap-3 rounded-xl border border-line bg-white p-4 text-left transition-all hover:border-blue/50 hover:shadow-sm"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-ice font-serif text-[20px] text-blue">
                    {meta.icon}
                  </span>
                  <span>
                    <span className="block text-[14px] font-medium text-ink group-hover:text-blue">
                      {meta.name}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">
                      {meta.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
