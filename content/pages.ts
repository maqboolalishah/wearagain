// Copy for the information pages. Edit the text here; the layout stays the same.

export interface PageCopy {
  eyebrow: string;
  title: string;
  intro: string;
  // auction: only shown while bidding is switched on (config.auctionsEnabled).
  sections: { id?: string; heading: string; body: string[]; auction?: boolean }[];
}

export const pages = {
  about: {
    eyebrow: "About",
    title: "A small house for shoes worth keeping.",
    intro:
      "wearagain is a curated store for pre-owned shoes. We buy carefully, authenticate by hand, describe honestly and sell each pair once.",
    sections: [
      {
        heading: "Why we started",
        body: [
          "Good shoes are made to last longer than one owner's interest in them. Too many end up in cupboards, and too many buyers end up gambling on blurry photos and vague descriptions.",
          "We wanted the opposite: a place that treats a second-hand pair with the care of an auction house. Clear photographs, a written condition report and a name you can trust behind every sale.",
        ],
      },
      {
        heading: "How we choose",
        body: [
          "We start small and stay selective. Every pair is chosen for its quality, its condition or its story. Over time the Vault will hold rarer things: grails, limited releases and vintage pairs.",
        ],
      },
      {
        heading: "Simple prices",
        body: [
          "Every pair carries a fixed thrift price, starting from Rs 4,000: add to bag and check out.",
        ],
      },
    ],
  },
  authenticity: {
    eyebrow: "Authenticity",
    title: "Checked by hand. Guaranteed in writing.",
    intro: "Every pair is inspected before it is listed. If a pair we sell is ever shown not to be authentic, you get a full refund.",
    sections: [
      {
        heading: "What we check",
        body: [
          "Construction and stitching, materials and their texture, size and production labels, the insole and its print, the box and its label, and the small details each model is known for.",
          "Where a pair is rare or valuable, we compare it against verified retail references and, when needed, a second specialist opinion.",
        ],
      },
      {
        heading: "Condition grades",
        body: [
          "Deadstock: never worn, original box and tags. Like new: tried on or worn once. Excellent: lightly worn with minimal creasing. Very good: worn with care, light creasing and sole wear. Good: visible wear, honestly described.",
          "Every listing includes a written condition report naming any flaw we found.",
        ],
      },
      {
        heading: "Our guarantee",
        body: ["If a pair is not authentic, return it in the condition you received it and we refund the full amount including shipping."],
      },
    ],
  },
  faq: {
    eyebrow: "Help",
    title: "Frequently asked questions",
    intro: "Can't find what you need? Message us on WhatsApp and a person will reply.",
    sections: [
      { heading: "Are the shoes new?", body: ["Most pairs are pre-owned. Each listing shows its condition grade and a written report. Deadstock pairs are unworn."] },
      { heading: "How do I pay?", body: ["Cash on Delivery or bank transfer. For bank transfer, upload a screenshot of your payment on your order page and we confirm it by hand."] },
      { auction: true, heading: "How do auctions work?", body: ["Sign in, complete your name and phone number, accept the auction terms and place a bid. Bids are binding. A bid in the last two minutes extends the clock by two minutes, so there is always time to respond."] },
      { auction: true, heading: "What happens if I win?", body: ["You receive a notification and an order is created for you. Complete payment by bank transfer within 48 hours to secure the pair."] },
      { heading: "Can I sell my shoes to you?", body: ["Yes. Use the Sell to wearagain form with photos and details. We reply within two working days."] },
    ],
  },
  shippingReturns: {
    eyebrow: "Delivery",
    title: "Shipping and returns",
    intro: "Insured delivery nationwide, packed in our box with its condition report.",
    sections: [
      { heading: "Delivery", body: ["Orders ship within two working days of payment confirmation (or of order placement for Cash on Delivery) and arrive in three to five working days. You receive tracking details by message."] },
      { heading: "Returns", body: ["If a pair is not as described, tell us within 3 days of delivery and send it back unworn, in the condition you received it. We refund the full amount once it arrives.", "Because every pair is one of one and described in detail, we do not accept returns for change of mind or fit."] },
      { auction: true, heading: "Auction lots", body: ["Auction wins are final sales, except where the pair is not as described or not authentic."] },
    ],
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms of sale",
    intro: "These terms apply to every purchase on wearagain. Please read them before you buy.",
    sections: [
      { heading: "Orders", body: ["An order is confirmed when you place it. Every pair is one of a kind: if two orders arrive at the same moment, the first to complete is accepted and the other is cancelled with no charge."] },
      {
        id: "auctions",
        auction: true,
        heading: "Auction terms",
        body: [
          "Bids are binding. By placing a bid you agree to buy the pair at that price, plus shipping, if yours is the winning bid.",
          "A bid placed in the final two minutes extends the auction by two minutes. The auction ends when no new bid is placed within that window.",
          "A lot may carry a private reserve. If bidding does not reach it, the lot is not sold. The page shows whether the reserve has been met, never its amount.",
          "The winning bidder must pay within 48 hours. If payment is not received we may offer the pair to the next bidder and suspend bidding on the account.",
          "We may withdraw a lot or block an account from bidding at our discretion, for example in the case of suspected non-paying bidders.",
        ],
      },
      { heading: "Payment", body: ["We accept Cash on Delivery up to a set amount and bank transfer. Prices are shown in the store currency and include all taxes we are required to charge."] },
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy",
    intro: "We collect only what we need to sell and deliver your shoes, and we never sell your data.",
    sections: [
      { heading: "What we collect", body: ["Your email, name, phone number and delivery address; your orders, bids and watchlist; and photos you send us when selling."] },
      { heading: "How we use it", body: ["To process orders and auctions, deliver your shoes, contact you about your purchases and, if you join the list, send occasional news. You can unsubscribe at any time."] },
      { heading: "Who sees it", body: ["Bidders are shown to the public only as a masked alias. Our delivery partners receive your name, phone and address. Our service providers (hosting, database and image storage) process data on our behalf."] },
      { heading: "Your rights", body: ["Ask us to see, correct or delete your data at any time by email or WhatsApp."] },
    ],
  },
} satisfies Record<string, PageCopy>;
