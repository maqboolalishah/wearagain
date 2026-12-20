"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { buyNow, getAuctionState, placeBid, type AuctionState } from "@/app/actions/auction";
import { useStore } from "@/components/store/store-provider";
import { Button, buttonClass } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { buyNowAvailable, minimumNextBid } from "@/lib/auction";
import { formatDateTime } from "@/lib/format";
import { browserSupabase } from "@/lib/supabase/client";
import { Countdown, usePhase } from "./countdown";

export interface BidderInfo {
  signedIn: boolean;
  profileComplete: boolean;
  termsAccepted: boolean;
  blocked: boolean;
}

// Keeps price, bids and end time fresh: Supabase Realtime when live, gentle polling in demo mode.
function useLiveAuction(initial: AuctionState) {
  const [state, setState] = useState(initial);
  const id = initial.auction.id;

  useEffect(() => {
    let alive = true;
    const refresh = () => getAuctionState(id).then((s) => alive && s && setState(s));
    const supabase = browserSupabase();
    const channel = supabase
      ?.channel(`auction:${id}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "auctions", filter: `id=eq.${id}` }, refresh)
      .subscribe();
    // Polling is the safety net (and the only source in demo mode).
    const timer = setInterval(refresh, supabase ? 20_000 : 4_000);
    const onFocus = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onFocus);
      if (channel) supabase?.removeChannel(channel);
    };
  }, [id]);

  return [state, setState] as const;
}

export function BidPanel({ initial, bidder }: { initial: AuctionState; bidder: BidderInfo }) {
  const [state, setState] = useLiveAuction(initial);
  const { auction, bids, myTopBid } = state;
  const { money } = useStore();
  const router = useRouter();
  const phase = usePhase(auction);
  const minimum = minimumNextBid(auction);
  const [amount, setAmount] = useState("");
  const [confirming, setConfirming] = useState<"bid" | "buy" | null>(null);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const leading = myTopBid !== null && myTopBid === auction.currentPrice;
  const outbid = myTopBid !== null && !leading;
  const won = phase === "ended" && leading && auction.reserveMet;
  const value = Number(amount || minimum);

  function submitBid() {
    setError("");
    startTransition(async () => {
      const result = await placeBid({ auctionId: auction.id, amount: value, acceptTerms });
      if ("error" in result) {
        setError(result.error);
        getAuctionState(auction.id).then((s) => s && setState(s));
        return;
      }
      setState(result);
      setAmount("");
      setConfirming(null);
    });
  }

  function submitBuyNow() {
    setError("");
    startTransition(async () => {
      const result = await buyNow(auction.id);
      if ("error" in result) setError(result.error);
      else router.push(`/order/${result.orderId}`);
    });
  }

  const priceLabel = phase === "ended" ? (auction.bidCount ? "Hammer price" : "No bids") : auction.currentPrice ? "Current bid" : "Opening bid";

  return (
    <div className="border border-line">
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        {phase === "live" ? (
          <span className="flex items-center gap-2 text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-ember">
            <span className="live-dot" /> Live auction
          </span>
        ) : (
          <span className="label">{phase === "upcoming" ? "Upcoming auction" : phase === "cancelled" ? "Withdrawn" : "Auction closed"}</span>
        )}
        <span className="text-sm">
          <Countdown auction={auction} />
        </span>
      </div>

      <div className="px-6 py-6">
        <p className="label">{priceLabel}</p>
        <p className="mt-2 text-5xl leading-none" aria-live="polite">
          {money(auction.currentPrice ?? auction.startPrice)}
        </p>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
          <span>
            {auction.bidCount} {auction.bidCount === 1 ? "bid" : "bids"}
          </span>
          <span>{auction.hasReserve ? (auction.reserveMet ? "Reserve met" : "Reserve not met") : "No reserve"}</span>
          {phase === "live" ? <span>Closes {formatDateTime(auction.endsAt)}</span> : null}
        </p>

        {leading && phase === "live" ? (
          <p className="mt-5 border-l-2 border-ember bg-ember-wash px-4 py-3 text-sm text-ember" role="status">
            You&apos;re the highest bidder.
          </p>
        ) : null}
        {outbid && phase === "live" ? (
          <p className="mt-5 border-l-2 border-alert bg-cream px-4 py-3 text-sm text-alert" role="status">
            You&apos;ve been outbid. Your top bid was {money(myTopBid ?? 0)}.
          </p>
        ) : null}
        {won ? (
          <div className="mt-5 border-l-2 border-ember bg-ember-wash px-4 py-4 text-sm text-ember">
            <p className="font-medium">You won this lot.</p>
            <Link href="/account" className="mt-1 inline-block underline underline-offset-4">
              Complete payment in your account
            </Link>
          </div>
        ) : null}

        {phase === "live" ? (
          <BidControls
            bidder={bidder}
            minimum={minimum}
            increment={auction.minIncrement}
            amount={amount}
            setAmount={setAmount}
            disabled={leading}
            onBid={() => {
              setError("");
              if (value < minimum) setError(`Enter at least ${money(minimum)}.`);
              else setConfirming("bid");
            }}
          />
        ) : null}

        {phase === "live" && buyNowAvailable(auction) && bidder.signedIn && auction.buyNowPrice !== null ? (
          <Button variant="secondary" size="lg" className="mt-3 w-full" onClick={() => setConfirming("buy")}>
            Buy now for {money(auction.buyNowPrice)}
          </Button>
        ) : null}

        {error && !confirming ? (
          <p className="mt-4 text-sm text-alert" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <BidHistory bids={bids} />

      <Modal open={confirming !== null} onClose={() => setConfirming(null)} title={confirming === "buy" ? "Confirm purchase" : "Confirm your bid"}>
        <p className="text-4xl">{money(confirming === "buy" ? (auction.buyNowPrice ?? 0) : value)}</p>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          {confirming === "buy"
            ? "The auction closes immediately and the pair is reserved for you. Payment is by bank transfer within the payment window."
            : "Bids are binding. If you win, you agree to pay this amount plus shipping within the payment window."}
        </p>
        {confirming === "bid" && !bidder.termsAccepted ? (
          <div className="mt-5">
            <Checkbox
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              label={
                <>
                  I have read and accept the{" "}
                  <Link href="/terms#auctions" target="_blank" className="underline underline-offset-4">
                    auction terms
                  </Link>
                  .
                </>
              }
            />
          </div>
        ) : null}
        {error ? (
          <p className="mt-4 text-sm text-alert" role="alert">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex gap-3">
          <Button
            size="lg"
            className="flex-1"
            pending={pending}
            disabled={confirming === "bid" && !bidder.termsAccepted && !acceptTerms}
            onClick={confirming === "buy" ? submitBuyNow : submitBid}
          >
            {confirming === "buy" ? "Buy now" : "Place bid"}
          </Button>
          <Button variant="secondary" size="lg" onClick={() => setConfirming(null)}>
            Cancel
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function BidControls(props: {
  bidder: BidderInfo;
  minimum: number;
  increment: number;
  amount: string;
  setAmount: (v: string) => void;
  disabled: boolean;
  onBid: () => void;
}) {
  const { bidder, minimum, increment, amount, setAmount, disabled, onBid } = props;
  const { money } = useStore();

  if (!bidder.signedIn) {
    return (
      <Link href="/login?next=/auctions" className={buttonClass("primary", "lg", "mt-6 w-full")}>
        Sign in to bid
      </Link>
    );
  }
  if (bidder.blocked) {
    return <p className="mt-6 text-sm text-ink-soft">Bidding is paused on this account. Please contact us.</p>;
  }
  if (!bidder.profileComplete) {
    return (
      <div className="mt-6 text-sm text-ink-soft">
        <p>Add your name and phone number to bid. We use them to arrange delivery if you win.</p>
        <Link href="/account#profile" className={buttonClass("primary", "lg", "mt-4 w-full")}>
          Complete profile
        </Link>
      </div>
    );
  }

  return (
    <form
      className="mt-6"
      onSubmit={(e) => {
        e.preventDefault();
        onBid();
      }}
    >
      <label htmlFor="bid-amount" className="label">
        Your bid (minimum {money(minimum)})
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="bid-amount"
          inputMode="numeric"
          value={amount}
          placeholder={String(minimum)}
          onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
          className="h-13 min-w-0 flex-1 border border-line-strong px-4 text-lg tabular-nums focus:border-ink focus:outline-none"
        />
        <Button type="submit" size="lg" disabled={disabled}>
          Bid
        </Button>
      </div>
      <div className="mt-3 flex gap-2">
        {[1, 2, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setAmount(String(minimum + (n - 1) * increment))}
            className="h-9 flex-1 border border-line text-xs text-ink-soft transition-colors hover:border-ink hover:text-ink"
          >
            {money(minimum + (n - 1) * increment)}
          </button>
        ))}
      </div>
    </form>
  );
}

function BidHistory({ bids }: { bids: AuctionState["bids"] }) {
  const { money } = useStore();
  return (
    <div className="border-t border-line px-6 py-5">
      <p className="label">Bid history</p>
      {bids.length ? (
        <ol className="mt-4 flex max-h-64 flex-col overflow-y-auto text-sm">
          {bids.map((b, i) => (
            <li key={b.id} className={`flex justify-between border-b border-line py-2.5 last:border-0 ${i === 0 ? "" : "text-ink-soft"}`}>
              <span className="font-mono text-xs leading-5">{b.alias}</span>
              <span className="text-xs leading-5 text-mute">{formatDateTime(b.createdAt)}</span>
              <span className="tabular-nums">{money(b.amount)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-ink-soft">No bids yet. The opening bid could be yours.</p>
      )}
    </div>
  );
}
