"use client";

import type { Button, ButtonAction } from "@/content";
import { TALLY_URL } from "@/lib/content/defaults";
import {
  buttonTargetWarning,
  findSection,
  sectionOptions,
} from "@/lib/content/page";
import { Field, SelectField } from "./field";
import { useWorkspace } from "./workspace";

const ACTION_OPTIONS: Array<{ value: ButtonAction; label: string }> = [
  { value: "section", label: "Jumps to a section on the page" },
  { value: "tally", label: "Opens the sign-up form" },
  { value: "url", label: "Opens a web link or email" },
];

export function ButtonEditor({
  title,
  description,
  button,
  onChange,
  showNote = false,
}: {
  title?: string;
  description?: string;
  button: Button;
  onChange: (next: Button) => void;
  showNote?: boolean;
}) {
  const { draft } = useWorkspace();
  const sections = draft.sections;
  const warning = buttonTargetWarning(button, sections);
  const options = sectionOptions(sections);
  if (button.action === "section" && !findSection(sections, button.target)) {
    options.unshift({ value: button.target, label: "Missing section" });
  }

  function changeAction(action: ButtonAction) {
    if (action === button.action) return;
    if (action === "section") {
      const fallback =
        sections.find((section) => section.id !== "hero" && !section.hidden) ??
        sections[0];
      onChange({ ...button, action, target: fallback?.id ?? "hero" });
      return;
    }
    if (action === "tally") {
      onChange({
        ...button,
        action,
        target: /^https?:\/\//i.test(button.target) ? button.target : TALLY_URL,
      });
      return;
    }
    onChange({
      ...button,
      action,
      target: /^(https?:\/\/|mailto:)/i.test(button.target) ? button.target : "",
    });
  }

  return (
    <div className="grid gap-3 rounded-xl border border-line bg-mist/40 p-4">
      {title ? <p className="text-[13px] font-medium text-ink">{title}</p> : null}
      {description ? <p className="-mt-1 text-xs leading-relaxed text-muted">{description}</p> : null}

      <Field
        label="Button text"
        value={button.label}
        onChange={(value) => onChange({ ...button, label: value })}
        placeholder="e.g. Become a volunteer"
      />
      <SelectField
        label="What should this button do?"
        value={button.action}
        onChange={changeAction}
        options={ACTION_OPTIONS}
      />

      {button.action === "section" ? (
        <SelectField
          label="Which section should it jump to?"
          value={button.target}
          onChange={(value) => onChange({ ...button, target: value })}
          options={options}
        />
      ) : null}

      {button.action === "tally" ? (
        <Field
          label="Sign-up form link"
          value={button.target}
          onChange={(value) => onChange({ ...button, target: value })}
          hint="Paste the form's web address. It opens in a pop-up when possible."
          placeholder={TALLY_URL}
        />
      ) : null}

      {button.action === "url" ? (
        <Field
          label="Web link or email link"
          value={button.target}
          onChange={(value) => onChange({ ...button, target: value })}
          hint="Paste a full link such as https://… or an email link such as mailto:name@example.com"
          placeholder="https://…"
        />
      ) : null}

      {showNote ? (
        <Field
          label="Small note underneath (optional)"
          value={button.note ?? ""}
          onChange={(value) =>
            onChange({ ...button, ...(value.trim() ? { note: value } : { note: undefined }) })
          }
          placeholder="e.g. Opens the registration form in a pop-up"
        />
      ) : null}

      {warning ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">
          {warning}
        </p>
      ) : null}
    </div>
  );
}
