import type { PaymentMethod, Settings } from "../types";
import { bankTransfer } from "./bank-transfer";
import { cashOnDelivery } from "./cod";
import type { PaymentProvider } from "./types";

export const providers: PaymentProvider[] = [cashOnDelivery, bankTransfer];

export function availableProviders(settings: Settings, total: number) {
  return providers.filter((p) => p.isAvailable(settings, total)).map(({ id, label, description }) => ({ id, label, description }));
}

export function provider(id: PaymentMethod): PaymentProvider {
  const p = providers.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown payment method: ${id}`);
  return p;
}

export type { PaymentProvider };
