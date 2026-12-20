import "server-only";
import { cookies } from "next/headers";
import { auctionPhase, buyNowAvailable, minimumNextBid } from "../auction";
import { productTitle, slugify } from "../format";
import { mockAliases, mockAuctionSeeds, mockProducts, mockSettings, mockUsers } from "../mock-data";
import type {
  AdminAuction,
  AppNotification,
  Auction,
  Order,
  Product,
  Settings,
  Submission,
  Viewer,
} from "../types";
import { applyFilters } from "./filters";
import type { DataSource, ShopItem } from "./source";

// Demo mode keeps everything in server memory. It resets when the server restarts.

export const DEMO_COOKIE = "wa_demo_user";

interface MockBid {
  id: string;
  amount: number;
  alias: string;
  bidderId: string;
  createdAt: string;
}

interface MockAuction {
  id: string;
  productId: string;
  startPrice: number;
  minIncrement: number;
  reserve: number | null;
  buyNowPrice: number | null;
  startsAt: string;
  endsAt: string;
  status: Auction["status"];
  bids: MockBid[];
  nextRivalAt: number;
  endingSoonSent: boolean;
}

interface Store {
  products: Product[];
  auctions: MockAuction[];
  orders: Order[];
  notifications: (AppNotification & { userId: string })[];
  submissions: Submission[];
  watch: Set<string>; // `${userId}:${productId}`
  users: Viewer[];
  blocked: Set<string>;
  subscribers: Set<string>;
  settings: Settings;
  seq: number;
}

const RIVAL = "rival";
const MINUTE = 60_000;

function seed(): Store {
  const now = Date.now();
  const auctions = mockAuctionSeeds.map((s): MockAuction => {
    const startsAt = now + s.startsIn;
    const span = Math.max(now - startsAt, 0);
    return {
      id: s.id,
      productId: s.productId,
      startPrice: s.startPrice,
      minIncrement: s.minIncrement,
      reserve: s.reserve,
      buyNowPrice: s.buyNowPrice,
      startsAt: new Date(startsAt).toISOString(),
      endsAt: new Date(now + s.endsIn).toISOString(),
      status: s.endsIn < 0 ? "ended" : "active",
      bids: s.bids.map((amount, i) => ({
        id: `${s.id}-b${i}`,
        amount,
        alias: mockAliases[(i * 3 + s.id.length) % mockAliases.length],
        bidderId: RIVAL,
        createdAt: new Date(startsAt + ((i + 1) / (s.bids.length + 1)) * Math.min(span, Math.abs(s.endsIn - s.startsIn))).toISOString(),
      })),
      nextRivalAt: now + 50_000,
      endingSoonSent: false,
    };
  });
  return {
    products: mockProducts(now),
    auctions,
    orders: [],
    notifications: [],
    submissions: [
      {
        id: "s1",
        name: "Hamza R.",
        email: "hamza@example.com",
        phone: "+92 321 0000000",
        brand: "Nike",
        model: "Air Force 1 '07 Low",
        size: "UK 9",
        condition: "excellent",
        askingPrice: 22000,
        notes: "Worn twice, box included.",
        photos: [],
        status: "new",
        createdAt: new Date(now - 3 * 3_600_000).toISOString(),
      },
    ],
    watch: new Set(),
    users: [structuredClone(mockUsers.shopper), structuredClone(mockUsers.admin)],
    blocked: new Set(),
    subscribers: new Set(),
    settings: structuredClone(mockSettings),
    seq: 1040,
  };
}

const memory = globalThis as unknown as { __wearagain?: Store };
function db(): Store {
  memory.__wearagain ??= seed();
  tick(memory.__wearagain);
  return memory.__wearagain;
}

function id(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function notify(s: Store, userId: string, n: Pick<AppNotification, "type" | "title" | "body" | "href">) {
  s.notifications.unshift({ ...n, id: id("n"), userId, readAt: null, createdAt: new Date().toISOString() });
}

// Simulated rival bidders and the closing job, run lazily on every read.
function tick(s: Store) {
  const now = Date.now();
  for (const a of s.auctions) {
    if (a.status !== "active") continue;
    const phase = auctionPhase(a, now);
    if (phase === "live" && now >= a.nextRivalAt) {
      const top = a.bids.at(-1);
      const cap = (a.reserve ?? a.startPrice * 1.6) * 1.05;
      if ((top?.amount ?? 0) < cap && top?.bidderId !== RIVAL) {
        addBid(s, a, minimumNextBid(view(a)), RIVAL, mockAliases[Math.floor(Math.random() * mockAliases.length)]);
      }
      a.nextRivalAt = now + 60_000 + Math.random() * 90_000;
    }
    if (phase === "live" && !a.endingSoonSent && Date.parse(a.endsAt) - now < 15 * MINUTE) {
      a.endingSoonSent = true;
      const product = s.products.find((p) => p.id === a.productId);
      for (const key of s.watch) {
        const [userId, productId] = key.split(":");
        if (productId === a.productId && product) {
          notify(s, userId, {
            type: "ending_soon",
            title: "Ending soon",
            body: `${productTitle(product)} closes in under 15 minutes.`,
            href: `/shop/${product.slug}`,
          });
        }
      }
    }
    if (phase === "ended") closeAuction(s, a);
  }
}

function addBid(s: Store, a: MockAuction, amount: number, bidderId: string, alias: string) {
  const previous = a.bids.at(-1);
  a.bids.push({ id: id("b"), amount, alias, bidderId, createdAt: new Date().toISOString() });
  // Soft close: a bid in the final minutes pushes the end back.
  const window = s.settings.softCloseMinutes * MINUTE;
  if (Date.parse(a.endsAt) - Date.now() < window) a.endsAt = new Date(Date.now() + window).toISOString();
  const product = s.products.find((p) => p.id === a.productId);
  if (previous && previous.bidderId !== RIVAL && previous.bidderId !== bidderId && product) {
    notify(s, previous.bidderId, {
      type: "outbid",
      title: "You've been outbid",
      body: `A higher bid was placed on ${productTitle(product)}.`,
      href: `/shop/${product.slug}`,
    });
  }
}

function closeAuction(s: Store, a: MockAuction) {
  a.status = "ended";
  const top = a.bids.at(-1);
  const product = s.products.find((p) => p.id === a.productId);
  if (!product) return;
  const reserveMet = top && (a.reserve === null || top.amount >= a.reserve);
  if (!top || !reserveMet) return;
  product.status = "sold";
  if (top.bidderId === RIVAL) return;
  const order = makeOrder(s, top.bidderId, [product], top.amount, "bank_transfer", a.id);
  notify(s, top.bidderId, {
    type: "won",
    title: "You won",
    body: `${productTitle(product)} is yours. Complete payment within ${s.settings.paymentWindowHours} hours.`,
    href: `/order/${order.id}`,
  });
  const losers = new Set(a.bids.map((b) => b.bidderId).filter((b) => b !== RIVAL && b !== top.bidderId));
  for (const userId of losers) {
    notify(s, userId, { type: "outbid", title: "Auction closed", body: `${productTitle(product)} sold to another bidder.`, href: `/shop/${product.slug}` });
  }
}

function makeOrder(
  s: Store,
  userId: string,
  products: Product[],
  subtotal: number,
  paymentMethod: Order["paymentMethod"],
  auctionId: string | null,
  address?: Order["address"],
  email?: string,
): Order {
  const user = s.users.find((u) => u.id === userId);
  const shippingFee = s.settings.shippingFee;
  const order: Order = {
    id: id("o"),
    number: `WA-${++s.seq}`,
    userId,
    email: email ?? user?.email ?? "",
    status: "awaiting_payment",
    paymentMethod,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    address: address ?? user?.address ?? emptyAddress(user),
    paymentProof: null,
    paymentDueAt: auctionId ? new Date(Date.now() + s.settings.paymentWindowHours * 3_600_000).toISOString() : null,
    paymentReceivedAt: null,
    auctionId,
    createdAt: new Date().toISOString(),
    items: products.map((p) => ({
      productId: p.id,
      title: `${productTitle(p)} ${p.colorway}`,
      size: `EU ${p.sizeEu}`,
      price: p.price ?? subtotal,
      image: p.images[0]?.src ?? null,
    })),
  };
  s.orders.unshift(order);
  return order;
}

function emptyAddress(user?: Viewer): Order["address"] {
  return { fullName: user?.fullName ?? "", phone: user?.phone ?? "", line1: "", line2: "", city: "", province: "", postalCode: "" };
}

function view(a: MockAuction): Omit<Auction, "product"> {
  const top = a.bids.at(-1);
  return {
    id: a.id,
    productId: a.productId,
    startPrice: a.startPrice,
    minIncrement: a.minIncrement,
    buyNowPrice: a.buyNowPrice,
    startsAt: a.startsAt,
    endsAt: a.endsAt,
    status: a.status,
    currentPrice: top?.amount ?? null,
    bidCount: a.bids.length,
    hasReserve: a.reserve !== null,
    reserveMet: a.reserve === null ? true : (top?.amount ?? 0) >= a.reserve,
    leaderAlias: top?.alias ?? null,
  };
}

function hydrate(s: Store, a: MockAuction): Auction | null {
  const product = s.products.find((p) => p.id === a.productId);
  return product ? { ...view(a), product } : null;
}

function auctionFor(s: Store, productId: string): Auction | null {
  const a = s.auctions.filter((x) => x.productId === productId && x.status !== "cancelled").at(-1);
  return a ? hydrate(s, a) : null;
}

function item(s: Store, product: Product): ShopItem {
  return { product, auction: product.saleType === "auction" ? auctionFor(s, product.id) : null };
}

async function currentUser(): Promise<Viewer | null> {
  const role = (await cookies()).get(DEMO_COOKIE)?.value;
  if (role !== "shopper" && role !== "admin") return null;
  const user = db().users.find((u) => u.id === mockUsers[role].id) ?? null;
  return user ? { ...user, blocked: db().blocked.has(user.id) } : null;
}

async function requireUser(): Promise<Viewer> {
  const user = await currentUser();
  if (!user) throw new Error("Please sign in first.");
  return user;
}

function fail(error: string): { ok: false; error: string } {
  return { ok: false, error };
}

const ok = { ok: true, data: undefined } as const;

function isPublic(p: Product): boolean {
  return p.status !== "draft" && p.status !== "archived";
}

export const mock: DataSource = {
  async getSettings() {
    return db().settings;
  },

  async listProducts(filters) {
    const s = db();
    const items = s.products
      .filter((p) => p.status === "live")
      .map((p) => item(s, p))
      .filter((i) => i.product.saleType === "buy_now" || (i.auction && auctionPhase(i.auction) !== "ended"));
    return applyFilters(items, filters);
  },

  async getProductBySlug(slug) {
    const s = db();
    const p = s.products.find((x) => x.slug === slug && isPublic(x));
    return p ? item(s, p) : null;
  },

  async getProductsByIds(ids) {
    return db().products.filter((p) => ids.includes(p.id));
  },

  async listRelated(product, limit) {
    const s = db();
    return s.products
      .filter((p) => p.id !== product.id && p.status === "live")
      .sort((a, b) => Number(b.brand === product.brand) - Number(a.brand === product.brand))
      .slice(0, limit)
      .map((p) => item(s, p));
  },

  async listAuctions() {
    const s = db();
    return s.auctions
      .filter((a) => a.status !== "cancelled")
      .map((a) => hydrate(s, a))
      .filter((a): a is Auction => a !== null && isPublic(a.product));
  },

  async getAuction(auctionId) {
    const s = db();
    const a = s.auctions.find((x) => x.id === auctionId);
    return a ? hydrate(s, a) : null;
  },

  async listBids(auctionId, limit) {
    const a = db().auctions.find((x) => x.id === auctionId);
    return (a?.bids ?? [])
      .slice()
      .reverse()
      .slice(0, limit)
      .map(({ id: bidId, amount, alias, createdAt }) => ({ id: bidId, amount, alias, createdAt }));
  },

  async subscribe(email) {
    db().subscribers.add(email.toLowerCase());
    return ok;
  },

  async createSubmission(input, photos) {
    const s = db();
    s.submissions.unshift({
      ...input,
      id: id("s"),
      photos: photos.map((f) => f.name), // demo mode does not store files
      status: "new",
      createdAt: new Date().toISOString(),
    });
    return ok;
  },

  getViewer: currentUser,

  async signOut() {
    (await cookies()).delete(DEMO_COOKIE);
  },

  async updateProfile(input) {
    const user = await requireUser();
    const stored = db().users.find((u) => u.id === user.id);
    if (stored) Object.assign(stored, { fullName: input.fullName, phone: input.phone, address: input.address });
    return ok;
  },

  async acceptAuctionTerms() {
    const user = await requireUser();
    const stored = db().users.find((u) => u.id === user.id);
    if (stored) stored.auctionTermsAcceptedAt = new Date().toISOString();
    return ok;
  },

  async myTopBid(auctionId) {
    const user = await currentUser();
    const a = db().auctions.find((x) => x.id === auctionId);
    if (!user || !a) return null;
    const mine = a.bids.filter((b) => b.bidderId === user.id).map((b) => b.amount);
    return mine.length ? Math.max(...mine) : null;
  },

  async listMyBids() {
    const user = await currentUser();
    if (!user) return [];
    const s = db();
    return s.auctions.flatMap((a) => {
      const mine = a.bids.filter((b) => b.bidderId === user.id);
      const auction = hydrate(s, a);
      if (!mine.length || !auction) return [];
      const myTopBid = Math.max(...mine.map((b) => b.amount));
      return [{ auction, myTopBid, winning: a.bids.at(-1)?.bidderId === user.id }];
    });
  },

  async listMyOrders() {
    const user = await currentUser();
    return user ? db().orders.filter((o) => o.userId === user.id) : [];
  },

  async getOrder(orderId) {
    const user = await currentUser();
    const order = db().orders.find((o) => o.id === orderId);
    if (!user || !order) return null;
    return order.userId === user.id || user.role === "admin" ? order : null;
  },

  async watchlistIds() {
    const user = await currentUser();
    if (!user) return [];
    return [...db().watch].filter((k) => k.startsWith(`${user.id}:`)).map((k) => k.split(":")[1]);
  },

  async listWatchlist() {
    const ids = await this.watchlistIds();
    const s = db();
    return s.products.filter((p) => ids.includes(p.id) && isPublic(p)).map((p) => item(s, p));
  },

  async toggleWatch(productId) {
    const user = await requireUser();
    const key = `${user.id}:${productId}`;
    const watch = db().watch;
    const watching = !watch.has(key);
    if (watching) watch.add(key);
    else watch.delete(key);
    return { ok: true, data: { watching } };
  },

  async listNotifications() {
    const user = await currentUser();
    return user ? db().notifications.filter((n) => n.userId === user.id).slice(0, 30) : [];
  },

  async markNotificationsRead() {
    const user = await currentUser();
    if (!user) return;
    const now = new Date().toISOString();
    for (const n of db().notifications) if (n.userId === user.id && !n.readAt) n.readAt = now;
  },

  // Mirrors place_bid() in the database. Synchronous, so no two bids interleave.
  async placeBid(auctionId, amount) {
    const user = await currentUser();
    if (!user) return fail("Please sign in to bid.");
    const s = db();
    const a = s.auctions.find((x) => x.id === auctionId);
    if (!a) return fail("This auction no longer exists.");
    if (!user.fullName || !user.phone) return fail("Complete your name and phone number before bidding.");
    if (!user.auctionTermsAcceptedAt) return fail("Please accept the auction terms first.");
    if (s.blocked.has(user.id)) return fail("Bidding is not available on this account. Please contact us.");
    if (auctionPhase(a) !== "live") return fail("This auction is not open for bids.");
    const v = view(a);
    if (amount < minimumNextBid(v)) return fail("Someone bid first. Please enter at least the new minimum.");
    if (a.bids.at(-1)?.bidderId === user.id) return fail("You're already the highest bidder.");
    addBid(s, a, amount, user.id, "y•••u");
    a.nextRivalAt = Date.now() + 45_000 + Math.random() * 60_000;
    return ok;
  },

  async buyNowAuction(auctionId) {
    const user = await currentUser();
    if (!user) return fail("Please sign in first.");
    if (user.blocked) return fail("This account cannot buy auction lots. Please contact us.");
    const s = db();
    const a = s.auctions.find((x) => x.id === auctionId);
    const product = s.products.find((p) => p.id === a?.productId);
    if (!a || !product || auctionPhase(a) !== "live" || !buyNowAvailable(view(a)) || a.buyNowPrice === null) {
      return fail("Buy Now is no longer available on this pair.");
    }
    a.status = "ended";
    a.endsAt = new Date().toISOString();
    product.status = "reserved";
    const order = makeOrder(s, user.id, [product], a.buyNowPrice, "bank_transfer", a.id);
    return { ok: true, data: { orderId: order.id } };
  },

  // Mirrors create_order() in the database: all pairs or none.
  async createOrder(input) {
    const user = await currentUser();
    if (!user) return fail("Please sign in to check out.");
    const s = db();
    const products = input.productIds.map((pid) => s.products.find((p) => p.id === pid));
    if (products.some((p) => !p || p.status !== "live" || p.saleType !== "buy_now")) {
      return fail("Just sold. One of the pairs in your bag has found a new home.");
    }
    const list = products as Product[];
    const subtotal = list.reduce((sum, p) => sum + (p.price ?? 0), 0);
    if (input.paymentMethod === "cod" && (!s.settings.codEnabled || subtotal + s.settings.shippingFee > s.settings.codMax)) {
      return fail("Cash on Delivery isn't available for this order. Please choose bank transfer.");
    }
    for (const p of list) p.status = "reserved";
    const order = makeOrder(s, user.id, list, subtotal, input.paymentMethod, null, input.address, input.email);
    return { ok: true, data: { orderId: order.id } };
  },

  async submitPaymentProof(orderId, file) {
    const order = await this.getOrder(orderId);
    if (!order) return fail("Order not found.");
    order.paymentProof = file.name; // demo mode does not store files
    return ok;
  },

  // Admin
  async adminStats() {
    const s = db();
    const since = Date.now() - 30 * 86_400_000;
    return {
      revenue30d: s.orders
        .filter((o) => o.paymentReceivedAt && Date.parse(o.createdAt) > since)
        .reduce((sum, o) => sum + o.total, 0),
      ordersAwaitingPayment: s.orders.filter((o) => o.status === "awaiting_payment").length,
      ordersToShip: s.orders.filter((o) => o.status === "paid").length,
      liveAuctions: s.auctions.filter((a) => auctionPhase(a) === "live").length,
      pendingSubmissions: s.submissions.filter((x) => x.status === "new").length,
    };
  },

  async adminListProducts() {
    return [...db().products].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  async adminGetProduct(productId) {
    return db().products.find((p) => p.id === productId) ?? null;
  },

  async adminSaveProduct(input, productId) {
    const s = db();
    const images = input.images.map((img, position) => ({
      id: id("img"),
      src: img.src,
      alt: img.alt || `${input.brand} ${input.model} ${input.colorway}`,
      position,
      isSpinFrame: img.isSpinFrame,
    }));
    const existing = productId ? s.products.find((p) => p.id === productId) : null;
    if (existing) {
      Object.assign(existing, { ...input, images });
      return { ok: true, data: { id: existing.id } };
    }
    let slug = slugify(`${input.brand} ${input.model} ${input.colorway}`);
    if (s.products.some((p) => p.slug === slug)) slug = `${slug}-${s.products.length + 1}`;
    const product: Product = {
      ...input,
      id: id("p"),
      slug,
      sortOrder: s.products.length,
      createdAt: new Date().toISOString(),
      images,
    };
    s.products.push(product);
    return { ok: true, data: { id: product.id } };
  },

  async adminListAuctions() {
    const s = db();
    return s.auctions
      .map((a) => {
        const h = hydrate(s, a);
        return h ? { ...h, reservePrice: a.reserve } : null;
      })
      .filter((a): a is AdminAuction => a !== null)
      .reverse();
  },

  async adminGetAuction(auctionId) {
    const s = db();
    const a = s.auctions.find((x) => x.id === auctionId);
    const h = a && hydrate(s, a);
    if (!a || !h) return null;
    return {
      auction: { ...h, reservePrice: a.reserve },
      bids: a.bids
        .slice()
        .reverse()
        .map((b) => ({
          id: b.id,
          amount: b.amount,
          alias: b.alias,
          createdAt: b.createdAt,
          bidderEmail: s.users.find((u) => u.id === b.bidderId)?.email ?? "simulated bidder",
        })),
    };
  },

  async adminCreateAuction(input) {
    const s = db();
    const product = s.products.find((p) => p.id === input.productId);
    if (!product) return fail("Product not found.");
    if (s.auctions.some((a) => a.productId === product.id && a.status === "active")) {
      return fail("This product already has an open auction.");
    }
    const auction: MockAuction = {
      id: id("a"),
      productId: product.id,
      startPrice: input.startPrice,
      minIncrement: input.minIncrement,
      reserve: input.reservePrice,
      buyNowPrice: input.buyNowPrice,
      startsAt: input.startsAt.toISOString(),
      endsAt: input.endsAt.toISOString(),
      status: "active",
      bids: [],
      nextRivalAt: Date.now() + 90_000,
      endingSoonSent: false,
    };
    s.auctions.push(auction);
    Object.assign(product, { saleType: "auction", status: "live" });
    return { ok: true, data: { id: auction.id } };
  },

  async adminCancelAuction(auctionId) {
    const a = db().auctions.find((x) => x.id === auctionId);
    if (!a || a.status !== "active") return fail("Only open auctions can be cancelled.");
    a.status = "cancelled";
    return ok;
  },

  async adminListOrders() {
    return db().orders;
  },

  async adminUpdateOrder(orderId, change) {
    const s = db();
    const order = s.orders.find((o) => o.id === orderId);
    if (!order) return fail("Order not found.");
    if (change.status) {
      order.status = change.status;
      for (const it of order.items) {
        const p = s.products.find((x) => x.id === it.productId);
        if (p) p.status = change.status === "cancelled" ? "live" : change.status === "awaiting_payment" ? "reserved" : "sold";
      }
    }
    if (change.paymentReceived !== undefined) {
      order.paymentReceivedAt = change.paymentReceived ? new Date().toISOString() : null;
      if (change.paymentReceived && order.status === "awaiting_payment") order.status = "paid";
    }
    return ok;
  },

  async adminListSubmissions() {
    return db().submissions;
  },

  async adminUpdateSubmission(submissionId, status) {
    const sub = db().submissions.find((x) => x.id === submissionId);
    if (!sub) return fail("Submission not found.");
    sub.status = status;
    return ok;
  },

  async adminListUsers() {
    const s = db();
    return s.users.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      phone: u.phone,
      role: u.role,
      blocked: s.blocked.has(u.id),
      createdAt: new Date(Date.now() - 30 * 86_400_000).toISOString(),
    }));
  },

  async adminSetBlocked(userId, blocked) {
    const set = db().blocked;
    if (blocked) set.add(userId);
    else set.delete(userId);
    return ok;
  },

  async adminSaveSettings(input) {
    db().settings = input;
    return ok;
  },
};
