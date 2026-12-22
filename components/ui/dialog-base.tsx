"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

// Native <dialog> gives us focus trapping, Escape to close and an inert page for free.
export function DialogBase({
  open,
  onClose,
  title,
  className,
  surface = "bg-cream",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  className: string;
  /** Background of the panel; frosted variants pass a translucent fill plus backdrop blur. */
  surface?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`${surface} text-ink backdrop:bg-ink/30 backdrop:backdrop-blur-[2px] ${className}`}
    >
      <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
        <h2 className="text-2xl">{title}</h2>
        <button type="button" onClick={onClose} className="-mr-2 p-2 text-ink-soft hover:text-ink" aria-label="Close">
          <X className="size-5" strokeWidth={1.25} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
