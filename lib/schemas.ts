import { z } from "zod";

const text = (max = 200) => z.string().trim().max(max);
const required = (label: string, max = 200) => z.string().trim().min(1, `${label} is required`).max(max);
const money = z.coerce.number().int("Use whole amounts").min(0).max(100_000_000);
const optionalMoney = z.preprocess((v) => (v === "" || v === null || v === undefined ? null : v), money.nullable());
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number");

export const conditionGrade = z.enum(["deadstock", "like_new", "excellent", "very_good", "good"]);

export const addressSchema = z.object({
  fullName: required("Full name", 120),
  phone,
  line1: required("Address", 200),
  line2: text(200).default(""),
  city: required("City", 80),
  province: text(80).default(""),
  postalCode: text(20).default(""),
});

export const profileSchema = z.object({
  fullName: required("Full name", 120),
  phone,
  address: addressSchema.nullable(),
});

export const checkoutSchema = z.object({
  productIds: z.array(z.string().min(1)).min(1, "Your bag is empty").max(20),
  email: z.email("Enter a valid email"),
  address: addressSchema,
  paymentMethod: z.enum(["cod", "bank_transfer"]),
});

export const bidSchema = z.object({
  auctionId: z.string().min(1),
  amount: z.coerce.number().int().positive("Enter a bid amount"),
});

export const submissionSchema = z.object({
  name: required("Name", 120),
  email: z.email("Enter a valid email"),
  phone,
  brand: required("Brand", 80),
  model: required("Model", 120),
  size: required("Size", 20),
  condition: conditionGrade,
  askingPrice: money,
  notes: text(2000).default(""),
});

export const newsletterSchema = z.object({ email: z.email("Enter a valid email") });

export const productSchema = z.object({
  brand: required("Brand", 80),
  model: required("Model", 120),
  colorway: required("Colorway", 120),
  sizeEu: required("EU size", 10),
  sizeUk: required("UK size", 10),
  sizeUs: required("US size", 10),
  condition: conditionGrade,
  conditionNotes: text(2000).default(""),
  authenticity: z.enum(["verified", "pending"]),
  description: text(4000).default(""),
  story: text(4000).default(""),
  releaseYear: z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().min(1950).max(2100).nullable()),
  saleType: z.enum(["buy_now", "auction"]),
  price: optionalMoney,
  status: z.enum(["draft", "live", "reserved", "sold", "archived"]),
  featured: z.boolean(),
  images: z
    .array(z.object({ src: z.string().min(1), alt: text(200).default(""), isSpinFrame: z.boolean() }))
    .max(60),
});

export const auctionSchema = z
  .object({
    productId: z.string().min(1, "Choose a product"),
    startPrice: money.refine((v) => v > 0, "Start price must be above zero"),
    reservePrice: optionalMoney,
    minIncrement: money.refine((v) => v > 0, "Increment must be above zero"),
    buyNowPrice: optionalMoney,
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
  })
  .refine((a) => a.endsAt > a.startsAt, { message: "End time must be after start time", path: ["endsAt"] })
  .refine((a) => a.buyNowPrice === null || a.buyNowPrice > a.startPrice, {
    message: "Buy-now price must be above the start price",
    path: ["buyNowPrice"],
  });

export const settingsSchema = z.object({
  storeName: required("Store name", 80),
  currency: z.string().trim().length(3, "Use a 3-letter currency code").toUpperCase(),
  shippingFee: money,
  codEnabled: z.boolean(),
  codMax: money,
  bank: z.object({
    bankName: text(120),
    accountTitle: text(120),
    accountNumber: text(60),
    iban: text(60),
  }),
  whatsapp: text(30),
  contactEmail: z.union([z.literal(""), z.email()]),
  announcement: text(200),
  softCloseMinutes: z.coerce.number().int().min(0).max(30),
  defaultIncrement: money,
  paymentWindowHours: z.coerce.number().int().min(1).max(240),
});

export type ProfileInput = z.infer<typeof profileSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type SubmissionInput = z.infer<typeof submissionSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type AuctionInput = z.infer<typeof auctionSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;

// First error message from a failed parse, for showing next to a form.
export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the form";
}
