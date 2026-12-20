import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { demoSignIn, signInWithGoogle } from "@/app/actions/auth";
import { MagicLinkForm } from "@/components/store/magic-link-form";
import { Button } from "@/components/ui/button";
import { config, isDemo } from "@/lib/config";
import { data } from "@/lib/data";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = typeof params.next === "string" && params.next.startsWith("/") ? params.next : "/account";
  if (await data.getViewer()) redirect(next);

  return (
    <div className="container-wide flex justify-center py-16 md:py-24">
      <div className="w-full max-w-sm">
        <p className="label text-ember">Account</p>
        <h1 className="mt-3 text-5xl">Sign in</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">No password needed. We email you a secure link, and you are in.</p>
        {params.error ? (
          <p className="mt-5 text-sm text-alert" role="alert">
            That link has expired or was already used. Please request a new one.
          </p>
        ) : null}

        {isDemo ? (
          <div className="mt-10 flex flex-col gap-3 border border-line bg-paper p-6">
            <p className="label">Demo mode</p>
            <p className="text-sm text-ink-soft">Email sign-in turns on when Supabase is connected. For now, choose a role:</p>
            <form action={demoSignIn} className="mt-2 flex flex-col gap-3">
              <input type="hidden" name="next" value={next} />
              <Button type="submit" name="role" value="shopper" size="lg">
                Continue as demo shopper
              </Button>
              <Button type="submit" name="role" value="admin" size="lg" variant="secondary">
                Continue as demo admin
              </Button>
            </form>
          </div>
        ) : (
          <div className="mt-10 flex flex-col gap-6">
            <MagicLinkForm next={next} />
            {config.googleAuth ? (
              <>
                <div className="flex items-center gap-4 text-xs text-mute">
                  <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
                </div>
                <form action={signInWithGoogle}>
                  <input type="hidden" name="next" value={next} />
                  <Button type="submit" variant="secondary" size="lg" className="w-full">
                    Continue with Google
                  </Button>
                </form>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
