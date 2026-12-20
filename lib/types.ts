export type ConditionGrade = "deadstock" | "like_new" | "excellent" | "very_good" | "good";
export type SaleType = "buy_now" | "auction";
export type ProductStatus = "draft" | "live" | "reserved" | "sold" | "archived";
export type Authenticity = "verified" | "pending";

export const CONDITIONS: Record<ConditionGrade, { label: string; note: string }> = {
  deadstock: { label: "Deadstock", note: "Never worn, original box and tags." },
  like_new: { label: "Like new", note: "Tried on or worn once. No visible wear." },
  excellent: { label: "Excellent", note: "Lightly worn. Minimal creasing, clean soles." },
  very_good: { label: "Very good", note: "Worn with care. Light creasing and sole wear." },
  good: { label: "Good", note: "Visible wear, honestly described. Plenty of life left." },
};

export interface ProductImage {
  id: string;
  src: string; // Cloudinary public_id, or a path/URL in demo mode
  alt: string;
  position: number;
  isSpinFrame: boolean;
}

export interface Product {
  id: string;
  slug: string;
  brand: string;
  model: string;
  colorway: string;
  sizeEu: string;
  sizeUk: string;
  sizeUs: string;
  condition: ConditionGrade;
  conditionNotes: string;
  authenticity: Authenticity;
  description: string;
  story: string;
  releaseYear: number | null;
  saleType: SaleType;
  price: number | null; // Buy Now price; auctions use the auction row
  status: ProductStatus;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
  images: ProductImage[];
}

// Auction "status" is stored; the visible phase is always derived from the clock.
export type AuctionStatus = "active" | "ended" | "cancelled";
export type AuctionPhase = "upcoming" | "live" | "ended" | "cancelled";

export interface Auction {
  id: string;
  productId: string;
  product: Product;
  startPrice: number;
  minIncrement: number;
  buyNowPrice: number | null;
  startsAt: string;
  endsAt: string;
  status: AuctionStatus;
  currentPrice: number | null;
  bidCount: number;
  hasReserve: boolean;
  reserveMet: boolean;
  leaderAlias: string | null;
}

export interface PublicBid {
  id: string;
  amount: number;
  alias: string;
  createdAt: string;
}

export interface Address {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  province: string;
  postalCode: string;
}

export type Role = "customer" | "admin";

export interface Viewer {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: Role;
  blocked: boolean;
  auctionTermsAcceptedAt: string | null;
  address: Address | null;
}

export type OrderStatus = "awaiting_payment" | "paid" | "shipped" | "delivered" | "cancelled";
export type PaymentMethod = "cod" | "bank_transfer";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  awaiting_payment: "Pending payment",
  paid: "Paid",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export interface OrderItem {
  productId: string;
  title: string;
  size: string;
  price: number;
  image: string | null;
}

export interface Order {
  id: string;
  number: string;
  userId: string;
  email: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shippingFee: number;
  total: number;
  address: Address;
  paymentProof: string | null;
  paymentDueAt: string | null;
  paymentReceivedAt: string | null;
  auctionId: string | null;
  createdAt: string;
  items: OrderItem[];
}

export type NotificationType = "outbid" | "won" | "ending_soon" | "payment_reminder" | "info";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
}

export type SubmissionStatus = "new" | "reviewing" | "accepted" | "declined";

export interface Submission {
  id: string;
  name: string;
  email: string;
  phone: string;
  brand: string;
  model: string;
  size: string;
  condition: ConditionGrade;
  askingPrice: number;
  notes: string;
  photos: string[];
  status: SubmissionStatus;
  createdAt: string;
}

export interface BankDetails {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  iban: string;
}

export interface Settings {
  storeName: string;
  currency: string;
  shippingFee: number;
  codEnabled: boolean;
  codMax: number;
  bank: BankDetails;
  whatsapp: string;
  contactEmail: string;
  announcement: string;
  softCloseMinutes: number;
  defaultIncrement: number;
  paymentWindowHours: number;
}

export interface ShopFilters {
  brand?: string[];
  size?: string;
  condition?: ConditionGrade[];
  min?: number;
  max?: number;
  type?: SaleType;
  sort?: "newest" | "price_asc" | "price_desc";
}

export interface MyBid {
  auction: Auction;
  myTopBid: number;
  winning: boolean;
}

// Admin-only views
export interface AdminBid extends PublicBid {
  bidderEmail: string;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: Role;
  blocked: boolean;
  createdAt: string;
}

export interface AdminAuction extends Auction {
  reservePrice: number | null;
}

export interface AdminStats {
  revenue30d: number;
  ordersAwaitingPayment: number;
  ordersToShip: number;
  liveAuctions: number;
  pendingSubmissions: number;
}

export type Result<T = undefined> = { ok: true; data: T } | { ok: false; error: string };
