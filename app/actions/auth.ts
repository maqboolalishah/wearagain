"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { config, isDemo } from "@/lib/config";
import { data } from "@/lib/data";
import { DEMO_COOKIE } from "@/lib/data/mock";
import { serverSupabase } from "@/lib/supabase/server";
import type { FormState } from "./store";

function safeNext(next: FormDataEntryValue | null): string {
  const s = typeof next === "string" ? next : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/account";
}

export async function sendMagicLink(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z.email().safeParse(form.get("email"));
  if (!parsed.success) return { ok: false, message: "Enter a valid email address." };
  const supabase = await serverSupabase();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: { emailRedirectTo: `${config.siteUrl}/auth/callback?next=${encodeURIComponent(safeNext(form.get("next")))}` },
  });
  if (error) return { ok: false, message: "We couldn't send the link. Please try again in a minute." };
  return { ok: true, message: `We've sent a sign-in link to ${parsed.data}. Open it on this device.` };
}

export async function signInWithGoogle(form: FormData) {
  const supabase = await serverSupabase();
  const { data: result, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${config.siteUrl}/auth/callback?next=${encodeURIComponent(safeNext(form.get("next")))}` },
  });
  if (error || !result.url) redirect("/login?error=google");
  redirect(result.url);
}

// Demo mode only: pick a role without an email.
export async function demoSignIn(form: FormData) {
  if (!isDemo) redirect("/login");
  const role = form.get("role") === "admin" ? "admin" : "shopper";
  (await cookies()).set(DEMO_COOKIE, role, { httpOnly: true, sameSite: "lax", path: "/" });
  redirect(role === "admin" ? "/admin" : safeNext(form.get("next")));
}

export async function signOut() {
  if (isDemo) (await cookies()).delete(DEMO_COOKIE);
  else await data.signOut();
  redirect("/");
}
