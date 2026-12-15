"use client";

import type { ImageRef } from "@/content";
import { ImageField } from "@/components/admin/image-field";
import type { EditorProps } from "@/components/admin/types";

type Slot = {
  key: string;
  title: string;
  hint: string;
  image: ImageRef;
  seed: number;
  file: string;
  onChange: (next: ImageRef) => void;
};

export function MediaTab({ draft, update }: EditorProps) {
  const slots: Slot[] = [
    {
      key: "hero",
      title: "Hero portrait",
      hint: "Tall arch frame on the right of the hero",
      image: draft.hero.image,
      seed: 1,
      file: "crew-after-hours.jpg",
      onChange: (image) =>
        update((d) => ({ ...d, hero: { ...d.hero, image } })),
    },
    {
      key: "about",
      title: "About photograph",
      hint: "Sticky arch frame in the About section",
      image: draft.about.image,
      seed: 2,
      file: "about-the-crew.jpg",
      onChange: (image) =>
        update((d) => ({ ...d, about: { ...d.about, image } })),
    },
    ...draft.programmes.items.map((programme, index) => ({
      key: `programme-${programme.id}`,
      title: programme.title,
      hint: "Programme card image",
      image: programme.image,
      seed: index + 6,
      file: `${programme.id}.jpg`,
      onChange: (image: ImageRef) =>
        update((d) => ({
          ...d,
          programmes: {
            ...d.programmes,
            items: d.programmes.items.map((item) =>
              item.id === programme.id ? { ...item, image } : item,
            ),
          },
        })),
    })),
    ...draft.updates.items.map((post) => ({
      key: `post-${post.id}`,
      title: post.title,
      hint: "Article cover image",
      image: post.image,
      seed: post.title.length,
      file: `${post.id}.jpg`,
      onChange: (image: ImageRef) =>
        update((d) => ({
          ...d,
          updates: {
            ...d.updates,
            items: d.updates.items.map((item) =>
              item.id === post.id ? { ...item, image } : item,
            ),
          },
        })),
    })),
  ];

  const usingPhotos = slots.filter((slot) => slot.image.src).length;

  return (
    <div className="grid gap-5">
      <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-sm font-medium text-ink">Image slots</h2>
            <p className="mt-1 max-w-prose text-xs leading-relaxed text-muted">
              Every photograph on the public site is one of these slots. Until a
              real file is supplied, the site renders a designed placeholder so
              the layout stays honest and finished.
            </p>
          </div>
          <span className="chip chip-ice shrink-0">
            {usingPhotos} of {slots.length} using photos
          </span>
        </div>

        <div className="mt-5 grid gap-3 rounded-xl border border-dashed border-line bg-mist/50 p-4 text-[11.5px] leading-relaxed text-muted">
          <p>
            <strong className="font-medium text-ink">To add a photo:</strong> save
            it at <code className="text-ink">/public/images/programmes/file.jpg</code>,
            then paste <code className="text-ink">/images/programmes/file.jpg</code>{" "}
            into the slot below.
          </p>
          <p>
            Use photographs at least 1600px wide and under 400KB. Next.js serves
            them as AVIF/WebP automatically.
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {slots.map((slot) => (
          <div key={slot.key} className="rounded-2xl border border-line bg-white p-4">
            <p className="text-[12.5px] font-medium text-ink">{slot.title}</p>
            <p className="mt-0.5 mb-3 text-[10.5px] text-muted">{slot.hint}</p>
            <ImageField
              image={slot.image}
              seed={slot.seed}
              label={slot.file}
              onChange={slot.onChange}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
