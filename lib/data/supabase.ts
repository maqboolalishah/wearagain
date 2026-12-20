import "server-only";
import type { PostgrestError } from "@supabase/supabase-js";
import { adminSupabase } from "../supabase/admin";
import { serverSupabase } from "../supabase/server";
import type {
  Address,
  AdminAuction,
  AppNotification,
  Auction,
  ConditionGrade,
  Order,
  Product,
  Settings,
  Submission,
  Viewer,
} from "../types";
import { auctionPhase } from "../auction";
import { slugify } from "../format";
import { applyFilters } from "./filters";
import type { DataSource, ShopItem } from "./source";

// Live mode: every call runs as the signed-in user, so Row Level Security applies.

// ---- Row shapes (snake_case, as stored) ----

interface ImageRow {
  id: string;
  public_id: string;
  alt: string;
  position: number;
  is_spin_frame: boolean;
}

interface ProductRow {
  id: string;
  slug: string;
  brand: string;
  model: string;
  colorway: string;
  size_eu: string;
  size_uk: string;
  size_us: string;
  condition: ConditionGrade;
  condition_notes: string;
  authenticity: Product["authenticity"];
  description: string;
  story: string;
  release_year: number | null;
  sale_type: Product["saleType"];
  price: number | null;
  status: Product["status"];
  featured: boolean;
  sort_order: number;
  created_at: string;
  product_images: ImageRow[];
}

interface AuctionRow {
  id: string;
  product_id: string;
  start_price: number;
  min_increment: number;
  buy_now_price: number | null;
  starts_at: string;
  ends_at: string;
  status: Auction["status"];
  current_price: number | null;
  bid_count: number;
  has_reserve: boolean;
  reserve_met: boolean;
  leader_alias: string | null;
  products: ProductRow;
  auction_reserves?: { reserve_price: number } | null;
}

interface OrderRow {
  id: string;
  number: string;
  user_id: string;
  email: string;
  status: Order["status"];
  payment_method: Order["paymentMethod"];
  subtotal: number;
  shipping_fee: number;
  total: number;
  address: Address;
  payment_proof: string | null;
  payment_due_at: string | null;
  payment_received_at: string | null;
  auction_id: string | null;
  created_at: string;
  order_items: { product_id: string; title: string; size: string; price: number; image: string | null }[];
}

interface ProfileRow {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  address: Address | null;
  role: Viewer["role"];
  blocked: boolean;
  auction_terms_accepted_at: string | null;
  created_at: string;
}

interface SettingsRow {
  store_name: string;
  currency: string;
  shipping_fee: number;
  cod_enabled: boolean;
  cod_max: number;
  bank: Settings["bank"];
  whatsapp: string;
  contact_email: string;
  announcement: string;
  soft_close_minutes: number;
  default_increment: number;
  payment_window_hours: number;
}

const PRODUCT = "*, product_images(*)";
const AUCTION = `*, products(${PRODUCT})`;

// ---- Mapping ----

function toProduct(r: ProductRow): Product {
  return {
    id: r.id,
    slug: r.slug,
    brand: r.brand,
    model: r.model,
    colorway: r.colorway,
    sizeEu: r.size_eu,
    sizeUk: r.size_uk,
    sizeUs: r.size_us,
    condition: r.condition,
    conditionNotes: r.condition_notes,
    authenticity: r.authenticity,
    description: r.description,
    story: r.story,
    releaseYear: r.release_year,
    saleType: r.sale_type,
    price: r.price,
    status: r.status,
    featured: r.featured,
    sortOrder: r.sort_order,
    createdAt: r.created_at,
    images: [...(r.product_images ?? [])]
      .sort((a, b) => a.position - b.position)
      .map((i) => ({ id: i.id, src: i.public_id, alt: i.alt, position: i.position, isSpinFrame: i.is_spin_frame })),
  };
}

function toAuction(r: AuctionRow): Auction {
  return {
    id: r.id,
    productId: r.product_id,
    product: toProduct(r.products),
    startPrice: r.start_price,
    minIncrement: r.min_increment,
    buyNowPrice: r.buy_now_price,
    startsAt: r.starts_at,
    endsAt: r.ends_at,
    status: r.status,
    currentPrice: r.current_price,
    bidCount: r.bid_count,
    hasReserve: r.has_reserve,
    reserveMet: r.reserve_met,
    leaderAlias: r.leader_alias,
  };
}

function toOrder(r: OrderRow): Order {
  return {
    id: r.id,
    number: r.number,
    userId: r.user_id,
    email: r.email,
    status: r.status,
    paymentMethod: r.payment_method,
    subtotal: r.subtotal,
    shippingFee: r.shipping_fee,
    total: r.total,
    address: r.address,
    paymentProof: r.payment_proof,
    paymentDueAt: r.payment_due_at,
    paymentReceivedAt: r.payment_received_at,
    auctionId: r.auction_id,
    createdAt: r.created_at,
    items: r.order_items.map((i) => ({ productId: i.product_id, title: i.title, size: i.size, price: i.price, image: i.image })),
  };
}

function toSettings(r: SettingsRow): Settings {
  return {
    storeName: r.store_name,
    currency: r.currency,
    shippingFee: r.shipping_fee,
    codEnabled: r.cod_enabled,
    codMax: r.cod_max,
    bank: r.bank,
    whatsapp: r.whatsapp,
    contactEmail: r.contact_email,
    announcement: r.announcement,
    softCloseMinutes: r.soft_close_minutes,
    defaultIncrement: r.default_increment,
    paymentWindowHours: r.payment_window_hours,
  };
}

// ---- Helpers ----

const ok = { ok: true, data: undefined } as const;

// Database functions raise shopper-friendly messages; pass those through, hide anything else.
function fail(error: PostgrestError | Error | null): { ok: false; error: string } {
  const message = error?.message ?? "";
  const friendly = /^[A-Z][^\n]{8,160}[.!]$/.test(message) && !/relation|column|violates|syntax|permission/i.test(message);
  if (!friendly) console.error("[data]", message);
  return { ok: false, error: friendly ? message : "Something went wrong. Please try again." };
}

function rows<T>(result: { data: unknown; error: PostgrestError | null }): T[] {
  if (result.error) throw new Error(result.error.message);
  return (result.data ?? []) as T[];
}

async function userId(): Promise<string | null> {
  const supabase = await serverSupabase();
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

async function upload(bucket: string, owner: string, file: File): Promise<string> {
  const supabase = await serverSupabase();
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${owner}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type });
  if (error) throw new Error(error.message);
  return path;
}

async function signedUrl(bucket: string, path: string): Promise<string> {
  const supabase = await serverSupabase();
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? path;
}

async function auctionsFor(productIds: string[]): Promise<Map<string, Auction>> {
  if (!productIds.length) return new Map();
  const supabase = await serverSupabase();
  const list = rows<AuctionRow>(await supabase.from("auctions").select(AUCTION).in("product_id", productIds).neq("status", "cancelled").order("created_at"));
  return new Map(list.map((a) => [a.product_id, toAuction(a)])); // latest auction per product wins
}

async function withAuctions(products: Product[]): Promise<ShopItem[]> {
  const map = await auctionsFor(products.filter((p) => p.saleType === "auction").map((p) => p.id));
  return products.map((product) => ({ product, auction: product.saleType === "auction" ? (map.get(product.id) ?? null) : null }));
}

// ---- The data source ----

export const live: DataSource = {
  async getSettings() {
    const supabase = await serverSupabase();
    const { data, error } = await supabase.from("settings").select("*").eq("id", 1).single();
    if (error || !data) throw new Error(`Settings missing: ${error?.message}`);
    return toSettings(data as SettingsRow);
  },

  async listProducts(filters) {
    const supabase = await serverSupabase();
    const products = rows<ProductRow>(await supabase.from("products").select(PRODUCT).eq("status", "live")).map(toProduct);
    const items = (await withAuctions(products)).filter(
      (i) => i.product.saleType === "buy_now" || (i.auction && auctionPhase(i.auction) !== "ended"),
    );
    return applyFilters(items, filters);
  },

  async getProductBySlug(slug) {
    const supabase = await serverSupabase();
    const { data } = await supabase.from("products").select(PRODUCT).eq("slug", slug).in("status", ["live", "reserved", "sold"]).maybeSingle();
    if (!data) return null;
    return (await withAuctions([toProduct(data as ProductRow)]))[0];
  },

  async getProductsByIds(ids) {
    if (!ids.length) return [];
    const supabase = await serverSupabase();
    return rows<ProductRow>(await supabase.from("products").select(PRODUCT).in("id", ids)).map(toProduct);
  },

  async listRelated(product, limit) {
    const supabase = await serverSupabase();
    const list = rows<ProductRow>(await supabase.from("products").select(PRODUCT).eq("status", "live").neq("id", product.id).limit(24))
      .map(toProduct)
      .sort((a, b) => Number(b.brand === product.brand) - Number(a.brand === product.brand))
      .slice(0, limit);
    return withAuctions(list);
  },

  async listAuctions() {
    const supabase = await serverSupabase();
    const since = new Date(Date.now() - 60 * 86_400_000).toISOString();
    return rows<AuctionRow>(await supabase.from("auctions").select(AUCTION).neq("status", "cancelled").gte("ends_at", since))
      .filter((a) => a.products && a.products.status !== "draft" && a.products.status !== "archived")
      .map(toAuction);
  },

  async getAuction(id) {
    const supabase = await serverSupabase();
    const { data } = await supabase.from("auctions").select(AUCTION).eq("id", id).maybeSingle();
    return data ? toAuction(data as AuctionRow) : null;
  },

  async listBids(auctionId, limit) {
    const supabase = await serverSupabase();
    const list = rows<{ id: string; amount: number; alias: string; created_at: string }>(
      await supabase.from("public_bids").select("*").eq("auction_id", auctionId).order("amount", { ascending: false }).limit(limit),
    );
    return list.map((b) => ({ id: b.id, amount: b.amount, alias: b.alias, createdAt: b.created_at }));
  },

  async subscribe(email) {
    // Uses the secret key so the table needs no public insert policy.
    const { error } = await adminSupabase().from("newsletter_subscribers").upsert({ email: email.toLowerCase() });
    return error ? fail(error) : ok;
  },

  async createSubmission(input, photos) {
    const uid = await userId();
    if (!uid) return { ok: false, error: "Please sign in so we can reply to you." };
    try {
      const paths = await Promise.all(photos.map((f) => upload("submissions", uid, f)));
      const supabase = await serverSupabase();
      const { error } = await supabase.from("submissions").insert({
        user_id: uid,
        name: input.name,
        email: input.email,
        phone: input.phone,
        brand: input.brand,
        model: input.model,
        size: input.size,
        condition: input.condition,
        asking_price: input.askingPrice,
        notes: input.notes,
        photos: paths,
      });
      return error ? fail(error) : ok;
    } catch (e) {
      return fail(e as Error);
    }
  },

  async getViewer() {
    const supabase = await serverSupabase();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return null;
    const { data: row } = await supabase.from("profiles").select("*").eq("id", data.user.id).maybeSingle();
    const p = row as ProfileRow | null;
    return {
      id: data.user.id,
      email: p?.email || data.user.email || "",
      fullName: p?.full_name ?? "",
      phone: p?.phone ?? "",
      role: p?.role ?? "customer",
      blocked: p?.blocked ?? false,
      auctionTermsAcceptedAt: p?.auction_terms_accepted_at ?? null,
      address: p?.address ?? null,
    };
  },

  async signOut() {
    const supabase = await serverSupabase();
    await supabase.auth.signOut();
  },

  async updateProfile(input) {
    const uid = await userId();
    if (!uid) return { ok: false, error: "Please sign in." };
    const supabase = await serverSupabase();
    const { error } = await supabase.from("profiles").update({ full_name: input.fullName, phone: input.phone, address: input.address }).eq("id", uid);
    return error ? fail(error) : ok;
  },

  async acceptAuctionTerms() {
    const supabase = await serverSupabase();
    const { error } = await supabase.rpc("accept_auction_terms");
    return error ? fail(error) : ok;
  },

  async myTopBid(auctionId) {
    const uid = await userId();
    if (!uid) return null;
    const supabase = await serverSupabase();
    const { data } = await supabase.from("bids").select("amount").eq("auction_id", auctionId).eq("bidder_id", uid).order("amount", { ascending: false }).limit(1).maybeSingle();
    return (data as { amount: number } | null)?.amount ?? null;
  },

  async listMyBids() {
    const uid = await userId();
    if (!uid) return [];
    const supabase = await serverSupabase();
    const mine = rows<{ auction_id: string; amount: number }>(await supabase.from("bids").select("auction_id, amount").eq("bidder_id", uid));
    const top = new Map<string, number>();
    for (const b of mine) top.set(b.auction_id, Math.max(top.get(b.auction_id) ?? 0, b.amount));
    if (!top.size) return [];
    const auctions = rows<AuctionRow>(await supabase.from("auctions").select(AUCTION).in("id", [...top.keys()])).map(toAuction);
    return auctions.map((auction) => {
      const myTopBid = top.get(auction.id) ?? 0;
      return { auction, myTopBid, winning: myTopBid === auction.currentPrice };
    });
  },

  async listMyOrders() {
    const uid = await userId();
    if (!uid) return [];
    const supabase = await serverSupabase();
    return rows<OrderRow>(await supabase.from("orders").select("*, order_items(*)").eq("user_id", uid).order("created_at", { ascending: false })).map(toOrder);
  },

  async getOrder(id) {
    const supabase = await serverSupabase();
    const { data } = await supabase.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
    if (!data) return null;
    const order = toOrder(data as OrderRow);
    if (order.paymentProof) order.paymentProof = await signedUrl("payment-proofs", order.paymentProof);
    return order;
  },

  async watchlistIds() {
    const uid = await userId();
    if (!uid) return [];
    const supabase = await serverSupabase();
    return rows<{ product_id: string }>(await supabase.from("watchlist").select("product_id").eq("user_id", uid)).map((w) => w.product_id);
  },

  async listWatchlist() {
    const ids = await this.watchlistIds();
    if (!ids.length) return [];
    const supabase = await serverSupabase();
    const products = rows<ProductRow>(await supabase.from("products").select(PRODUCT).in("id", ids).in("status", ["live", "reserved", "sold"])).map(toProduct);
    return withAuctions(products);
  },

  async toggleWatch(productId) {
    const uid = await userId();
    if (!uid) return { ok: false, error: "Sign in to keep a watchlist." };
    const supabase = await serverSupabase();
    const { data } = await supabase.from("watchlist").delete().eq("user_id", uid).eq("product_id", productId).select();
    if (data?.length) return { ok: true, data: { watching: false } };
    const { error } = await supabase.from("watchlist").insert({ user_id: uid, product_id: productId });
    return error ? fail(error) : { ok: true, data: { watching: true } };
  },

  async listNotifications() {
    const uid = await userId();
    if (!uid) return [];
    const supabase = await serverSupabase();
    const list = rows<{ id: string; type: AppNotification["type"]; title: string; body: string; href: string | null; read_at: string | null; created_at: string }>(
      await supabase.from("notifications").select("*").eq("user_id", uid).order("created_at", { ascending: false }).limit(30),
    );
    return list.map((n) => ({ id: n.id, type: n.type, title: n.title, body: n.body, href: n.href, readAt: n.read_at, createdAt: n.created_at }));
  },

  async markNotificationsRead() {
    const supabase = await serverSupabase();
    await supabase.rpc("mark_notifications_read");
  },

  async placeBid(auctionId, amount) {
    const supabase = await serverSupabase();
    const { error } = await supabase.rpc("place_bid", { p_auction_id: auctionId, p_amount: amount });
    return error ? fail(error) : ok;
  },

  async buyNowAuction(auctionId) {
    const supabase = await serverSupabase();
    const { data, error } = await supabase.rpc("buy_now_auction", { p_auction_id: auctionId });
    return error ? fail(error) : { ok: true, data: { orderId: data as string } };
  },

  async createOrder(input) {
    const supabase = await serverSupabase();
    const { data, error } = await supabase.rpc("create_order", {
      p_product_ids: input.productIds,
      p_email: input.email,
      p_address: input.address,
      p_payment_method: input.paymentMethod,
    });
    return error ? fail(error) : { ok: true, data: { orderId: data as string } };
  },

  async submitPaymentProof(orderId, file) {
    const uid = await userId();
    if (!uid) return { ok: false, error: "Please sign in." };
    try {
      const path = await upload("payment-proofs", uid, file);
      const supabase = await serverSupabase();
      const { error } = await supabase.rpc("submit_payment_proof", { p_order_id: orderId, p_path: path });
      return error ? fail(error) : ok;
    } catch (e) {
      return fail(e as Error);
    }
  },

  // ---- Admin ----

  async adminStats() {
    const supabase = await serverSupabase();
    const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
    const [paid, awaiting, toShip, auctions, subs] = await Promise.all([
      supabase.from("orders").select("total").not("payment_received_at", "is", null).gte("created_at", since),
      supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "awaiting_payment"),
      supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "paid"),
      supabase.from("auctions").select("starts_at, ends_at, status").eq("status", "active"),
      supabase.from("submissions").select("id", { count: "exact", head: true }).eq("status", "new"),
    ]);
    return {
      revenue30d: rows<{ total: number }>(paid).reduce((s, o) => s + o.total, 0),
      ordersAwaitingPayment: awaiting.count ?? 0,
      ordersToShip: toShip.count ?? 0,
      liveAuctions: rows<Pick<Auction, "status"> & { starts_at: string; ends_at: string }>(auctions).filter(
        (a) => auctionPhase({ status: a.status, startsAt: a.starts_at, endsAt: a.ends_at }) === "live",
      ).length,
      pendingSubmissions: subs.count ?? 0,
    };
  },

  async adminListProducts() {
    const supabase = await serverSupabase();
    return rows<ProductRow>(await supabase.from("products").select(PRODUCT).order("sort_order").order("created_at", { ascending: false })).map(toProduct);
  },

  async adminGetProduct(id) {
    const supabase = await serverSupabase();
    const { data } = await supabase.from("products").select(PRODUCT).eq("id", id).maybeSingle();
    return data ? toProduct(data as ProductRow) : null;
  },

  async adminSaveProduct(input, id) {
    const supabase = await serverSupabase();
    const row = {
      brand: input.brand,
      model: input.model,
      colorway: input.colorway,
      size_eu: input.sizeEu,
      size_uk: input.sizeUk,
      size_us: input.sizeUs,
      condition: input.condition,
      condition_notes: input.conditionNotes,
      authenticity: input.authenticity,
      description: input.description,
      story: input.story,
      release_year: input.releaseYear,
      sale_type: input.saleType,
      price: input.price,
      status: input.status,
      featured: input.featured,
    };
    let productId = id;
    if (productId) {
      const { error } = await supabase.from("products").update(row).eq("id", productId);
      if (error) return fail(error);
    } else {
      const base = slugify(`${input.brand} ${input.model} ${input.colorway}`);
      const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).like("slug", `${base}%`);
      const { data, error } = await supabase
        .from("products")
        .insert({ ...row, slug: count ? `${base}-${count + 1}` : base })
        .select("id")
        .single();
      if (error || !data) return fail(error);
      productId = (data as { id: string }).id;
    }
    // Images are replaced as a set, in the order shown in the editor.
    const { error: delError } = await supabase.from("product_images").delete().eq("product_id", productId);
    if (delError) return fail(delError);
    if (input.images.length) {
      const { error } = await supabase.from("product_images").insert(
        input.images.map((img, position) => ({
          product_id: productId,
          public_id: img.src,
          alt: img.alt || `${input.brand} ${input.model} ${input.colorway}`,
          position,
          is_spin_frame: img.isSpinFrame,
        })),
      );
      if (error) return fail(error);
    }
    return { ok: true, data: { id: productId } };
  },

  async adminListAuctions() {
    const supabase = await serverSupabase();
    const list = rows<AuctionRow>(await supabase.from("auctions").select(`${AUCTION}, auction_reserves(reserve_price)`).order("created_at", { ascending: false }));
    return list.map((a): AdminAuction => ({ ...toAuction(a), reservePrice: a.auction_reserves?.reserve_price ?? null }));
  },

  async adminGetAuction(id) {
    const supabase = await serverSupabase();
    const { data } = await supabase.from("auctions").select(`${AUCTION}, auction_reserves(reserve_price)`).eq("id", id).maybeSingle();
    if (!data) return null;
    const a = data as AuctionRow;
    const bids = rows<{ id: string; amount: number; alias: string; created_at: string; profiles: { email: string } | null }>(
      await supabase.from("bids").select("id, amount, alias, created_at, profiles(email)").eq("auction_id", id).order("amount", { ascending: false }),
    );
    return {
      auction: { ...toAuction(a), reservePrice: a.auction_reserves?.reserve_price ?? null },
      bids: bids.map((b) => ({ id: b.id, amount: b.amount, alias: b.alias, createdAt: b.created_at, bidderEmail: b.profiles?.email ?? "" })),
    };
  },

  async adminCreateAuction(input) {
    const supabase = await serverSupabase();
    const { data, error } = await supabase.rpc("admin_create_auction", {
      p_product_id: input.productId,
      p_start_price: input.startPrice,
      p_reserve: input.reservePrice,
      p_min_increment: input.minIncrement,
      p_buy_now: input.buyNowPrice,
      p_starts_at: input.startsAt.toISOString(),
      p_ends_at: input.endsAt.toISOString(),
    });
    return error ? fail(error) : { ok: true, data: { id: data as string } };
  },

  async adminCancelAuction(id) {
    const supabase = await serverSupabase();
    const { data, error } = await supabase.from("auctions").update({ status: "cancelled" }).eq("id", id).eq("status", "active").select("id");
    if (error) return fail(error);
    return data?.length ? ok : { ok: false, error: "Only open auctions can be cancelled." };
  },

  async adminListOrders() {
    const supabase = await serverSupabase();
    const list = rows<OrderRow>(await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(200)).map(toOrder);
    return Promise.all(list.map(async (o) => (o.paymentProof ? { ...o, paymentProof: await signedUrl("payment-proofs", o.paymentProof) } : o)));
  },

  async adminUpdateOrder(id, change) {
    const supabase = await serverSupabase();
    const { error } = await supabase.rpc("admin_update_order", {
      p_order_id: id,
      p_status: change.status ?? null,
      p_payment_received: change.paymentReceived ?? null,
    });
    return error ? fail(error) : ok;
  },

  async adminListSubmissions() {
    const supabase = await serverSupabase();
    const list = rows<{
      id: string;
      name: string;
      email: string;
      phone: string;
      brand: string;
      model: string;
      size: string;
      condition: ConditionGrade;
      asking_price: number;
      notes: string;
      photos: string[];
      status: Submission["status"];
      created_at: string;
    }>(await supabase.from("submissions").select("*").order("created_at", { ascending: false }));
    return Promise.all(
      list.map(async (s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        phone: s.phone,
        brand: s.brand,
        model: s.model,
        size: s.size,
        condition: s.condition,
        askingPrice: s.asking_price,
        notes: s.notes,
        photos: await Promise.all(s.photos.map((p) => signedUrl("submissions", p))),
        status: s.status,
        createdAt: s.created_at,
      })),
    );
  },

  async adminUpdateSubmission(id, status) {
    const supabase = await serverSupabase();
    const { error } = await supabase.from("submissions").update({ status }).eq("id", id);
    return error ? fail(error) : ok;
  },

  async adminListUsers() {
    const supabase = await serverSupabase();
    return rows<ProfileRow>(await supabase.from("profiles").select("*").order("created_at", { ascending: false })).map((p) => ({
      id: p.id,
      email: p.email,
      fullName: p.full_name,
      phone: p.phone,
      role: p.role,
      blocked: p.blocked,
      createdAt: p.created_at,
    }));
  },

  async adminSetBlocked(userId, blocked) {
    const supabase = await serverSupabase();
    const { error } = await supabase.rpc("admin_set_blocked", { p_user: userId, p_blocked: blocked });
    return error ? fail(error) : ok;
  },

  async adminSaveSettings(input) {
    const supabase = await serverSupabase();
    const { error } = await supabase
      .from("settings")
      .update({
        store_name: input.storeName,
        currency: input.currency,
        shipping_fee: input.shippingFee,
        cod_enabled: input.codEnabled,
        cod_max: input.codMax,
        bank: input.bank,
        whatsapp: input.whatsapp,
        contact_email: input.contactEmail,
        announcement: input.announcement,
        soft_close_minutes: input.softCloseMinutes,
        default_increment: input.defaultIncrement,
        payment_window_hours: input.paymentWindowHours,
      })
      .eq("id", 1);
    return error ? fail(error) : ok;
  },
};

