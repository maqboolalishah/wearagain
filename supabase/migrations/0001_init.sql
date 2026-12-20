-- wearagain: complete database setup.
-- Run once in Supabase: SQL Editor -> New query -> paste this file -> Run.
-- Prices are whole currency units (integers). Every product is one of a kind.

create extension if not exists pg_cron;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null default '',
  full_name text not null default '',
  phone text not null default '',
  address jsonb,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  blocked boolean not null default false,
  auction_terms_accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  brand text not null,
  model text not null,
  colorway text not null default '',
  size_eu text not null default '',
  size_uk text not null default '',
  size_us text not null default '',
  condition text not null check (condition in ('deadstock', 'like_new', 'excellent', 'very_good', 'good')),
  condition_notes text not null default '',
  authenticity text not null default 'pending' check (authenticity in ('verified', 'pending')),
  description text not null default '',
  story text not null default '',
  release_year int,
  sale_type text not null default 'buy_now' check (sale_type in ('buy_now', 'auction')),
  price int check (price >= 0),
  status text not null default 'draft' check (status in ('draft', 'live', 'reserved', 'sold', 'archived')),
  featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index products_status_idx on public.products (status, created_at desc);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  public_id text not null, -- Cloudinary public_id (or a path for demo images)
  alt text not null default '',
  position int not null default 0,
  is_spin_frame boolean not null default false
);
create index product_images_product_idx on public.product_images (product_id, position);

-- The visible auction phase (upcoming/live/ended) is derived from starts_at/ends_at.
-- status only records what the server has finalised.
create table public.auctions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products on delete cascade,
  start_price int not null check (start_price > 0),
  min_increment int not null check (min_increment > 0),
  buy_now_price int check (buy_now_price > 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  status text not null default 'active' check (status in ('active', 'ended', 'cancelled')),
  current_price int,
  bid_count int not null default 0,
  has_reserve boolean not null default false,
  reserve_met boolean not null default true,
  leader_alias text,
  ending_soon_notified boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index auctions_one_active_per_product on public.auctions (product_id) where status = 'active';
create index auctions_closing_idx on public.auctions (ends_at) where status = 'active';

-- Kept apart from auctions so the public (and Realtime) can never read it.
create table public.auction_reserves (
  auction_id uuid primary key references public.auctions on delete cascade,
  reserve_price int not null check (reserve_price > 0)
);

create table public.bids (
  id uuid primary key default gen_random_uuid(),
  auction_id uuid not null references public.auctions on delete cascade,
  bidder_id uuid not null references public.profiles on delete cascade,
  amount int not null,
  alias text not null,
  created_at timestamptz not null default now()
);
create index bids_auction_idx on public.bids (auction_id, amount desc);
create index bids_bidder_idx on public.bids (bidder_id);

create table public.watchlist (
  user_id uuid not null references public.profiles on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create sequence public.order_number_seq start 1041;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique default ('WA-' || nextval('public.order_number_seq')),
  user_id uuid not null references public.profiles on delete restrict,
  email text not null default '',
  status text not null default 'awaiting_payment' check (status in ('awaiting_payment', 'paid', 'shipped', 'delivered', 'cancelled')),
  payment_method text not null check (payment_method in ('cod', 'bank_transfer')),
  subtotal int not null,
  shipping_fee int not null,
  total int not null,
  address jsonb not null default '{}',
  payment_proof text, -- storage path in the private payment-proofs bucket
  payment_due_at timestamptz,
  payment_received_at timestamptz,
  reminder_sent boolean not null default false,
  auction_id uuid references public.auctions on delete set null,
  created_at timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders on delete cascade,
  product_id uuid not null references public.products on delete restrict,
  title text not null,
  size text not null default '',
  price int not null,
  image text
);
create index order_items_order_idx on public.order_items (order_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  type text not null check (type in ('outbid', 'won', 'ending_soon', 'payment_reminder', 'info')),
  title text not null,
  body text not null default '',
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  name text not null,
  email text not null,
  phone text not null,
  brand text not null,
  model text not null,
  size text not null,
  condition text not null,
  asking_price int not null,
  notes text not null default '',
  photos text[] not null default '{}', -- storage paths in the private submissions bucket
  status text not null default 'new' check (status in ('new', 'reviewing', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

-- A single row of store settings, edited from /admin/settings.
create table public.settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'wearagain',
  currency text not null default 'PKR',
  shipping_fee int not null default 500,
  cod_enabled boolean not null default true,
  cod_max int not null default 60000,
  bank jsonb not null default '{"bankName":"","accountTitle":"","accountNumber":"","iban":""}',
  whatsapp text not null default '',
  contact_email text not null default '',
  announcement text not null default '',
  soft_close_minutes int not null default 2,
  default_increment int not null default 1000,
  payment_window_hours int not null default 48
);
insert into public.settings (id) values (1);

create table public.newsletter_subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and not blocked);
$$;

-- "ayesha@example.com" -> "a•••a". The public only ever sees this alias.
create or replace function public.mask_alias(source text) returns text
language sql immutable as $$
  with s as (select lower(coalesce(nullif(regexp_replace(split_part(source, '@', 1), '[^a-zA-Z0-9]', '', 'g'), ''), 'bidder')) as v)
  select left(v, 1) || '•••' || right(v, 1) from s;
$$;

create or replace function public.notify(p_user uuid, p_type text, p_title text, p_body text, p_href text)
returns void language sql security definer set search_path = '' as $$
  -- Phase 2 email hook: add a Supabase Database Webhook on INSERT into public.notifications.
  insert into public.notifications (user_id, type, title, body, href) values (p_user, p_type, p_title, p_body, p_href);
$$;

-- Create a profile for every new sign-up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Bidding. The only way a bid enters the database.
-- ---------------------------------------------------------------------------

create or replace function public.place_bid(p_auction_id uuid, p_amount int)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles;
  v_auction public.auctions;
  v_reserve int;
  v_minimum int;
  v_previous uuid;
  v_window interval;
  v_slug text;
begin
  if v_uid is null then raise exception 'Please sign in to bid.'; end if;

  select * into v_profile from public.profiles where id = v_uid;
  if v_profile.full_name = '' or v_profile.phone = '' then
    raise exception 'Complete your name and phone number before bidding.';
  end if;
  if v_profile.auction_terms_accepted_at is null then raise exception 'Please accept the auction terms first.'; end if;
  if v_profile.blocked then raise exception 'Bidding is not available on this account. Please contact us.'; end if;

  -- Lock the auction row: concurrent bids queue here and are checked one at a time.
  select * into v_auction from public.auctions where id = p_auction_id for update;
  if not found then raise exception 'This auction no longer exists.'; end if;
  if v_auction.status <> 'active' or now() < v_auction.starts_at or now() >= v_auction.ends_at then
    raise exception 'This auction is not open for bids.';
  end if;

  v_minimum := coalesce(v_auction.current_price + v_auction.min_increment, v_auction.start_price);
  if p_amount < v_minimum then raise exception 'Someone bid first. Please enter at least the new minimum.'; end if;

  select bidder_id into v_previous from public.bids where auction_id = p_auction_id order by amount desc limit 1;
  if v_previous = v_uid then raise exception 'You''re already the highest bidder.'; end if;

  insert into public.bids (auction_id, bidder_id, amount, alias)
  values (p_auction_id, v_uid, p_amount, public.mask_alias(v_profile.email));

  -- Soft close: a bid in the final minutes pushes the end back.
  select make_interval(mins => soft_close_minutes) into v_window from public.settings where id = 1;
  select reserve_price into v_reserve from public.auction_reserves where auction_id = p_auction_id;

  update public.auctions set
    current_price = p_amount,
    bid_count = bid_count + 1,
    leader_alias = public.mask_alias(v_profile.email),
    reserve_met = v_reserve is null or p_amount >= v_reserve,
    ends_at = greatest(ends_at, now() + v_window)
  where id = p_auction_id;

  if v_previous is not null then
    select slug into v_slug from public.products where id = v_auction.product_id;
    perform public.notify(v_previous, 'outbid', 'You''ve been outbid', 'A higher bid was placed on a lot you are bidding on.', '/shop/' || v_slug);
  end if;
end;
$$;

create or replace function public.accept_auction_terms() returns void
language sql security definer set search_path = '' as $$
  update public.profiles set auction_terms_accepted_at = coalesce(auction_terms_accepted_at, now()) where id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Orders. Each runs in one transaction and locks the pairs it sells,
-- so two shoppers can never buy the same pair.
-- ---------------------------------------------------------------------------

create or replace function public.order_item_title(p public.products) returns text
language sql immutable as $$ select p.brand || ' ' || p.model || ' ' || p.colorway $$;

create or replace function public.first_image(p_product uuid) returns text
language sql stable set search_path = '' as $$
  select public_id from public.product_images where product_id = p_product and not is_spin_frame order by position limit 1;
$$;

-- Internal: the order for an auction winner or a buy-now on an auction.
create or replace function public.create_auction_order(p_auction public.auctions, p_user uuid, p_amount int)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_settings public.settings;
  v_profile public.profiles;
  v_product public.products;
  v_order uuid;
begin
  select * into v_settings from public.settings where id = 1;
  select * into v_profile from public.profiles where id = p_user;
  select * into v_product from public.products where id = p_auction.product_id for update;

  insert into public.orders (user_id, email, payment_method, subtotal, shipping_fee, total, address, payment_due_at, auction_id)
  values (
    p_user, v_profile.email, 'bank_transfer', p_amount, v_settings.shipping_fee, p_amount + v_settings.shipping_fee,
    coalesce(v_profile.address, jsonb_build_object('fullName', v_profile.full_name, 'phone', v_profile.phone)),
    now() + make_interval(hours => v_settings.payment_window_hours), p_auction.id
  ) returning id into v_order;

  insert into public.order_items (order_id, product_id, title, size, price, image)
  values (v_order, v_product.id, public.order_item_title(v_product), 'EU ' || v_product.size_eu, p_amount, public.first_image(v_product.id));

  update public.products set status = 'reserved' where id = v_product.id;
  return v_order;
end;
$$;

create or replace function public.create_order(p_product_ids uuid[], p_email text, p_address jsonb, p_payment_method text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_settings public.settings;
  v_subtotal int;
  v_count int;
  v_order uuid;
begin
  if v_uid is null then raise exception 'Please sign in to check out.'; end if;
  if p_payment_method not in ('cod', 'bank_transfer') then raise exception 'Choose a payment method.'; end if;

  -- Lock every pair in the bag (in a fixed order to avoid deadlocks), then check they are all still for sale.
  perform 1 from public.products where id = any (p_product_ids) order by id for update;
  select count(*), coalesce(sum(price), 0) into v_count, v_subtotal
  from public.products where id = any (p_product_ids) and status = 'live' and sale_type = 'buy_now';
  if v_count <> cardinality(p_product_ids) or v_count = 0 then
    raise exception 'Just sold. One of the pairs in your bag has found a new home.';
  end if;

  select * into v_settings from public.settings where id = 1;
  if p_payment_method = 'cod' and (not v_settings.cod_enabled or v_subtotal + v_settings.shipping_fee > v_settings.cod_max) then
    raise exception 'Cash on Delivery isn''t available for this order. Please choose bank transfer.';
  end if;

  insert into public.orders (user_id, email, payment_method, subtotal, shipping_fee, total, address)
  values (v_uid, p_email, p_payment_method, v_subtotal, v_settings.shipping_fee, v_subtotal + v_settings.shipping_fee, p_address)
  returning id into v_order;

  insert into public.order_items (order_id, product_id, title, size, price, image)
  select v_order, p.id, public.order_item_title(p), 'EU ' || p.size_eu, p.price, public.first_image(p.id)
  from public.products p where p.id = any (p_product_ids);

  update public.products set status = 'reserved' where id = any (p_product_ids);
  return v_order;
end;
$$;

create or replace function public.buy_now_auction(p_auction_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_auction public.auctions;
  v_order uuid;
begin
  if v_uid is null then raise exception 'Please sign in first.'; end if;
  if (select blocked from public.profiles where id = v_uid) then raise exception 'This account cannot buy auction lots. Please contact us.'; end if;
  select * into v_auction from public.auctions where id = p_auction_id for update;
  if not found or v_auction.status <> 'active' or now() < v_auction.starts_at or now() >= v_auction.ends_at
     or v_auction.buy_now_price is null or coalesce(v_auction.current_price, 0) >= v_auction.buy_now_price then
    raise exception 'Buy Now is no longer available on this pair.';
  end if;
  update public.auctions set status = 'ended', ends_at = now() where id = p_auction_id;
  v_order := public.create_auction_order(v_auction, v_uid, v_auction.buy_now_price);
  return v_order;
end;
$$;

create or replace function public.submit_payment_proof(p_order_id uuid, p_path text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set payment_proof = p_path
  where id = p_order_id and user_id = auth.uid() and status = 'awaiting_payment';
  if not found then raise exception 'Order not found.'; end if;
end;
$$;

create or replace function public.mark_notifications_read() returns void
language sql security definer set search_path = '' as $$
  update public.notifications set read_at = now() where user_id = auth.uid() and read_at is null;
$$;

-- ---------------------------------------------------------------------------
-- Closing auctions and reminders (run every minute by pg_cron)
-- ---------------------------------------------------------------------------

create or replace function public.close_ended_auctions() returns int
language plpgsql security definer set search_path = '' as $$
declare
  v_auction public.auctions;
  v_winner uuid;
  v_order uuid;
  v_slug text;
  v_closed int := 0;
begin
  for v_auction in
    select * from public.auctions where status = 'active' and ends_at <= now() for update skip locked
  loop
    update public.auctions set status = 'ended' where id = v_auction.id;
    v_closed := v_closed + 1;
    select slug into v_slug from public.products where id = v_auction.product_id;

    if v_auction.bid_count > 0 and v_auction.reserve_met then
      select bidder_id into v_winner from public.bids where auction_id = v_auction.id order by amount desc limit 1;
      v_order := public.create_auction_order(v_auction, v_winner, v_auction.current_price);
      perform public.notify(v_winner, 'won', 'You won', 'The pair is yours. Complete payment within the payment window to secure it.', '/order/' || v_order);
      perform public.notify(b.bidder_id, 'outbid', 'Auction closed', 'A lot you bid on has sold to another bidder.', '/shop/' || v_slug)
      from (select distinct bidder_id from public.bids where auction_id = v_auction.id and bidder_id <> v_winner) b;
    elsif v_auction.bid_count > 0 then
      perform public.notify(b.bidder_id, 'info', 'Reserve not met', 'A lot you bid on closed below its reserve and was not sold.', '/shop/' || v_slug)
      from (select distinct bidder_id from public.bids where auction_id = v_auction.id) b;
    end if;
  end loop;
  return v_closed;
end;
$$;

create or replace function public.send_reminders() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_auction record;
  v_order record;
begin
  -- Watchlisted auctions ending within 15 minutes.
  for v_auction in
    update public.auctions a set ending_soon_notified = true
    where a.status = 'active' and not a.ending_soon_notified and a.ends_at > now() and a.ends_at <= now() + interval '15 minutes'
    returning a.product_id
  loop
    perform public.notify(w.user_id, 'ending_soon', 'Ending soon', p.brand || ' ' || p.model || ' closes in under 15 minutes.', '/shop/' || p.slug)
    from public.watchlist w join public.products p on p.id = w.product_id
    where w.product_id = v_auction.product_id;
  end loop;

  -- Unpaid auction orders 12 hours before their deadline.
  for v_order in
    update public.orders set reminder_sent = true
    where status = 'awaiting_payment' and payment_due_at is not null and not reminder_sent
      and payment_due_at <= now() + interval '12 hours'
    returning id, user_id, number
  loop
    perform public.notify(v_order.user_id, 'payment_reminder', 'Payment reminder',
      'Order ' || v_order.number || ' is awaiting payment. Please complete your bank transfer.', '/order/' || v_order.id);
  end loop;
end;
$$;

select cron.schedule('close-ended-auctions', '* * * * *', 'select public.close_ended_auctions(); select public.send_reminders();');

-- ---------------------------------------------------------------------------
-- Admin operations (checked with is_admin, atomic)
-- ---------------------------------------------------------------------------

create or replace function public.admin_create_auction(
  p_product_id uuid, p_start_price int, p_reserve int, p_min_increment int, p_buy_now int, p_starts_at timestamptz, p_ends_at timestamptz
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if not public.is_admin() then raise exception 'Admins only.'; end if;
  if exists (select 1 from public.auctions where product_id = p_product_id and status = 'active') then
    raise exception 'This product already has an open auction.';
  end if;
  insert into public.auctions (product_id, start_price, min_increment, buy_now_price, starts_at, ends_at, has_reserve, reserve_met)
  values (p_product_id, p_start_price, p_min_increment, p_buy_now, p_starts_at, p_ends_at, p_reserve is not null, p_reserve is null)
  returning id into v_id;
  if p_reserve is not null then insert into public.auction_reserves values (v_id, p_reserve); end if;
  update public.products set sale_type = 'auction', status = 'live' where id = p_product_id;
  return v_id;
end;
$$;

create or replace function public.admin_update_order(p_order_id uuid, p_status text, p_payment_received boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admins only.'; end if;
  if p_status is not null then
    update public.orders set status = p_status where id = p_order_id;
    update public.products set status = case p_status when 'cancelled' then 'live' when 'awaiting_payment' then 'reserved' else 'sold' end
    where id in (select product_id from public.order_items where order_id = p_order_id);
  end if;
  if p_payment_received is not null then
    update public.orders set
      payment_received_at = case when p_payment_received then now() end,
      status = case when p_payment_received and status = 'awaiting_payment' then 'paid' else status end
    where id = p_order_id;
    if p_payment_received then
      update public.products set status = 'sold' where id in (select product_id from public.order_items where order_id = p_order_id);
    end if;
  end if;
end;
$$;

create or replace function public.admin_set_blocked(p_user uuid, p_blocked boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admins only.'; end if;
  update public.profiles set blocked = p_blocked where id = p_user and role <> 'admin';
end;
$$;

-- Lock down: functions are callable only where intended.
revoke execute on function public.notify, public.create_auction_order, public.close_ended_auctions, public.send_reminders from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.auctions enable row level security;
alter table public.auction_reserves enable row level security;
alter table public.bids enable row level security;
alter table public.watchlist enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.notifications enable row level security;
alter table public.submissions enable row level security;
alter table public.settings enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Profiles: you see and edit your own; role, blocked and terms change only through functions.
create policy "own profile" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "edit own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone, address) on public.profiles to authenticated;

-- Catalogue: the public reads what is on sale (and what has sold); admins do everything.
create policy "public products" on public.products for select using (status in ('live', 'reserved', 'sold') or public.is_admin());
create policy "admin products" on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy "public images" on public.product_images for select
  using (exists (select 1 from public.products p where p.id = product_id and (p.status in ('live', 'reserved', 'sold') or public.is_admin())));
create policy "admin images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());

create policy "public auctions" on public.auctions for select using (status <> 'cancelled' or public.is_admin());
create policy "admin auctions" on public.auctions for update using (public.is_admin()) with check (public.is_admin());

create policy "admin reserves" on public.auction_reserves for all using (public.is_admin()) with check (public.is_admin());

-- Bids: you see your own; the public sees masked bids through public_bids below. Inserts only via place_bid().
create policy "own bids" on public.bids for select using (bidder_id = auth.uid() or public.is_admin());

create policy "own watchlist" on public.watchlist for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own orders" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "own order items" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));

create policy "own notifications" on public.notifications for select using (user_id = auth.uid());

create policy "send submission" on public.submissions for insert with check (user_id = auth.uid());
create policy "own submissions" on public.submissions for select using (user_id = auth.uid() or public.is_admin());
create policy "admin submissions" on public.submissions for update using (public.is_admin()) with check (public.is_admin());

create policy "read settings" on public.settings for select using (true);
create policy "admin settings" on public.settings for update using (public.is_admin()) with check (public.is_admin());

create policy "admin subscribers" on public.newsletter_subscribers for select using (public.is_admin());

-- Public, masked bid history. Runs as its owner so it can read bids, but exposes no user ids.
create view public.public_bids as
  select b.id, b.auction_id, b.amount, b.alias, b.created_at
  from public.bids b join public.auctions a on a.id = b.auction_id
  where a.status <> 'cancelled';
grant select on public.public_bids to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Realtime: live auction updates and the notification bell
-- ---------------------------------------------------------------------------

alter publication supabase_realtime add table public.auctions, public.notifications;

-- ---------------------------------------------------------------------------
-- Private storage for payment screenshots and sell-to-us photos.
-- Files live under a folder named after the uploader's user id.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public) values ('payment-proofs', 'payment-proofs', false), ('submissions', 'submissions', false)
on conflict (id) do nothing;

create policy "upload own files" on storage.objects for insert to authenticated
  with check (bucket_id in ('payment-proofs', 'submissions') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "read own files" on storage.objects for select to authenticated
  using (bucket_id in ('payment-proofs', 'submissions') and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
