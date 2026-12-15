"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Field } from "@/components/admin/field";
import { ImageField } from "@/components/admin/image-field";
import type { Programme, ProgrammeCategory } from "@/content";
import type { EditorProps } from "@/components/admin/types";

const CATEGORIES: Array<{ id: ProgrammeCategory; label: string }> = [
  { id: "circles", label: "Circles" },
  { id: "service", label: "Service" },
  { id: "community", label: "Community" },
  { id: "ramadan", label: "Ramadan" },
];

export function ProgrammesTab({ draft, update }: EditorProps) {
  const items = draft.programmes.items;
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? "");
  const selected = items.find((item) => item.id === selectedId) ?? items[0];

  function patchProgramme(patch: Partial<Programme>) {
    if (!selected) return;
    update((d) => ({
      ...d,
      programmes: {
        ...d.programmes,
        items: d.programmes.items.map((item) =>
          item.id === selected.id ? { ...item, ...patch } : item,
        ),
      },
    }));
  }

  if (!selected) {
    return (
      <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">
        There are no programmes yet.
      </p>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="font-mono text-[9px] tracking-[0.18em] text-muted uppercase">
          {items.length} programmes
        </p>
        <ul className="mt-3 grid gap-1">
          {items.map((item) => {
            const isActive = item.id === selected.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={cn(
                    "w-full rounded-xl border px-3 py-2 text-left text-[12.5px] leading-snug transition-colors",
                    isActive
                      ? "border-blue/25 bg-white text-ink shadow-[0_1px_2px_rgba(6,11,24,0.05)]"
                      : "border-transparent text-muted hover:bg-white/60 hover:text-ink",
                  )}
                >
                  {item.title}
                  <span className="mt-0.5 block font-mono text-[8.5px] tracking-[0.14em] uppercase opacity-60">
                    {item.category}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <div className="grid gap-4">
        <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-ink">Programme details</h2>
            <label className="flex items-center gap-2 text-[11px] text-muted">
              <input
                type="checkbox"
                checked={Boolean(selected.featured)}
                onChange={(event) =>
                  patchProgramme({ featured: event.target.checked })
                }
                className="h-3.5 w-3.5 accent-blue"
              />
              Featured
            </label>
          </div>

          <div className="mt-5 grid gap-4">
            <Field
              label="Title"
              value={selected.title}
              onChange={(value) => patchProgramme({ title: value })}
            />

            <div>
              <span className="font-mono text-[9.5px] tracking-[0.16em] text-muted uppercase">
                Category
              </span>
              <select
                value={selected.category}
                onChange={(event) =>
                  patchProgramme({
                    category: event.target.value as ProgrammeCategory,
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[13.5px] text-ink focus:border-blue focus:outline-none"
              >
                {CATEGORIES.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <Field
              label="Card summary"
              hint="Two lines on the card"
              textarea
              rows={2}
              value={selected.summary}
              onChange={(value) => patchProgramme({ summary: value })}
            />
            <Field
              label="Detail"
              hint="Featured panel only"
              textarea
              rows={3}
              value={selected.detail}
              onChange={(value) => patchProgramme({ detail: value })}
            />
            <Field
              label="Status line"
              hint="Never invent dates"
              value={selected.status}
              onChange={(value) => patchProgramme({ status: value })}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 className="text-sm font-medium text-ink">Image</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Drop the photograph into <code className="text-ink">/public/images/programmes/</code>{" "}
            and paste its path. Leave blank to keep the placeholder.
          </p>
          <div className="mt-4">
            <ImageField
              image={selected.image}
              seed={items.indexOf(selected) + 6}
              label={`${selected.id}.jpg`}
              onChange={(image) => patchProgramme({ image })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
