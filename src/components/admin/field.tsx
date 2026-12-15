"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Field({
  label,
  hint,
  value,
  onChange,
  textarea = false,
  rows = 3,
  type = "text",
  placeholder,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  textarea?: boolean;
  rows?: number;
  type?: "text" | "email" | "date" | "url" | "tel";
  placeholder?: string;
}) {
  const shared =
    "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[13.5px] text-ink placeholder:text-muted/50 transition-colors focus:border-blue focus:outline-none";

  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[9.5px] tracking-[0.16em] text-muted uppercase">
          {label}
        </span>
        {hint ? (
          <span className="text-[10.5px] text-muted/60">{hint}</span>
        ) : null}
      </span>
      {textarea ? (
        <textarea
          value={value}
          rows={rows}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={cn(shared, "mt-1.5 resize-y leading-relaxed")}
        />
      ) : (
        <input
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={cn(shared, "mt-1.5")}
        />
      )}
    </label>
  );
}

export function FieldGroup({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <header className="flex flex-col gap-1">
        <h2 className="text-sm font-medium text-ink">{title}</h2>
        {description ? (
          <p className="text-xs leading-relaxed text-muted">{description}</p>
        ) : null}
      </header>
      <div className="mt-5 grid gap-4">{children}</div>
    </section>
  );
}
