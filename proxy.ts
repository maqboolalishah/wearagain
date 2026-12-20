import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { config as app } from "@/lib/config";

// Keeps the Supabase session cookie fresh. Does nothing in demo mode.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!app.isLive) return response;
  const supabase = createServerClient(app.supabase.url, app.supabase.publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|demo/|brand/|models/|icon.svg|robots.txt|sitemap.xml).*)"],
};
