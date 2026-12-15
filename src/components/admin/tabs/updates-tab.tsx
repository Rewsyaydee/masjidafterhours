"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Field } from "@/components/admin/field";
import { ImageField } from "@/components/admin/image-field";
import type { Post } from "@/content";
import type { EditorProps } from "@/components/admin/types";

function emptyPost(): Post {
  return {
    id: `draft-${Date.now()}`,
    title: "Untitled draft",
    kind: "Essay",
    date: new Date().toISOString().slice(0, 10),
    excerpt: "",
    image: { alt: "Placeholder for the article image" },
    sample: true,
  };
}

export function UpdatesTab({ draft, update }: EditorProps) {
  const items = draft.updates.items;
  const [selectedId, setSelectedId] = useState(items[0]?.id ?? "");
  const selected = items.find((item) => item.id === selectedId) ?? items[0];

  function patchPost(patch: Partial<Post>) {
    if (!selected) return;
    update((d) => ({
      ...d,
      updates: {
        ...d.updates,
        items: d.updates.items.map((item) =>
          item.id === selected.id ? { ...item, ...patch } : item,
        ),
      },
    }));
  }

  function addPost() {
    const post = emptyPost();
    update((d) => ({
      ...d,
      updates: { ...d.updates, items: [post, ...d.updates.items] },
    }));
    setSelectedId(post.id);
  }

  function removePost() {
    if (!selected) return;
    if (!window.confirm(`Remove "${selected.title}" from the draft?`)) return;
    update((d) => {
      const remaining = d.updates.items.filter((item) => item.id !== selected.id);
      return { ...d, updates: { ...d.updates, items: remaining } };
    });
    setSelectedId("");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[9px] tracking-[0.18em] text-muted uppercase">
            {items.length} posts
          </p>
          <button
            type="button"
            onClick={addPost}
            className="rounded-lg border border-line bg-white px-2 py-1 text-[10.5px] text-ink transition-colors hover:border-blue/40 hover:text-blue"
          >
            + New
          </button>
        </div>
        <ul className="mt-3 grid gap-1">
          {items.map((item) => {
            const isActive = item.id === selected?.id;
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
                  <span className="mt-0.5 block font-mono text-[8.5px] tracking-[0.14em] text-muted uppercase opacity-70">
                    {item.date}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <div className="grid gap-4">
        {selected ? (
          <>
            <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-medium text-ink">Article draft</h2>
                <button
                  type="button"
                  onClick={removePost}
                  className="text-[11px] text-muted transition-colors hover:text-red-500"
                >
                  Remove
                </button>
              </div>

              <div className="mt-5 grid gap-4">
                <Field
                  label="Title"
                  value={selected.title}
                  onChange={(value) => patchPost({ title: value })}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Kind"
                    hint="Essay, Notes…"
                    value={selected.kind}
                    onChange={(value) => patchPost({ kind: value })}
                  />
                  <Field
                    label="Date"
                    type="date"
                    value={selected.date}
                    onChange={(value) => patchPost({ date: value })}
                  />
                </div>
                <Field
                  label="Excerpt"
                  textarea
                  rows={3}
                  value={selected.excerpt}
                  onChange={(value) => patchPost({ excerpt: value })}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
              <h2 className="text-sm font-medium text-ink">Cover image</h2>
              <div className="mt-4">
                <ImageField
                  image={selected.image}
                  seed={selected.title.length}
                  label={`${selected.id}.jpg`}
                  onChange={(image) => patchPost({ image })}
                />
              </div>
            </div>
          </>
        ) : (
          <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">
            No post selected. Add one with “+ New”.
          </p>
        )}
      </div>
    </div>
  );
}
