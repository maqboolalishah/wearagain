// Demo catalogue. supabase/seed.sql contains the same pairs for a fresh live database.
import type { ConditionGrade, Product, SaleType, Settings, Viewer } from "./types";

interface Seed {
  slug: string;
  brand: string;
  model: string;
  colorway: string;
  size: [eu: string, uk: string, us: string];
  condition: ConditionGrade;
  conditionNotes: string;
  description: string;
  story: string;
  releaseYear: number | null;
  saleType: SaleType;
  price: number | null;
  featured?: boolean;
  status?: Product["status"];
  photos: number; // /public/demo/<slug>-1.jpg … -N.jpg (the last one is a close-up)
}

// Placeholder photos from Unsplash (free licence); credits in public/demo/CREDITS.md.
const seeds: Seed[] = [
  {
    slug: "nike-air-max-1-white-total-orange",
    brand: "Nike",
    model: "Air Max 1",
    colorway: "White / Total Orange",
    size: ["42.5", "8", "9"],
    condition: "excellent",
    conditionNotes: "Light creasing across the toe box. Visible Air unit clear and firm. Outsole tread at roughly 85%.",
    description: "The 1987 runner that put Air on show, in a clean white upper with a sunset fade.",
    story: "From a Lahore student who rotated it with two other pairs. Deep cleaned, laces washed, insoles refreshed.",
    releaseYear: 2020,
    saleType: "buy_now",
    price: 8500,
    featured: true,
    photos: 3,
  },
  {
    slug: "nike-air-force-1-high-triple-white",
    brand: "Nike",
    model: "Air Force 1 High '07",
    colorway: "Triple White",
    size: ["43", "8.5", "9.5"],
    condition: "very_good",
    conditionNotes: "Toe creasing on both pairs, leather cleaned and conditioned. Ankle strap Velcro grips firmly.",
    description: "The high-top original with its ankle strap. Full-grain leather that softens with every wear.",
    story: "Bought for a wedding season and kept indoors since. The leather has only got better.",
    releaseYear: 2021,
    saleType: "buy_now",
    price: 7500,
    photos: 2,
  },
  {
    slug: "adidas-superstar-white-black",
    brand: "adidas",
    model: "Superstar",
    colorway: "Cloud White / Core Black",
    size: ["42", "8", "8.5"],
    condition: "excellent",
    conditionNotes: "Shell toe free of scuffs. Stripes intact. Slight heel drag on the outsole.",
    description: "Shell toe, three stripes, herringbone sole. Fifty years on, still the cleanest sneaker in the room.",
    story: "A Karachi office pair, worn on Fridays. Whitened and re-laced before listing.",
    releaseYear: 2022,
    saleType: "buy_now",
    price: 5500,
    photos: 2,
  },
  {
    slug: "converse-chuck-taylor-all-star-hi-charcoal",
    brand: "Converse",
    model: "Chuck Taylor All Star Hi",
    colorway: "Charcoal",
    size: ["41", "7", "8"],
    condition: "very_good",
    conditionNotes: "Canvas faded softly, the way Chucks should. Rubber toe cap cleaned. No tears or sole separation.",
    description: "Washed charcoal canvas on the high-top everyone has owned at least once.",
    story: "Worn to college for a year. The canvas has that lived-in softness you cannot buy new.",
    releaseYear: 2020,
    saleType: "buy_now",
    price: 4000,
    photos: 2,
  },
  {
    slug: "nike-air-max-95-navy-pink",
    brand: "Nike",
    model: "Air Max 95",
    colorway: "Midnight Navy / Pink Foam",
    size: ["44", "9.5", "10"],
    condition: "excellent",
    conditionNotes: "Suede layers brushed. Forefoot and heel Air units intact. Minimal midsole wear.",
    description: "Layered panels inspired by the human body, with visible Air in the heel and forefoot.",
    story: "Consigned by a collector thinning out his shelf. Worn a handful of times in winter.",
    releaseYear: 2021,
    saleType: "buy_now",
    price: 9000,
    featured: true,
    photos: 2,
  },
  {
    slug: "puma-smash-v2-leather-white",
    brand: "PUMA",
    model: "Smash v2 Leather",
    colorway: "White",
    size: ["43", "9", "9.5"],
    condition: "like_new",
    conditionNotes: "Worn twice. Perforations clean, no creasing, outsole like new.",
    description: "A minimal leather court shoe with perforated sides. Goes with jeans, chinos and everything between.",
    story: "A gift that never quite fit its first owner. Barely out of the box.",
    releaseYear: 2023,
    saleType: "buy_now",
    price: 4500,
    photos: 2,
  },
  {
    slug: "air-jordan-1-mid-white-black-gym-red",
    brand: "Air Jordan",
    model: "1 Mid",
    colorway: "White / Black / Gym Red",
    size: ["42.5", "8", "9"],
    condition: "very_good",
    conditionNotes: "Light creasing at the toe. Wings logo crisp. Even heel wear on both outsoles.",
    description: "The 1 in its everyday mid cut, blocked in the colours that made it famous.",
    story: "Sold by a Rawalpindi sneakerhead upgrading to the high. Cleaned and deodorised in-house.",
    releaseYear: 2021,
    saleType: "buy_now",
    price: 9500,
    featured: true,
    photos: 2,
  },
  {
    slug: "nike-air-force-1-low-triple-white",
    brand: "Nike",
    model: "Air Force 1 Low '07",
    colorway: "Triple White",
    size: ["42", "7.5", "8.5"],
    condition: "good",
    conditionNotes: "Honest wear: toe creasing and some midsole marks, cleaned as far as they go. Plenty of life left.",
    description: "The low-top everyone reaches for. Crisp leather, chunky Air sole, endlessly easy.",
    story: "A daily pair from a Lahore barista. Well loved, carefully cleaned, priced to wear again.",
    releaseYear: 2020,
    saleType: "buy_now",
    price: 6500,
    photos: 2,
  },
  {
    slug: "leather-court-sneaker-white-sand",
    brand: "Handmade",
    model: "Leather Court Sneaker",
    colorway: "White / Sand",
    size: ["43", "8.5", "9.5"],
    condition: "excellent",
    conditionNotes: "Smooth leather clean, suede heel panel brushed. Stitched cup sole with even wear.",
    description: "A clean two-tone court shoe in smooth leather and sand suede, stitched by hand.",
    story: "Made by a small Sialkot workshop. Worn a few times and kept in its dust bag.",
    releaseYear: null,
    saleType: "buy_now",
    price: 4500,
    photos: 2,
  },
  {
    slug: "wingtip-oxford-cognac",
    brand: "Handmade",
    model: "Wingtip Oxford",
    colorway: "Cognac Brown",
    size: ["42", "8", "9"],
    condition: "very_good",
    conditionNotes: "Leather polished and fed. Minor creasing at the vamp. Leather sole with plenty of wear left.",
    description: "Full brogue in rich cognac calf. The shoe for weddings, Eid and every important day after.",
    story: "Worn to two family weddings, then retired to a shoe tree. Polished by hand before listing.",
    releaseYear: null,
    saleType: "buy_now",
    price: 6000,
    photos: 2,
  },
  {
    slug: "brogue-derby-boot-tan",
    brand: "Handmade",
    model: "Brogue Derby Boot",
    colorway: "Tan",
    size: ["43", "9", "10"],
    condition: "excellent",
    conditionNotes: "Light creasing at the flex point. Welt and stitching tight. Commando sole barely worn.",
    description: "A country brogue boot in tan calf on a chunky sole. Built for winters and made to last.",
    story: "Bought for a trip north that never happened. Worn around the house to break in, then sold.",
    releaseYear: null,
    saleType: "buy_now",
    price: 8000,
    featured: true,
    photos: 2,
  },
  {
    slug: "horsebit-loafer-chestnut",
    brand: "Handmade",
    model: "Horsebit Loafer",
    colorway: "Chestnut",
    size: ["42.5", "8", "9"],
    condition: "like_new",
    conditionNotes: "Worn once. Metal bit untarnished, leather glossy, soles near new.",
    description: "A slip-on loafer in burnished chestnut leather with a polished metal bit.",
    story: "A dinner pair, worn once. Its owner went back to sneakers.",
    releaseYear: null,
    saleType: "buy_now",
    price: 7000,
    photos: 2,
  },
  {
    slug: "suede-ankle-boot-camel",
    brand: "Handmade",
    model: "Suede Ankle Boot",
    colorway: "Camel",
    size: ["41", "7", "8"],
    condition: "very_good",
    conditionNotes: "Suede brushed and re-napped. Side zip runs smoothly. Light wear on the heel block.",
    description: "Soft camel suede with a side zip and stud detail. Easy with denim through the cold months.",
    story: "One winter in Islamabad, then outgrown. Brushed and protected before listing.",
    releaseYear: null,
    saleType: "buy_now",
    price: 5000,
    photos: 2,
  },
];

const DAY = 86_400_000;

export function mockProducts(now: number): Product[] {
  return seeds.map((s, i) => {
    const title = `${s.brand} ${s.model} ${s.colorway}`;
    return {
      id: `p${i + 1}`,
      slug: s.slug,
      brand: s.brand,
      model: s.model,
      colorway: s.colorway,
      sizeEu: s.size[0],
      sizeUk: s.size[1],
      sizeUs: s.size[2],
      condition: s.condition,
      conditionNotes: s.conditionNotes,
      authenticity: "verified",
      description: s.description,
      story: s.story,
      releaseYear: s.releaseYear,
      saleType: s.saleType,
      price: s.price,
      status: s.status ?? "live",
      featured: s.featured ?? false,
      sortOrder: i,
      createdAt: new Date(now - (i + 1) * DAY * 1.5).toISOString(),
      images: Array.from({ length: s.photos }, (_, n) => ({
        id: `p${i + 1}-img${n + 1}`,
        src: `/demo/${s.slug}-${n + 1}.jpg`,
        alt: `${title}, ${n === s.photos - 1 ? "close-up detail" : n === 0 ? "the pair" : "another angle"}`,
        position: n,
        isSpinFrame: false,
      })),
    };
  });
}

export interface MockAuctionSeed {
  id: string;
  productId: string;
  startPrice: number;
  minIncrement: number;
  reserve: number | null;
  buyNowPrice: number | null;
  startsIn: number; // ms from seed time (negative = already started)
  endsIn: number;
  bids: number[]; // historical bid amounts, ascending
}

export const mockAuctionSeeds: MockAuctionSeed[] = [
  {
    id: "a1",
    productId: "p1",
    startPrice: 120000,
    minIncrement: 5000,
    reserve: 200000,
    buyNowPrice: 320000,
    startsIn: -2 * DAY,
    endsIn: 107 * 60_000,
    bids: [120000, 130000, 140000, 150000, 165000, 175000, 185000],
  },
  {
    id: "a2",
    productId: "p7",
    startPrice: 40000,
    minIncrement: 2000,
    reserve: null,
    buyNowPrice: null,
    startsIn: -DAY,
    endsIn: 26 * 3_600_000,
    bids: [40000, 46000, 52000],
  },
  {
    id: "a3",
    productId: "p5",
    startPrice: 60000,
    minIncrement: 2500,
    reserve: 90000,
    buyNowPrice: 140000,
    startsIn: 2 * DAY,
    endsIn: 5 * DAY,
    bids: [],
  },
  {
    id: "a4",
    productId: "p10",
    startPrice: 200000,
    minIncrement: 10000,
    reserve: 300000,
    buyNowPrice: null,
    startsIn: -6 * DAY,
    endsIn: -2 * DAY,
    bids: [200000, 240000, 280000, 320000, 360000, 410000],
  },
];

export const mockAliases = ["s•••a", "h•••n", "m•••r", "z•••8", "a•••9", "k•••3", "r•••i", "f•••z"];

export const mockSettings: Settings = {
  storeName: "wearagain",
  currency: "PKR",
  shippingFee: 500,
  codEnabled: true,
  codMax: 60000,
  bank: {
    bankName: "Meezan Bank",
    accountTitle: "wearagain",
    accountNumber: "0000 0000 0000 0000",
    iban: "PK00 MEZN 0000 0000 0000 0000",
  },
  whatsapp: "+92 300 0000000",
  contactEmail: "hello@wearagain.example",
  announcement: "Thrift pairs from Rs 4,000. Nationwide delivery in 3 to 5 days.",
  softCloseMinutes: 2,
  defaultIncrement: 1000,
  paymentWindowHours: 48,
};

export const mockUsers: Record<"shopper" | "admin", Viewer> = {
  shopper: {
    id: "u-demo",
    email: "demo@wearagain.example",
    fullName: "Demo Shopper",
    phone: "+92 300 1234567",
    role: "customer",
    blocked: false,
    auctionTermsAcceptedAt: null,
    address: {
      fullName: "Demo Shopper",
      phone: "+92 300 1234567",
      line1: "House 12, Street 4",
      line2: "F-7/2",
      city: "Islamabad",
      province: "ICT",
      postalCode: "44000",
    },
  },
  admin: {
    id: "u-admin",
    email: "admin@wearagain.example",
    fullName: "Store Admin",
    phone: "+92 300 7654321",
    role: "admin",
    blocked: false,
    auctionTermsAcceptedAt: null,
    address: null,
  },
};
