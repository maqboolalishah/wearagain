"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { glassClear } from "./glass";

// A minimal glass card with a soft, barely-there border that turns burnt orange once the visitor clicks
// (or tabs) anywhere inside it, and goes back to white when they click or tab somewhere else.
export function GlassCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!active) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setActive(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [active]);

  return (
    <div
      ref={ref}
      data-active={active || undefined}
      onPointerDown={() => setActive(true)}
      onFocus={() => setActive(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null) && e.relatedTarget) setActive(false);
      }}
      className={`${glassClear} transition-colors duration-500 ease-calm data-[active]:border-ember ${className}`}
    >
      {children}
    </div>
  );
}
