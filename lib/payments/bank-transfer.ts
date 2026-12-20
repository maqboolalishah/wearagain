import type { PaymentProvider } from "./types";

export const bankTransfer: PaymentProvider = {
  id: "bank_transfer",
  label: "Bank transfer",
  description: "Transfer to our account and upload a screenshot. We confirm by hand, usually within hours.",
  isAvailable: (settings) => Boolean(settings.bank.accountNumber || settings.bank.iban),
  nextStep: async (orderId) => `/order/${orderId}`,
};
