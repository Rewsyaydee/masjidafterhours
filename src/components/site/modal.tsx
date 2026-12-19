"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Native <dialog> wrapper.
 * showModal() gives us a real focus trap, Escape handling and an inert page
 * behind the dialog; the CSS in globals.css handles placement and the backdrop.
 */
export function Modal({
  onClose,
  labelledBy,
  children,
  className,
}: {
  onClose: () => void;
  labelledBy: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const previous =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (!dialog.open) dialog.showModal();
    document.body.dataset.modalOpen = "true";
    document.body.style.overflow = "hidden";

    return () => {
      delete document.body.dataset.modalOpen;
      document.body.style.overflow = "";
      if (dialog.open) dialog.close();
      if (previous && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal-shell modal-dialog"
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "modal-panel p-6 sm:p-9",
          className,
        )}
      >
        {children}
      </div>
    </dialog>
  );
}
