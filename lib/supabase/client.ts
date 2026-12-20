"use client";

import { createBrowserClient } from "@supabase/ssr";
import { config } from "../config";

let client: ReturnType<typeof createBrowserClient> | null = null;

// Browser client, used only for Realtime subscriptions. Null in demo mode.
export function browserSupabase() {
  if (!config.isLive) return null;
  client ??= createBrowserClient(config.supabase.url, config.supabase.publishableKey);
  return client;
}
