"use client";

import type { ReactNode } from "react";
import { DialogBase } from "./dialog-base";

export function Drawer(props: { open: boolean; onClose: () => void; title: string; surface?: string; children: ReactNode }) {
  return (
    <DialogBase
      {...props}
      className="m-0 ml-auto h-dvh max-h-dvh w-[min(100vw,440px)] max-w-none shadow-lift open:flex open:flex-col open:animate-[drawer-in_450ms_var(--ease-calm)]"
    >
      <div className="flex min-h-0 flex-1 flex-col">{props.children}</div>
    </DialogBase>
  );
}
