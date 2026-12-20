import type { PaymentMethod, Settings } from "../types";

// A way to pay. To add a card gateway: write one file implementing this,
// add it to lib/payments/index.ts, and add its id to PaymentMethod in lib/types.ts
// and to the payment_method check in the database.
export interface PaymentProvider {
  id: PaymentMethod;
  label: string;
  description: string;
  /** Whether the shopper may choose this method for an order of `total`. */
  isAvailable(settings: Settings, total: number): boolean;
  /** Where to send the shopper after the order is created (a gateway URL, or the order page). */
  nextStep(orderId: string): Promise<string>;
}
