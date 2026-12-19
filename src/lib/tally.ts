"use client";

/**
 * Tally popup loader
 * ----------------------------------------------------------------------------
 * The registration form lives on Tally (https://tally.so/r/VLd5WJ). We open it
 * as a modal instead of sending people to another tab.
 *
 * Everything here degrades gracefully: if the script is blocked, slow, or the
 * browser has no network, we fall back to opening the form normally.
 */

const SCRIPT_SRC = "https://tally.so/widgets/embed.js";
const LOAD_TIMEOUT_MS = 4000;

type TallyApi = {
  openPopup: (formId: string, options?: Record<string, unknown>) => void;
  loadEmbeds?: () => void;
};

declare global {
  interface Window {
    Tally?: TallyApi;
  }
}

let loadPromise: Promise<void> | null = null;

/** Last path segment of a Tally URL — "https://tally.so/r/VLd5WJ" → "VLd5WJ". */
export function tallyFormId(url: string): string {
  const [path] = url.split(/[?#]/);
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? "";
}

function loadTallyScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.Tally) return Promise.resolve();
  if (loadPromise) return loadPromise;

  loadPromise = new Promise<void>((resolve, reject) => {
    const ready = () => {
      window.Tally?.loadEmbeds?.();
      resolve();
    };

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${SCRIPT_SRC}"]`,
    );

    if (existing) {
      if (window.Tally) {
        ready();
        return;
      }
      existing.addEventListener("load", ready, { once: true });
      existing.addEventListener(
        "error",
        () => {
          loadPromise = null;
          reject(new Error("Tally failed"));
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = ready;
    script.onerror = () => {
      loadPromise = null;
      reject(new Error("Tally failed"));
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}

function openInNewTab(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

/** Warm the Tally widget on hover/focus so the click opens instantly. */
export function preloadTally(): void {
  void loadTallyScript().catch(() => {});
}

/**
 * Opens the registration form. Safe to call from a click handler.
 */
export async function openTallyForm(url: string): Promise<void> {
  const formId = tallyFormId(url);

  if (!formId) {
    openInNewTab(url);
    return;
  }

  try {
    await Promise.race([
      loadTallyScript(),
      new Promise<void>((_, reject) =>
        window.setTimeout(() => reject(new Error("Tally timeout")), LOAD_TIMEOUT_MS),
      ),
    ]);

    if (!window.Tally) throw new Error("Tally unavailable");

    window.Tally.openPopup(formId, {
      layout: "modal",
      width: 700,
      autoClose: false,
      hideTitle: true,
      overlay: true,
      isOpen: true,
    });
  } catch {
    openInNewTab(url);
  }
}
