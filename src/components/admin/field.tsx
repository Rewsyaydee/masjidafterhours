"use client";

import { useId, type ReactNode } from "react";
import type { TitleLine } from "@/content";
import { cn } from "@/lib/cn";

export const inputClass =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[14px] leading-snug text-ink placeholder:text-muted/45 transition-colors focus:border-blue focus:outline-none disabled:cursor-not-allowed disabled:bg-mist disabled:text-muted";

export function Field({
  label,
  value,
  onChange,
  hint,
  placeholder,
  textarea = false,
  rows = 3,
  type = "text",
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  placeholder?: string;
  textarea?: boolean;
  rows?: number;
  type?: "text" | "email" | "date" | "url" | "tel";
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="block">
      <label htmlFor={id} className="block text-[13px] font-medium text-ink">
        {label}
      </label>
      {hint ? <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p> : null}
      {textarea ? (
        <textarea
          id={id}
          value={value}
          rows={rows}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className={cn(inputClass, "mt-1.5 resize-y leading-relaxed")}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className={cn(inputClass, "mt-1.5")}
        />
      )}
    </div>
  );
}

export function SelectField<T extends string | number>({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string }>;
  hint?: string;
}) {
  const id = useId();
  const stringValue = String(value);
  return (
    <div className="block">
      <label htmlFor={id} className="block text-[13px] font-medium text-ink">
        {label}
      </label>
      {hint ? <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p> : null}
      <select
        id={id}
        value={stringValue}
        onChange={(event) => {
          const picked = options.find((option) => String(option.value) === event.target.value);
          if (picked) onChange(picked.value);
        }}
        className={cn(inputClass, "mt-1.5 cursor-pointer")}
      >
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Toggle({
  label,
  hint,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={cn(
        "flex items-start gap-3 rounded-xl border border-line bg-mist/50 px-3.5 py-3",
        disabled ? "opacity-60" : "cursor-pointer",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-blue"
      />
      <span>
        <span className="block text-[13px] font-medium text-ink">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs leading-relaxed text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

export function Panel({
  title,
  description,
  children,
  actions,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      {title || description ? (
        <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            {title ? <h2 className="text-[15px] font-medium text-ink">{title}</h2> : null}
            {description ? (
              <p className="mt-1 max-w-prose text-[13px] leading-relaxed text-muted">{description}</p>
            ) : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </header>
      ) : null}
      <div className={cn("grid gap-4", (title || description) && "mt-5")}>{children}</div>
    </section>
  );
}

function RowButtons({
  index,
  total,
  onMove,
  onRemove,
  removeDisabled,
  noun,
}: {
  index: number;
  total: number;
  onMove: (direction: "up" | "down") => void;
  onRemove: () => void;
  removeDisabled: boolean;
  noun: string;
}) {
  const smallButton =
    "grid h-8 w-8 place-items-center rounded-lg border border-line bg-white text-[13px] text-muted transition-colors hover:border-blue/40 hover:text-blue disabled:cursor-not-allowed disabled:opacity-35";
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        aria-label={`Move ${noun} up`}
        title="Move up"
        disabled={index === 0}
        onClick={() => onMove("up")}
        className={smallButton}
      >
        ↑
      </button>
      <button
        type="button"
        aria-label={`Move ${noun} down`}
        title="Move down"
        disabled={index === total - 1}
        onClick={() => onMove("down")}
        className={smallButton}
      >
        ↓
      </button>
      <button
        type="button"
        aria-label={`Remove ${noun}`}
        title="Remove"
        disabled={removeDisabled}
        onClick={onRemove}
        className={cn(smallButton, "hover:border-red-200 hover:text-red-500")}
      >
        ✕
      </button>
    </div>
  );
}

export function StringListEditor({
  label,
  hint,
  items,
  onChange,
  addLabel = "Add another",
  placeholder,
  textarea = false,
  rows = 3,
  minItems = 0,
}: {
  label: string;
  hint?: string;
  items: string[];
  onChange: (items: string[]) => void;
  addLabel?: string;
  placeholder?: string;
  textarea?: boolean;
  rows?: number;
  minItems?: number;
}) {
  function move(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div>
      <p className="text-[13px] font-medium text-ink">{label}</p>
      {hint ? <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p> : null}
      <div className="mt-2 grid gap-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-start gap-2">
            {textarea ? (
              <textarea
                value={item}
                rows={rows}
                placeholder={placeholder}
                aria-label={`${label} ${index + 1}`}
                onChange={(event) => {
                  const next = [...items];
                  next[index] = event.target.value;
                  onChange(next);
                }}
                className={cn(inputClass, "resize-y leading-relaxed")}
              />
            ) : (
              <input
                type="text"
                value={item}
                placeholder={placeholder}
                aria-label={`${label} ${index + 1}`}
                onChange={(event) => {
                  const next = [...items];
                  next[index] = event.target.value;
                  onChange(next);
                }}
                className={inputClass}
              />
            )}
            <RowButtons
              index={index}
              total={items.length}
              noun={`item ${index + 1}`}
              onMove={(direction) => move(index, direction)}
              onRemove={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
              removeDisabled={items.length <= minItems}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...items, ""])}
          className="w-fit rounded-lg border border-dashed border-line px-3 py-1.5 text-[12px] text-muted transition-colors hover:border-blue/40 hover:text-blue"
        >
          + {addLabel}
        </button>
      </div>
    </div>
  );
}

export function TitleLinesEditor({
  label = "Headline",
  hint,
  lines,
  onChange,
  allowAccent = true,
}: {
  label?: string;
  hint?: string;
  lines: TitleLine[];
  onChange: (lines: TitleLine[]) => void;
  /** Set to false when the destination design has no italic accent style. */
  allowAccent?: boolean;
}) {
  const helper =
    hint ??
    (allowAccent
      ? "Each line is one line of the headline. Use the Aa button to make a line italic."
      : "Each line is one line of the headline.");
  function move(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= lines.length) return;
    const next = [...lines];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div>
      <p className="text-[13px] font-medium text-ink">{label}</p>
      {helper ? <p className="mt-0.5 text-xs leading-relaxed text-muted">{helper}</p> : null}
      <div className="mt-2 grid gap-2">
        {lines.map((line, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={line.text}
              aria-label={`${label} line ${index + 1}`}
              placeholder="Write a line"
              onChange={(event) => {
                const next = [...lines];
                next[index] = { ...line, text: event.target.value };
                onChange(next);
              }}
              className={inputClass}
            />
            {allowAccent ? (
              <button
                type="button"
                aria-pressed={Boolean(line.accent)}
                aria-label={`Italic accent for line ${index + 1}`}
                title="Italic accent"
                onClick={() => {
                  const next = [...lines];
                  next[index] = { ...line, accent: !line.accent };
                  onChange(next);
                }}
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-lg border font-serif text-[14px] italic transition-colors",
                  line.accent
                    ? "border-blue bg-blue text-white"
                    : "border-line bg-white text-muted hover:border-blue/40",
                )}
              >
                Aa
              </button>
            ) : null}
            <RowButtons
              index={index}
              total={lines.length}
              noun={`line ${index + 1}`}
              onMove={(direction) => move(index, direction)}
              onRemove={() => onChange(lines.filter((_, lineIndex) => lineIndex !== index))}
              removeDisabled={lines.length <= 1}
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...lines, { text: "" }])}
          className="w-fit rounded-lg border border-dashed border-line px-3 py-1.5 text-[12px] text-muted transition-colors hover:border-blue/40 hover:text-blue"
        >
          + Add a line
        </button>
      </div>
    </div>
  );
}

export function Repeater<T>({
  items,
  onChange,
  create,
  title,
  description,
  itemTitle,
  addLabel = "Add another",
  renderItem,
  getKey,
  confirmRemove,
  minItems = 0,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => T;
  title?: string;
  description?: string;
  itemTitle: (item: T, index: number) => string;
  addLabel?: string;
  renderItem: (item: T, onChange: (next: T) => void, index: number) => ReactNode;
  getKey?: (item: T, index: number) => string;
  confirmRemove?: (item: T, index: number) => string;
  minItems?: number;
}) {
  function move(index: number, direction: "up" | "down") {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  function remove(index: number) {
    if (items.length <= minItems) return;
    if (confirmRemove && !window.confirm(confirmRemove(items[index], index))) return;
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  }

  return (
    <div>
      {title ? <p className="text-[13px] font-medium text-ink">{title}</p> : null}
      {description ? (
        <p className={cn("text-xs leading-relaxed text-muted", title ? "mt-0.5" : "")}>
          {description}
        </p>
      ) : null}
      <div className={cn("grid gap-3", (title || description) && "mt-3")}>
        {items.map((item, index) => (
          <div
            key={getKey ? getKey(item, index) : index}
            className="rounded-xl border border-line bg-mist/40 p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[11px] font-medium tracking-[0.14em] text-muted uppercase">
                {itemTitle(item, index)}
              </p>
              <RowButtons
                index={index}
                total={items.length}
                noun={`${itemTitle(item, index)} (item ${index + 1})`}
                onMove={(direction) => move(index, direction)}
                onRemove={() => remove(index)}
                removeDisabled={items.length <= minItems}
              />
            </div>
            <div className="grid gap-3">
              {renderItem(
                item,
                (next) =>
                  onChange(items.map((current, itemIndex) => (itemIndex === index ? next : current))),
                index,
              )}
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...items, create()])}
          className="w-fit rounded-lg border border-dashed border-line px-3 py-1.5 text-[12px] text-muted transition-colors hover:border-blue/40 hover:text-blue"
        >
          + {addLabel}
        </button>
      </div>
    </div>
  );
}
