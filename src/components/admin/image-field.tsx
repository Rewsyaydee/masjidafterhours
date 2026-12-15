"use client";

import type { ImageRef } from "@/content";
import { Media } from "@/components/media/media";

/**
 * One image slot: preview, replacement URL, alt text.
 * Leaving the URL empty is a valid state — the site renders a designed
 * placeholder, which is what the client is seeing today.
 */
export function ImageField({
  image,
  seed,
  label,
  onChange,
}: {
  image: ImageRef;
  seed: number;
  label: string;
  onChange: (next: ImageRef) => void;
}) {
  return (
    <div className="rounded-xl border border-line bg-mist/50 p-3">
      <div className="flex gap-3">
        <Media
          image={image}
          seed={seed}
          label={label}
          sizes="88px"
          showLabel={false}
          className="h-[84px] w-[84px] shrink-0 rounded-lg"
        />
        <div className="min-w-0 flex-1">
          <label className="block">
            <span className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
              Image URL
            </span>
            <input
              type="text"
              value={image.src ?? ""}
              onChange={(event) => onChange({ ...image, src: event.target.value })}
              placeholder="/images/programmes/after-isha.jpg"
              className="mt-1 w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-[12px] text-ink placeholder:text-muted/45 focus:border-blue focus:outline-none"
            />
          </label>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <span className="font-mono text-[8.5px] tracking-[0.14em] uppercase text-muted/70">
              {image.src ? "Photograph" : "Placeholder"}
            </span>
            {image.src ? (
              <button
                type="button"
                onClick={() => onChange({ ...image, src: "" })}
                className="text-[10.5px] text-blue hover:underline"
              >
                Use placeholder
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <label className="mt-3 block">
        <span className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
          Alt text
        </span>
        <input
          type="text"
          value={image.alt}
          onChange={(event) => onChange({ ...image, alt: event.target.value })}
          className="mt-1 w-full rounded-lg border border-line bg-white px-2.5 py-1.5 text-[12px] text-ink focus:border-blue focus:outline-none"
        />
      </label>
    </div>
  );
}
