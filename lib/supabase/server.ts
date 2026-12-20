import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { config } from "../config";

// Server client acting as the signed-in user, so Row Level Security applies.
export async function serverSupabase() {
  const store = await cookies();
  return createServerClient(config.supabase.url, config.supabase.publishableKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}
