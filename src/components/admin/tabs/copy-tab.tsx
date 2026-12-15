"use client";

import { cn } from "@/lib/cn";
import { Field, FieldGroup } from "@/components/admin/field";
import { HeroPreview } from "@/components/admin/preview";
import type { EditorProps } from "@/components/admin/types";

type Line = { text: string; accent?: boolean };

function TitleLines({
  lines,
  onChange,
  label,
}: {
  lines: Line[];
  onChange: (next: Line[]) => void;
  label: string;
}) {
  return (
    <div>
      <p className="font-mono text-[9.5px] tracking-[0.16em] text-muted uppercase">
        {label}
      </p>
      <div className="mt-1.5 grid gap-2">
        {lines.map((line, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              type="text"
              value={line.text}
              onChange={(event) => {
                const next = [...lines];
                next[index] = { ...line, text: event.target.value };
                onChange(next);
              }}
              className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[13.5px] text-ink focus:border-blue focus:outline-none"
            />
            <button
              type="button"
              aria-pressed={Boolean(line.accent)}
              title="Render this line in italic blue"
              onClick={() => {
                const next = [...lines];
                next[index] = { ...line, accent: !line.accent };
                onChange(next);
              }}
              className={cn(
                "grid h-9 w-9 shrink-0 place-items-center rounded-lg border font-serif text-[13px] italic transition-colors",
                line.accent
                  ? "border-blue bg-blue text-white"
                  : "border-line bg-white text-muted hover:border-blue/40",
              )}
            >
              Aa
            </button>
            <button
              type="button"
              aria-label="Remove line"
              onClick={() => onChange(lines.filter((_, i) => i !== index))}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-white text-muted transition-colors hover:border-red-200 hover:text-red-500"
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => onChange([...lines, { text: "" }])}
          className="w-fit rounded-lg border border-dashed border-line px-3 py-1.5 text-[11.5px] text-muted transition-colors hover:border-blue/40 hover:text-blue"
        >
          + Add a line
        </button>
      </div>
      <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted/60">
        Each entry is one line of the headline. Toggle Aa to make a line serif
        italic blue.
      </p>
    </div>
  );
}

export function CopyTab({ draft, update }: EditorProps) {
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="grid gap-5">
        <FieldGroup
          title="Hero"
          description="The first thing a visitor reads. Keep it short and human."
        >
          <Field
            label="Eyebrow"
            value={draft.hero.eyebrow}
            onChange={(value) =>
              update((d) => ({ ...d, hero: { ...d.hero, eyebrow: value } }))
            }
          />
          <TitleLines
            label="Headline"
            lines={draft.hero.title}
            onChange={(next) =>
              update((d) => ({ ...d, hero: { ...d.hero, title: next } }))
            }
          />
          <Field
            label="Introduction"
            textarea
            rows={3}
            value={draft.hero.lead}
            onChange={(value) =>
              update((d) => ({ ...d, hero: { ...d.hero, lead: value } }))
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Primary button"
              value={draft.hero.primaryCta.label}
              onChange={(value) =>
                update((d) => ({
                  ...d,
                  hero: {
                    ...d.hero,
                    primaryCta: { ...d.hero.primaryCta, label: value },
                  },
                }))
              }
            />
            <Field
              label="Secondary button"
              value={draft.hero.secondaryCta.label}
              onChange={(value) =>
                update((d) => ({
                  ...d,
                  hero: {
                    ...d.hero,
                    secondaryCta: { ...d.hero.secondaryCta, label: value },
                  },
                }))
              }
            />
          </div>
        </FieldGroup>

        <FieldGroup
          title="About"
          description="Mission, vision and purpose appear in the panel under the story."
        >
          <Field
            label="Section title"
            value={draft.about.title}
            onChange={(value) =>
              update((d) => ({ ...d, about: { ...d.about, title: value } }))
            }
          />
          <Field
            label="Opening line"
            textarea
            rows={2}
            value={draft.about.lead}
            onChange={(value) =>
              update((d) => ({ ...d, about: { ...d.about, lead: value } }))
            }
          />
          <Field
            label="Mission"
            textarea
            rows={2}
            value={draft.about.mission}
            onChange={(value) =>
              update((d) => ({ ...d, about: { ...d.about, mission: value } }))
            }
          />
          <Field
            label="Vision"
            textarea
            rows={2}
            value={draft.about.vision}
            onChange={(value) =>
              update((d) => ({ ...d, about: { ...d.about, vision: value } }))
            }
          />
          <Field
            label="Purpose"
            textarea
            rows={2}
            value={draft.about.purpose}
            onChange={(value) =>
              update((d) => ({ ...d, about: { ...d.about, purpose: value } }))
            }
          />
        </FieldGroup>

        <FieldGroup
          title="Join & contact"
          description="Registration is on hold — the form opens in a Tally popup."
        >
          <Field
            label="Join introduction"
            textarea
            rows={3}
            value={draft.join.lead}
            onChange={(value) =>
              update((d) => ({ ...d, join: { ...d.join, lead: value } }))
            }
          />
          <Field
            label="Registration badge"
            value={draft.join.badge}
            onChange={(value) =>
              update((d) => ({ ...d, join: { ...d.join, badge: value } }))
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Contact email"
              type="email"
              value={draft.contact.email}
              onChange={(value) =>
                update((d) => ({
                  ...d,
                  contact: {
                    ...d.contact,
                    email: value,
                    links: d.contact.links.map((link) =>
                      link.label === "Email" ? { ...link, value } : link,
                    ),
                  },
                }))
              }
            />
            <Field
              label="Location"
              value={draft.contact.location}
              onChange={(value) =>
                update((d) => ({ ...d, contact: { ...d.contact, location: value } }))
              }
            />
          </div>
        </FieldGroup>
      </div>

      <div className="xl:sticky xl:top-24 xl:self-start">
        <HeroPreview draft={draft} />
        <div className="mt-3 rounded-2xl border border-dashed border-line p-4">
          <p className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
            Reminder
          </p>
          <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
            This preview is local. Saving here never changes the live site — a
            developer applies the exported content file.
          </p>
        </div>
      </div>
    </div>
  );
}
