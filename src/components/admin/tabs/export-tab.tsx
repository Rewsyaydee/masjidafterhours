"use client";

import { useMemo, useState } from "react";
import { downloadDraft, exportDraft } from "@/lib/admin/content-store";
import type { EditorProps } from "@/components/admin/types";

export function ExportTab({ draft }: EditorProps) {
  const [copied, setCopied] = useState(false);
  const json = useMemo(() => exportDraft(draft), [draft]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-5">
      <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 className="text-sm font-medium text-ink">Hand off to a developer</h2>
        <p className="mt-1 max-w-prose text-xs leading-relaxed text-muted">
          This console has no publish button, and it does not need one. Export
          the draft, send the file over, and a developer applies it to{" "}
          <code className="text-ink">src/content/site.ts</code>. That keeps the
          site fast and static, with no database to maintain.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => downloadDraft(draft)}
            className="btn btn-primary btn-sm"
          >
            Download JSON
          </button>
          <button type="button" onClick={copy} className="btn btn-ghost btn-sm">
            {copied ? "Copied" : "Copy JSON"}
          </button>
        </div>

        <ol className="mt-6 grid gap-3">
          {[
            "Download the JSON file above.",
            "Send it to the developer with any new photographs.",
            "They replace the matching fields in src/content/site.ts and redeploy.",
            "The live site updates on the next Vercel build.",
          ].map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="font-mono text-[10px] tracking-[0.16em] text-blue">
                0{index + 1}
              </span>
              <span className="text-[12.5px] leading-relaxed text-muted">
                {step}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-ink">Draft contents</h2>
          <span className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
            {(json.length / 1024).toFixed(1)} KB
          </span>
        </div>
        <pre className="mt-3 max-h-[420px] overflow-auto rounded-xl border border-line bg-mist p-4 font-mono text-[10.5px] leading-relaxed text-ink/80">
          {json}
        </pre>
      </div>
    </div>
  );
}
