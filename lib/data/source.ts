import type { AuctionInput, CheckoutInput, ProductInput, ProfileInput, SettingsInput, SubmissionInput } from "../schemas";
import type {
  AdminAuction,
  AdminBid,
  AdminStats,
  AdminUser,
  AppNotification,
  Auction,
  MyBid,
  Order,
  OrderStatus,
  Product,
  PublicBid,
  Result,
  Settings,
  ShopFilters,
  Submission,
  SubmissionStatus,
  Viewer,
} from "../types";

export interface ShopItem {
  product: Product;
  auction: Auction | null;
}

// Everything the app reads or writes goes through this contract.
// lib/data/mock.ts and lib/data/supabase.ts both implement it.
export interface DataSource {
  // Store
  getSettings(): Promise<Settings>;
  listProducts(filters?: ShopFilters): Promise<ShopItem[]>;
  getProductBySlug(slug: string): Promise<ShopItem | null>;
  getProductsByIds(ids: string[]): Promise<Product[]>;
  listRelated(product: Product, limit: number): Promise<ShopItem[]>;
  listAuctions(): Promise<Auction[]>;
  getAuction(id: string): Promise<Auction | null>;
  listBids(auctionId: string, limit: number): Promise<PublicBid[]>;
  subscribe(email: string): Promise<Result>;
  createSubmission(input: SubmissionInput, photos: File[]): Promise<Result>;

  // Signed-in shopper
  getViewer(): Promise<Viewer | null>;
  signOut(): Promise<void>;
  updateProfile(input: ProfileInput): Promise<Result>;
  acceptAuctionTerms(): Promise<Result>;
  myTopBid(auctionId: string): Promise<number | null>;
  listMyBids(): Promise<MyBid[]>;
  listMyOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | null>;
  watchlistIds(): Promise<string[]>;
  listWatchlist(): Promise<ShopItem[]>;
  toggleWatch(productId: string): Promise<Result<{ watching: boolean }>>;
  listNotifications(): Promise<AppNotification[]>;
  markNotificationsRead(): Promise<void>;
  placeBid(auctionId: string, amount: number): Promise<Result>;
  buyNowAuction(auctionId: string): Promise<Result<{ orderId: string }>>;
  createOrder(input: CheckoutInput): Promise<Result<{ orderId: string }>>;
  submitPaymentProof(orderId: string, file: File): Promise<Result>;

  // Admin (also enforced by Row Level Security in the database)
  adminStats(): Promise<AdminStats>;
  adminListProducts(): Promise<Product[]>;
  adminGetProduct(id: string): Promise<Product | null>;
  adminSaveProduct(input: ProductInput, id: string | null): Promise<Result<{ id: string }>>;
  adminListAuctions(): Promise<AdminAuction[]>;
  adminGetAuction(id: string): Promise<{ auction: AdminAuction; bids: AdminBid[] } | null>;
  adminCreateAuction(input: AuctionInput): Promise<Result<{ id: string }>>;
  adminCancelAuction(id: string): Promise<Result>;
  adminListOrders(): Promise<Order[]>;
  adminUpdateOrder(id: string, change: { status?: OrderStatus; paymentReceived?: boolean }): Promise<Result>;
  adminListSubmissions(): Promise<Submission[]>;
  adminUpdateSubmission(id: string, status: SubmissionStatus): Promise<Result>;
  adminListUsers(): Promise<AdminUser[]>;
  adminSetBlocked(userId: string, blocked: boolean): Promise<Result>;
  adminSaveSettings(input: SettingsInput): Promise<Result>;
}
