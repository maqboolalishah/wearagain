"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { getNotifications, markNotificationsRead } from "@/app/actions/store";
import { formatDateTime } from "@/lib/format";
import type { AppNotification } from "@/lib/types";

export function NotificationBell() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const unread = items.filter((n) => !n.readAt).length;

  const load = useCallback(() => {
    getNotifications().then(setItems).catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 30_000);
    return () => clearInterval(timer);
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !panel.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  function toggle() {
    setOpen(!open);
    if (!open && unread) markNotificationsRead().then(load);
  }

  return (
    <div className="relative" ref={panel}>
      <button type="button" onClick={toggle} className="relative p-2 text-ink hover:text-ember" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-expanded={open}>
        <Bell className="size-5" strokeWidth={1.25} />
        {unread ? <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-ember ring-2 ring-cream" /> : null}
      </button>
      {open ? (
        <div className="absolute right-0 top-12 z-50 w-[min(88vw,360px)] border border-line bg-cream shadow-lift">
          <p className="label border-b border-line px-5 py-4">Notifications</p>
          {items.length === 0 ? (
            <p className="px-5 py-8 text-sm text-ink-soft">Nothing yet. Order updates and reminders will appear here.</p>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {items.map((n) => (
                <li key={n.id} className="border-b border-line last:border-0">
                  <Link href={n.href ?? "/account"} onClick={() => setOpen(false)} className="block px-5 py-4 hover:bg-paper">
                    <p className="text-sm font-medium">{n.title}</p>
                    <p className="mt-1 text-sm text-ink-soft">{n.body}</p>
                    <p className="mt-2 text-xs text-mute">{formatDateTime(n.createdAt)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
