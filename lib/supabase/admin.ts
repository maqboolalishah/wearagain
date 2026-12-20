import "server-only";
import { createClient } from "@supabase/supabase-js";
import { config } from "../config";

// Secret-key client. Bypasses Row Level Security: server only, never imported by client code.
// Used for a few trusted server tasks (newsletter sign-ups, signed URLs for private uploads).
export function adminSupabase() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("SUPABASE_SECRET_KEY is not set.");
  return createClient(config.supabase.url, secret, { auth: { persistSession: false } });
}
