"use server";

import { revalidatePath } from "next/cache";
import { data } from "@/lib/data";
import { availableProviders, provider } from "@/lib/payments";
import { checkoutSchema, firstError, profileSchema } from "@/lib/schemas";
import type { FormState } from "./store";

function addressFrom(form: FormData, prefix = "") {
  const get = (k: string) => String(form.get(`${prefix}${k}`) ?? "");
  return {
    fullName: get("fullName"),
    phone: get("phone"),
    line1: get("line1"),
    line2: get("line2"),
    city: get("city"),
    province: get("province"),
    postalCode: get("postalCode"),
  };
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const address = addressFrom(form, "address.");
  const parsed = profileSchema.safeParse({
    fullName: form.get("fullName"),
    phone: form.get("phone"),
    address: address.line1 ? { ...address, fullName: address.fullName || form.get("fullName"), phone: address.phone || form.get("phone") } : null,
  });
  if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
  const result = await data.updateProfile(parsed.data);
  revalidatePath("/", "layout");
  return result.ok ? { ok: true, message: "Saved." } : { ok: false, message: result.error };
}

export async function checkoutOptions(ids: string[]) {
  const [settings, products] = await Promise.all([data.getSettings(), data.getProductsByIds(ids)]);
  const subtotal = products.filter((p) => p.status === "live").reduce((sum, p) => sum + (p.price ?? 0), 0);
  return { shippingFee: settings.shippingFee, methods: availableProviders(settings, subtotal + settings.shippingFee) };
}

export type CheckoutState = { ok: boolean; message: string; redirectTo?: string } | null;

export async function placeOrder(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  const parsed = checkoutSchema.safeParse({
    productIds: String(form.get("productIds") ?? "").split(",").filter(Boolean),
    email: form.get("email"),
    address: addressFrom(form),
    paymentMethod: form.get("paymentMethod"),
  });
  if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
  if (!(await data.getViewer())) return { ok: false, message: "Please sign in to place your order." };
  const result = await data.createOrder(parsed.data);
  if (!result.ok) return { ok: false, message: result.error };
  // Remember the address for next time if the profile has none.
  const viewer = await data.getViewer();
  if (viewer && !viewer.address) {
    await data.updateProfile({ fullName: viewer.fullName || parsed.data.address.fullName, phone: viewer.phone || parsed.data.address.phone, address: parsed.data.address });
  }
  revalidatePath("/account");
  return { ok: true, message: "", redirectTo: await provider(parsed.data.paymentMethod).nextStep(result.data.orderId) };
}

export async function uploadPaymentProof(_: FormState, form: FormData): Promise<FormState> {
  const orderId = String(form.get("orderId") ?? "");
  const file = form.get("proof");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a screenshot of your payment." };
  if (!file.type.startsWith("image/") && file.type !== "application/pdf") return { ok: false, message: "Upload an image or PDF." };
  if (file.size > 5_000_000) return { ok: false, message: "The file must be under 5 MB." };
  const result = await data.submitPaymentProof(orderId, file);
  revalidatePath(`/order/${orderId}`);
  return result.ok ? { ok: true, message: "Thank you. We'll confirm your payment shortly." } : { ok: false, message: result.error };
}
