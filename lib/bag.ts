"use client";

import { useSyncExternalStore } from "react";

// The bag lives in localStorage: each pair is one of a kind, so it is just a list of product ids.
const KEY = "wearagain:bag";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let raw: string | null = null;
let cached: string[] = EMPTY;

function read(): string[] {
  const next = localStorage.getItem(KEY);
  if (next !== raw) {
    raw = next;
    try {
      const parsed: unknown = JSON.parse(next ?? "[]");
      cached = Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function write(ids: string[]) {
  localStorage.setItem(KEY, JSON.stringify(ids));
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
}

export function useBag() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    ids,
    add: (id: string) => !read().includes(id) && write([...read(), id]),
    remove: (id: string) => write(read().filter((x) => x !== id)),
    clear: () => write([]),
  };
}
