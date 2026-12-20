"use server";

import { revalidatePath } from "next/cache";
import { data } from "@/lib/data";
import { productTitle } from "@/lib/format";
import { firstError, newsletterSchema, submissionSchema } from "@/lib/schemas";
import type { AppNotification } from "@/lib/types";

export interface BagLine {
  id: string;
  slug: string;
  title: string;
  detail: string;
  price: number;
  image: string | null;
  available: boolean;
}

export async function getBagLines(ids: string[]): Promise<BagLine[]> {
  const products = await data.getProductsByIds(ids.slice(0, 20));
  return ids.flatMap((id) => {
    const p = products.find((x) => x.id === id);
    if (!p) return [];
    return [
      {
        id: p.id,
        slug: p.slug,
        title: productTitle(p),
        detail: `${p.colorway} · EU ${p.sizeEu}`,
        price: p.price ?? 0,
        image: p.images[0]?.src ?? null,
        available: p.status === "live" && p.saleType === "buy_now",
      },
    ];
  });
}

export type FormState = { ok: boolean; message: string } | null;

export async function subscribeNewsletter(_: FormState, form: FormData): Promise<FormState> {
  const parsed = newsletterSchema.safeParse({ email: form.get("email") });
  if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
  const result = await data.subscribe(parsed.data.email);
  return result.ok ? { ok: true, message: "You're on the list. We'll write when the next pairs land." } : { ok: false, message: result.error };
}

export async function toggleWatch(productId: string): Promise<{ watching: boolean } | { error: string }> {
  if (!(await data.getViewer())) return { error: "Sign in to keep a watchlist." };
  const result = await data.toggleWatch(productId);
  revalidatePath("/account");
  return result.ok ? result.data : { error: result.error };
}

export async function getNotifications(): Promise<AppNotification[]> {
  return data.listNotifications();
}

export async function markNotificationsRead(): Promise<void> {
  await data.markNotificationsRead();
}

export async function submitToSell(_: FormState, form: FormData): Promise<FormState> {
  if (!(await data.getViewer())) return { ok: false, message: "Please sign in so we can reply to you." };
  const parsed = submissionSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
  const photos = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
  if (photos.length > 8) return { ok: false, message: "Please send up to 8 photos." };
  if (photos.some((f) => !f.type.startsWith("image/") || f.size > 5_000_000)) {
    return { ok: false, message: "Photos must be images under 5 MB each." };
  }
  const result = await data.createSubmission(parsed.data, photos);
  return result.ok
    ? { ok: true, message: "Thank you. Our team reviews every pair and will reply within two working days." }
    : { ok: false, message: result.error };
}
