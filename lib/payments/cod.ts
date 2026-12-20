import type { PaymentProvider } from "./types";

export const cashOnDelivery: PaymentProvider = {
  id: "cod",
  label: "Cash on Delivery",
  description: "Pay the courier in cash when your pair arrives.",
  isAvailable: (settings, total) => settings.codEnabled && total <= settings.codMax,
  nextStep: async (orderId) => `/order/${orderId}`,
};
