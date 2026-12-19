"use client";

import { useId, useRef, useState, type DragEvent, type PointerEvent as ReactPointerEvent } from "react";
import type { FocalPoint, ImageRef } from "@/content";
import { AppImage } from "@/components/media/app-image";
import { PlaceholderArt } from "@/components/media/placeholder-art";
import { Modal } from "@/components/site/modal";
import { cn } from "@/lib/cn";
import { clampPercent, FOCAL_PRESETS, focalToPosition } from "@/lib/content/media";
import { Toggle } from "./field";
import { useWorkspace, type MediaLibraryItem } from "./workspace";

const CENTER: FocalPoint = { x: 50, y: 50 };

function smallButtonClass(active = false) {
  return cn(
    "rounded-lg border px-3 py-1.5 text-[12px] transition-colors",
    active
      ? "border-blue bg-blue text-white"
      : "border-line bg-white text-ink hover:border-blue/40 hover:text-blue",
  );
}

export function ImageField({
  image,
  onChange,
  label,
  hint,
  showCrop = true,
  allowDecorative = true,
  allowRemove = true,
  seed = 1,
  fit = "cover",
  previewAspect = "aspect-[16/9]",
}: {
  image: ImageRef;
  onChange: (next: ImageRef) => void;
  /** Plain name for the image slot, used in the picker heading. */
  label: string;
  hint?: string;
  showCrop?: boolean;
  allowDecorative?: boolean;
  allowRemove?: boolean;
  seed?: number;
  fit?: "cover" | "contain";
  previewAspect?: string;
}) {
  const workspace = useWorkspace();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const resolved = workspace.resolveImage(image);
  const hasImage = Boolean(resolved || image.src);
  const decorative = allowDecorative && Boolean(image.decorative);
  const focal = image.focal ?? CENTER;
  const descriptionId = useId();

  function removeImage() {
    onChange({ ...image, src: "", uploadId: undefined });
    setCropOpen(false);
  }

  function acceptPicked(picked: { src: string; uploadId?: string }) {
    onChange({
      ...image,
      src: picked.src,
      uploadId: picked.uploadId,
      alt: "",
      focal: { ...CENTER },
      decorative: allowDecorative ? Boolean(image.decorative) : false,
    });
  }

  return (
    <div className="grid gap-3">
      {label ? (
        <div>
          <p className="text-[13px] font-medium text-ink">{label}</p>
          {hint ? <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p> : null}
        </div>
      ) : null}

      <div
        className={cn(
          "relative w-full overflow-hidden rounded-xl border border-line bg-mist",
          previewAspect,
        )}
      >
        {hasImage ? (
          <AppImage
            src={resolved || image.src}
            alt=""
            decorative
            fill
            sizes="(max-width: 768px) 100vw, 520px"
            className={cn(fit === "contain" ? "object-contain p-4" : "object-cover")}
            style={fit === "contain" ? undefined : { objectPosition: focalToPosition(focal) }}
          />
        ) : (
          <>
            <div className="absolute inset-0">
              <PlaceholderArt seed={seed} />
            </div>
            <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-muted shadow-sm">
              No image chosen yet
            </span>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          className="btn btn-primary btn-sm"
        >
          {hasImage ? "Change image" : "Choose image"}
        </button>
        {hasImage && showCrop ? (
          <button
            type="button"
            aria-expanded={cropOpen}
            onClick={() => setCropOpen((value) => !value)}
            className={smallButtonClass(cropOpen)}
          >
            {cropOpen ? "Done adjusting crop" : "Adjust crop"}
          </button>
        ) : null}
        {hasImage && allowRemove ? (
          <button
            type="button"
            onClick={removeImage}
            className="rounded-lg px-2.5 py-1.5 text-[12px] text-muted transition-colors hover:text-red-500"
          >
            Remove image
          </button>
        ) : null}
      </div>

      {hasImage && showCrop && cropOpen ? (
        <CropPad image={image} focal={focal} resolvedSrc={resolved || image.src} onChange={onChange} />
      ) : null}

      <div>
        <label htmlFor={descriptionId} className="block text-[13px] font-medium text-ink">
          Describe this image for someone who cannot see it
        </label>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">
          A short sentence about what is shown. This is read aloud by screen readers.
        </p>
        <input
          id={descriptionId}
          type="text"
          value={image.alt}
          disabled={decorative}
          placeholder={decorative ? "Not needed for a decorative image" : "e.g. A sunlit mosque courtyard"}
          onChange={(event) => onChange({ ...image, alt: event.target.value })}
          className="mt-1.5 w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[14px] text-ink placeholder:text-muted/45 transition-colors focus:border-blue focus:outline-none disabled:bg-mist disabled:text-muted"
        />
      </div>

      {allowDecorative ? (
        <Toggle
          label="This image is only decorative"
          hint="Tick this if the picture is just decoration and has no important information."
          checked={Boolean(image.decorative)}
          onChange={(checked) => onChange({ ...image, decorative: checked })}
        />
      ) : null}

      {pickerOpen ? (
        <ImagePickerModal
          slotLabel={label || "this image"}
          currentImage={image}
          library={workspace.library}
          onClose={() => setPickerOpen(false)}
          onPick={(picked) => {
            acceptPicked(picked);
            setPickerOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}

function CropPad({
  image,
  focal,
  resolvedSrc,
  onChange,
}: {
  image: ImageRef;
  focal: FocalPoint;
  resolvedSrc: string;
  onChange: (next: ImageRef) => void;
}) {
  const padRef = useRef<HTMLDivElement>(null);

  function setFocal(next: FocalPoint) {
    onChange({
      ...image,
      focal: { x: clampPercent(next.x), y: clampPercent(next.y) },
    });
  }

  function updateFromPointer(event: ReactPointerEvent<HTMLDivElement>) {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    setFocal({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  }

  return (
    <div className="grid gap-3 rounded-xl border border-line bg-mist/40 p-4">
      <div>
        <p className="text-[13px] font-medium text-ink">Which part should stay visible?</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">
          Click or drag the dot onto the part of the photo that matters most. The preview above
          updates straight away. Or pick a quick position:
        </p>
      </div>
      <div
        ref={padRef}
        role="group"
        aria-label="Crop position. Click or drag to move the focal point, or use the quick position buttons below."
        className="relative aspect-[16/9] w-full cursor-crosshair touch-none overflow-hidden rounded-xl border border-line bg-mist select-none"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          updateFromPointer(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) updateFromPointer(event);
        }}
      >
        <AppImage
          src={resolvedSrc}
          alt=""
          decorative
          fill
          sizes="(max-width: 768px) 100vw, 520px"
          className="pointer-events-none object-cover"
          style={{ objectPosition: focalToPosition(focal) }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute z-10 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-blue shadow-[0_2px_10px_rgba(6,11,24,0.4)] ring-2 ring-blue/30"
          style={{ left: `${clampPercent(focal.x)}%`, top: `${clampPercent(focal.y)}%` }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {FOCAL_PRESETS.map((preset) => {
          const active =
            clampPercent(focal.x) === preset.focal.x && clampPercent(focal.y) === preset.focal.y;
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={active}
              onClick={() => setFocal(preset.focal)}
              className={smallButtonClass(active)}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ImagePickerModal({
  slotLabel,
  currentImage,
  library,
  onClose,
  onPick,
}: {
  slotLabel: string;
  currentImage: ImageRef;
  library: MediaLibraryItem[];
  onClose: () => void;
  onPick: (picked: { src: string; uploadId?: string }) => void;
}) {
  const workspace = useWorkspace();
  const [tab, setTab] = useState<"upload" | "library">("upload");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const titleId = useId();
  const inputId = useId();

  async function handleFile(file: File | undefined | null) {
    if (!file || busy) return;
    setError(null);
    setBusy(true);
    try {
      const ref = await workspace.uploadImage(file);
      onPick(ref);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "That image could not be used. Please try another file.",
      );
    } finally {
      setBusy(false);
    }
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragOver(false);
    void handleFile(event.dataTransfer.files?.[0]);
  }

  const grouped = new Map<string, MediaLibraryItem[]>();
  for (const item of library) {
    const list = grouped.get(item.group) ?? [];
    list.push(item);
    grouped.set(item.group, list);
  }

  return (
    <Modal onClose={onClose} labelledBy={titleId}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="label">Image picker</p>
          <h2 id={titleId} className="statement mt-2 text-[clamp(1.5rem,3vw,2rem)]">
            Choose an image for {slotLabel}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close image picker"
          className="icon-btn"
          disabled={busy}
        >
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Image source">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "upload"}
          onClick={() => setTab("upload")}
          className={cn(
            "rounded-full border px-4 py-2 text-[13px] font-medium transition-colors",
            tab === "upload"
              ? "border-blue bg-blue text-white"
              : "border-line bg-white text-ink hover:border-blue/40",
          )}
        >
          Upload a new image
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "library"}
          onClick={() => setTab("library")}
          className={cn(
            "rounded-full border px-4 py-2 text-[13px] font-medium transition-colors",
            tab === "library"
              ? "border-blue bg-blue text-white"
              : "border-line bg-white text-ink hover:border-blue/40",
          )}
        >
          Choose from the website
        </button>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] leading-relaxed text-red-700"
        >
          {error}
        </p>
      ) : null}

      {tab === "upload" ? (
        <div className="mt-5">
          <label
            htmlFor={inputId}
            onDragOver={(event) => {
              event.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className={cn(
              "flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors",
              dragOver
                ? "border-blue bg-blue/5"
                : "border-line bg-mist/60 hover:border-blue/40 hover:bg-mist",
              busy && "pointer-events-none opacity-70",
            )}
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-blue/10 text-[22px] text-blue">
              ↑
            </span>
            <span className="mt-4 text-[15px] font-medium text-ink">
              {busy ? "Preparing your image…" : "Click to choose a photo, or drop one here"}
            </span>
            <span className="mt-2 max-w-[30rem] text-[12.5px] leading-relaxed text-muted">
              JPG, PNG or WebP, up to 20MB. We automatically resize and compress it for the web —
              no need to worry about sizes.
            </span>
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={busy}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void handleFile(file);
              }}
            />
          </label>
        </div>
      ) : (
        <div className="mt-5 grid max-h-[52svh] gap-6 overflow-y-auto pr-1">
          {library.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-[13px] text-muted">
              There are no website images available yet. Upload a new image instead.
            </p>
          ) : null}
          {Array.from(grouped.entries()).map(([group, items]) => (
            <div key={group}>
              <p className="text-[11px] font-medium tracking-[0.14em] text-muted uppercase">
                {group}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {items.map((item) => {
                  const selected =
                    !currentImage.uploadId && currentImage.src === item.src;
                  return (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => onPick({ src: item.src })}
                      aria-pressed={selected}
                      className={cn(
                        "group overflow-hidden rounded-xl border bg-white text-left transition-all",
                        selected
                          ? "border-blue ring-2 ring-blue/20"
                          : "border-line hover:border-blue/50 hover:shadow-sm",
                      )}
                    >
                      <span className="relative block aspect-[4/3] w-full overflow-hidden bg-mist">
                        <AppImage
                          src={item.src}
                          alt=""
                          decorative
                          fill
                          sizes="(max-width: 640px) 45vw, 180px"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </span>
                      <span className="block truncate px-2.5 py-2 text-[12px] text-ink">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
