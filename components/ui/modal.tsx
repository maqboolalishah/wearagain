"use client";

import type { ReactNode } from "react";
import { DialogBase } from "./dialog-base";

export function Modal(props: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <DialogBase
      {...props}
      className="m-auto w-[min(92vw,520px)] rounded-[2px] shadow-lift open:animate-[modal-in_400ms_var(--ease-calm)]"
    >
      <div className="px-6 py-6">{props.children}</div>
    </DialogBase>
  );
}
