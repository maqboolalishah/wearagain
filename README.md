# wearagain

A curated store for pre-owned shoes, with fixed-price sales and live auctions.

The site runs straight away with sample pairs (**demo mode**). It switches to your real database and photos as soon as you add your keys. You don't need to change any code.

---

## 1. Run it on your computer (demo mode)

You need [Node.js](https://nodejs.org) version 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. You'll see sample pairs, a live auction with a countdown, and simulated bidders. A small **Demo mode** tag sits in the bottom-left corner.

- To try bidding or checkout, go to **Sign in** and choose **Continue as demo shopper**.
- To try the admin dashboard, choose **Continue as demo admin**.
- Demo data lives in memory, so it resets each time the server restarts.

## 2. Create your Supabase project (database, sign-in, live bids)

1. Go to [supabase.com](https://supabase.com), sign up and click **New project**. Choose a region close to your customers (for Pakistan: Mumbai or Singapore). Save the database password somewhere safe.
2. When the project is ready, open **SQL Editor** → **New query**.
3. Open the file `supabase/migrations/0001_init.sql` from this folder, copy all of it, paste it in and click **Run**. You should see "Success". This creates every table, the security rules, the bidding and checkout logic, and the job that closes auctions every minute.
4. *(Optional)* To start with the sample pairs, run `supabase/seed.sql` the same way. You can delete or edit them later from the admin.
5. Open **Authentication** → **URL Configuration**:
   - **Site URL**: your site address (for now `http://localhost:3000`, later your real domain).
   - **Redirect URLs**: add `http://localhost:3000/auth/callback` and, later, `https://your-domain.com/auth/callback`.
6. *(Optional, Google sign-in)* Open **Authentication** → **Sign In / Providers** → **Google**, follow Supabase's instructions to add your Google keys, then set `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true` (step 4).

## 3. Create your Cloudinary account (product photos)

1. Sign up at [cloudinary.com](https://cloudinary.com). The free plan is plenty to start.
2. On the console **Dashboard**, note your **Cloud name**.
3. Open **Settings** → **API Keys** and note the **API Key** and **API Secret**.

Photos you upload from the admin are delivered in the best format and size for each device automatically.

## 4. Paste in your keys

Copy `.env.example` to a new file named `.env.local` and fill in the values. Each line in that file says where to find the value.

```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SECRET_KEY=...
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=...
NEXT_PUBLIC_CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

Stop the server (Ctrl+C) and run `npm run dev` again. The Demo mode tag disappears and the site now uses your database.

> Keep `SUPABASE_SECRET_KEY` and `CLOUDINARY_API_SECRET` private. They are used only on the server and are never sent to the browser.

## 5. Make yourself admin

1. Visit your site, click the person icon, and sign in with your email (you'll receive a link).
2. In Supabase, open **SQL Editor** and run this one line, using your own email:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

3. Refresh the site. An **Admin** link appears in the header, or go to `/admin`.

## 6. Put it online with Vercel

1. Put this folder in a GitHub repository (private is fine).
2. Go to [vercel.com](https://vercel.com) → **Add New** → **Project**, and import the repository.
3. Before clicking **Deploy**, open **Environment Variables** and add every line from your `.env.local`. Change `NEXT_PUBLIC_SITE_URL` to your real address (for example `https://wearagain.pk`).
4. Click **Deploy**.
5. Back in Supabase (step 2.5), set the **Site URL** to your real address and add `https://your-domain/auth/callback` to the **Redirect URLs**.

Whenever you change a key in Vercel, open **Deployments** and click **Redeploy**.

## 7. Add a product and start an auction

1. **Admin** → **Products** → **Add product**. Fill in brand, model, sizes, condition and the condition report.
2. Click **Upload photos**. You can pick several at once. Drag photos to reorder them; the first one is the cover. To get a 360° view, upload 8 or more photos taken while turning the shoe, and tick **Spin** on each.
3. For a fixed-price pair: set **Sale type** to Buy Now, enter a price, set **Status** to Live and save.
4. For an auction: save the product (Draft is fine), then go to **Admin** → **Auctions**, choose the product, and enter the start price, minimum increment, an optional hidden reserve, an optional buy-now price and the start and end times. Click **Create auction**.

To watch bids arrive live, open the lot in two browser windows (one of them private), sign in as two different people and bid. Prices, bid history and the countdown update in both windows without refreshing. When the auction ends, the winner's order is created automatically (usually within a minute) and they are notified. You'll find it under **Admin** → **Orders**.

## Running the store day to day

Everything is in the admin. You never need to edit code.

| Task | Where |
| --- | --- |
| Add, edit, feature or archive pairs | Admin → Products |
| Start, watch or cancel auctions | Admin → Auctions |
| Confirm payments, ship orders | Admin → Orders (Mark paid, then change the status) |
| Review "Sell to us" requests | Admin → Submissions |
| Stop someone from bidding | Admin → Users → Block bidding |
| Shipping fee, Cash on Delivery limit, bank details, WhatsApp, announcement bar, currency, auction defaults | Admin → Settings |

**Your logo.** Put your files in `public/brand/` and redeploy:
- `logo.svg` (or `logo.png`) appears in the header, the footer, the 3D box lid and the social preview image (PNG only for the social preview).
- `icon.svg` (or `icon.png`, square) becomes the browser tab icon.

Until then, a text wordmark is used.

**The 3D hero.** By default the homepage shows a 3D shoebox whose lid opens as you scroll. To show a real shoe instead, export a model as `hero-shoe.glb` (without Draco compression), put it in `public/models/` and redeploy. On low-power phones, and for visitors who prefer reduced motion, a still image is shown instead.

**Page text.** The About, Authenticity, FAQ, Shipping & Returns, Terms and Privacy pages are written in `content/pages.ts`. Edit the words between the quotes. The terms include the auction rules (bids are binding); have them checked by a lawyer before launch.

---

## For developers

- `npm run dev`, `npm run build`, `npm run lint`.
- Next.js 16 (App Router, Server Components, Server Actions), Tailwind CSS 4, Supabase (`@supabase/ssr`), next-cloudinary, React Three Fiber + drei, Motion, zod, lucide-react.
- **The demo/live switch** is in two places only:
  - `lib/data/index.ts` picks `lib/data/mock.ts` or `lib/data/supabase.ts`. Both implement the same `DataSource` contract (`lib/data/source.ts`).
  - `components/product-image.tsx` renders Cloudinary public IDs with `CldImage`, and paths or URLs with `next/image`.
  - `lib/config.ts` reads the env vars.
- **Payments** (`lib/payments/`): each method implements `PaymentProvider`. To add a card gateway, write one file, register it in `lib/payments/index.ts`, and add its id to `PaymentMethod` and to the `payment_method` check in the database.
- **Auctions**: all bid rules live in the `place_bid()` Postgres function, which locks the auction row. Soft close, the hidden reserve (stored in a separate admin-only table), masked aliases and outbid notifications all happen there. `close_ended_auctions()` and `send_reminders()` run every minute via pg_cron. The UI derives "Ended" from `ends_at`, so it never waits for the job.
- **Checkout**: `create_order()` locks every product row and reserves the pairs in one transaction. Of two simultaneous checkouts for the same pair, one succeeds and the other gets "Just sold".
- **Phase 2 hooks**:
  - *Email notifications*: every notification is a row in `public.notifications`. Add a Supabase Database Webhook (or Edge Function) on INSERT into that table to send email.
  - *Proxy bidding*: add a `max_amount` column to `bids`, and in `place_bid()` after inserting a bid, raise the current leader's bid up to their max.
- Demo products use placeholder photos in `public/demo/` (Unsplash, credits in `public/demo/CREDITS.md`). Replace them with your own photos from /admin.

## Decisions

Choices made where the brief left room:

1. **Cache Components is off.** Next 16 ships with it enabled. Nearly every page here depends on who is signed in or on live auction data, so plain dynamic rendering is simpler and behaves the same in demo and live mode.
2. **Auction status vs phase.** The database stores `active / ended / cancelled`. "Upcoming", "live" and "ended" are always worked out from the clock, so the countdown shows *Ended* exactly at `ends_at`.
3. **The reserve lives in its own table** (`auction_reserves`), readable only by admins. The public `auctions` row (which Realtime broadcasts) only ever says whether the reserve is met.
4. **Bids are private; a masked view is public.** The `bids` table is readable only by its bidder and admins. Everyone else reads `public_bids`, which has no user ids. "You're the highest bidder" is worked out from your own bids.
5. **One order status name**, `awaiting_payment` (shown as "Pending payment"), is used for both checkout orders and auction wins. "Payment received" is a separate timestamp, so a Cash on Delivery order can be shipped before it is paid.
6. **Sign-in is required** to check out, bid, keep a watchlist and send a "Sell to us" request. This keeps orders tied to an account (for the order history) and keeps uploaded photos private.
7. **Payment screenshots and sell-to-us photos** are stored in private Supabase Storage buckets, not Cloudinary, because they are private documents. Admins view them through short-lived links.
8. **The bag lives in the browser** (localStorage). Availability is always rechecked on the server, and pairs that have sold are flagged in the bag and at checkout.
9. **Filtering happens in the app**, not in SQL. With one of each pair the catalogue stays small, and demo and live mode behave identically. Move it into the query if the catalogue grows into the thousands.
10. **Unpaid auction wins** get a reminder 12 hours before the deadline. Cancelling an unpaid order is a manual admin step (Orders → Cancelled), which puts the pair back on sale.
11. **Notifications** in the bell refresh every 30 seconds. The bid panel itself updates instantly through Realtime.
12. **Demo images** are illustrated catalogue plates generated by a script, because demo mode must work offline and without keys.
13. **The secret Supabase key** is used for one task only: saving newsletter sign-ups, so the subscribers table needs no public write access. Everything else runs as the signed-in user, under Row Level Security.
14. **Fonts**: Cormorant Garamond (headings) and Inter (body), self-hosted through `next/font`. **Accent**: muted gold `#A8874F`, used for live indicators and key labels.

### Extra dependency

- `server-only`: makes the build fail if server code (database access, secret keys) is ever imported into browser code.
