"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { data } from "@/lib/data";
import { auctionSchema, firstError, productSchema, settingsSchema, type ProductInput } from "@/lib/schemas";
import type { OrderStatus, SubmissionStatus } from "@/lib/types";
import type { FormState } from "./store";

function refresh() {
  revalidatePath("/", "layout");
}

export async function saveProduct(id: string | null, input: ProductInput): Promise<{ error: string } | undefined> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { error: firstError(parsed.error) };
  if (parsed.data.saleType === "buy_now" && parsed.data.status === "live" && !parsed.data.price) {
    return { error: "Set a price before putting a Buy Now pair live." };
  }
  const result = await data.adminSaveProduct(parsed.data, id);
  if (!result.ok) return { error: result.error };
  refresh();
  redirect(`/admin/products?saved=${result.data.id}`);
}

export async function createAuction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = auctionSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
  const result = await data.adminCreateAuction(parsed.data);
  if (!result.ok) return { ok: false, message: result.error };
  refresh();
  redirect(`/admin/auctions/${result.data.id}`);
}

export async function cancelAuction(id: string) {
  await requireAdmin();
  const result = await data.adminCancelAuction(id);
  refresh();
  return result.ok ? undefined : { error: result.error };
}

export async function updateOrder(id: string, change: { status?: OrderStatus; paymentReceived?: boolean }) {
  await requireAdmin();
  const result = await data.adminUpdateOrder(id, change);
  refresh();
  return result.ok ? undefined : { error: result.error };
}

export async function updateSubmission(id: string, status: SubmissionStatus) {
  await requireAdmin();
  await data.adminUpdateSubmission(id, status);
  revalidatePath("/admin/submissions");
}

export async function setBlocked(userId: string, blocked: boolean) {
  await requireAdmin();
  await data.adminSetBlocked(userId, blocked);
  revalidatePath("/admin/users");
}

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const get = (k: string) => String(form.get(k) ?? "");
  const parsed = settingsSchema.safeParse({
    storeName: get("storeName"),
    currency: get("currency"),
    shippingFee: get("shippingFee"),
    codEnabled: form.get("codEnabled") === "on",
    codMax: get("codMax"),
    bank: { bankName: get("bankName"), accountTitle: get("accountTitle"), accountNumber: get("accountNumber"), iban: get("iban") },
    whatsapp: get("whatsapp"),
    contactEmail: get("contactEmail"),
    announcement: get("announcement"),
    softCloseMinutes: get("softCloseMinutes"),
    defaultIncrement: get("defaultIncrement"),
    paymentWindowHours: get("paymentWindowHours"),
  });
  if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
  const result = await data.adminSaveSettings(parsed.data);
  refresh();
  return result.ok ? { ok: true, message: "Settings saved." } : { ok: false, message: result.error };
}
