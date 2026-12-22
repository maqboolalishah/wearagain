"use client";

import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { Drawer } from "@/components/ui/drawer";
import { config } from "@/lib/config";
import { CONDITIONS, type ConditionGrade } from "@/lib/types";

// The shop's filters, in frosted glass over a warm page glow. Brands sit as chips in a floating toolbar;
// size, condition and price live in a "Refine" glass drawer, opened from the toolbar. Every option shows how many pairs it holds, conditions explain themselves, price is a
// two-handle slider with quick ranges, and whatever is applied shows as removable chips.
// All state lives in the URL, so a filtered view can be shared.

export interface FacetCounts {
  brands: [string, number][];
  sizes: [string, number][];
  conditions: Partial<Record<ConditionGrade, number>>;
  price: { floor: number; ceil: number };
}

const chipIdle = "border border-white/80 bg-white/50 text-ink backdrop-blur-md hover:bg-white/80";
const chipOn = "border border-ink bg-ink text-cream shadow-[0_6px_16px_-8px_rgb(17_17_17/0.5)]";
// The same chips, applied only from lg up: below that the toolbar uses lighter, flatter controls.
const chipIdleLg = "lg:border lg:border-white/80 lg:bg-white/50 lg:text-ink lg:backdrop-blur-md lg:hover:bg-white/80";
const chipOnLg = "lg:border lg:border-ink lg:bg-ink lg:text-cream lg:shadow-[0_6px_16px_-8px_rgb(17_17_17/0.5)]";

const CONDITION_ORDER = Object.keys(CONDITIONS) as ConditionGrade[]; // best first
const PRICE_STEP = 500;
const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

function useFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const push = (next: URLSearchParams) =>
    startTransition(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
  function set(values: Record<string, string | undefined>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(values)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    push(next);
  }
  const list = (key: string) => params.get(key)?.split(",").filter(Boolean) ?? [];
  function toggle(key: string, value: string) {
    const current = list(key);
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    set({ [key]: next.join(",") || undefined });
  }
  function clear() {
    const next = new URLSearchParams();
    const sort = params.get("sort");
    if (sort) next.set("sort", sort);
    push(next);
  }
  // What the Refine button counts: everything except brands, which show in their own row.
  const activeCount = (params.has("size") ? 1 : 0) + list("condition").length + (params.has("min") || params.has("max") ? 1 : 0) + (params.has("type") ? 1 : 0);
  return { params, set, toggle, clear, list, pending, activeCount };
}

/* ── Brand chips ─────────────────────────────────────────────── */

export function BrandBar({ facets }: { facets: FacetCounts }) {
  const { set, toggle, list } = useFilters();
  const chosen = list("brand");
  // Glass chips everywhere; on phones they sit straight on the page, so they carry their own soft shadow.
  const chip = (on: boolean) =>
    `flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm transition-all duration-300 ease-calm active:scale-[0.97] ${
      on ? chipOn : `${chipIdle} shadow-[0_6px_18px_-10px_rgb(17_17_17/0.25),inset_0_1px_0_rgb(255_255_255/0.7)] lg:shadow-none`
    }`;
  return (
    <div
      role="group"
      aria-label="Brand"
      className="-mx-5 -my-2 flex gap-2 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:my-0 lg:gap-1.5 lg:px-0 lg:py-0 [&::-webkit-scrollbar]:hidden"
    >
      <button type="button" aria-pressed={!chosen.length} onClick={() => set({ brand: undefined })} className={chip(!chosen.length)}>
        All brands
      </button>
      {facets.brands.map(([b, n]) => {
        const on = chosen.includes(b);
        return (
          <button key={b} type="button" aria-pressed={on} onClick={() => toggle("brand", b)} className={chip(on)}>
            {b}
            <span
              className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[0.6875rem] tabular-nums ${on ? "bg-white/15 text-cream" : "bg-ink/[0.06] text-ink-soft"}`}
            >
              {n}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Sort ────────────────────────────────────────────────────── */

export function SortSelect() {
  const { params, set } = useFilters();
  return (
    <label
      className={`relative flex h-12 min-w-0 flex-1 items-center justify-center gap-2 pr-6 text-sm transition-colors lg:h-10 lg:flex-none lg:shrink-0 lg:justify-start lg:rounded-full lg:pl-4 lg:pr-9 lg:focus-within:border-ink ${chipIdleLg}`}
    >
      <span className="text-mute">Sort</span>
      <select
        value={params.get("sort") ?? "newest"}
        onChange={(e) => set({ sort: e.target.value === "newest" ? undefined : e.target.value })}
        className="min-w-0 appearance-none truncate bg-transparent pr-1 text-ink focus:outline-none"
      >
        <option value="newest">Newest first</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
      </select>
      <ChevronDown aria-hidden className="pointer-events-none -ml-5 size-4 shrink-0 text-ink-soft lg:absolute lg:right-3.5 lg:ml-0" strokeWidth={1.25} />
    </label>
  );
}

/* ── Applied filters ─────────────────────────────────────────── */

export function ActiveFilters() {
  const { params, set, toggle, clear, list } = useFilters();
  const tokens: { label: string; remove: () => void }[] = [];
  for (const b of list("brand")) tokens.push({ label: b, remove: () => toggle("brand", b) });
  const size = params.get("size");
  if (size) tokens.push({ label: `EU ${size}`, remove: () => set({ size: undefined }) });
  for (const c of list("condition")) {
    if (c in CONDITIONS) tokens.push({ label: CONDITIONS[c as ConditionGrade].label, remove: () => toggle("condition", c) });
  }
  const min = params.get("min");
  const max = params.get("max");
  if (min || max) {
    const label = min && max ? `${rs(+min)} – ${rs(+max)}` : min ? `From ${rs(+min)}` : `Up to ${rs(+max!)}`;
    tokens.push({ label, remove: () => set({ min: undefined, max: undefined }) });
  }
  const type = params.get("type");
  if (type) tokens.push({ label: type === "auction" ? "Auctions" : "Buy now", remove: () => set({ type: undefined }) });
  if (!tokens.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Applied filters">
      {tokens.map((t) => (
        <button
          key={t.label}
          type="button"
          onClick={t.remove}
          aria-label={`Remove ${t.label}`}
          className="group flex h-8 items-center gap-2 rounded-full border border-ember/25 bg-ember-wash/60 pl-3.5 pr-2 text-[0.8125rem] text-ink backdrop-blur-md transition-colors hover:bg-ember-wash"
        >
          {t.label}
          <span className="grid size-5 place-items-center rounded-full bg-white/70 text-ember transition-transform duration-300 group-hover:rotate-90">
            <X className="size-3" strokeWidth={2} />
          </span>
        </button>
      ))}
      <button type="button" onClick={clear} className="ml-1 text-[0.8125rem] text-ink-soft underline decoration-line-strong underline-offset-4 hover:text-ember hover:decoration-ember">
        Clear all
      </button>
    </div>
  );
}

/* ── Refine panel (size, condition, price) ───────────────────── */

function Group({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-ink/[0.08] pt-6 first:border-t-0 first:pt-0">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden className="mb-4 flex items-baseline justify-between gap-3">
        <span className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-ink">{title}</span>
        {hint ? <span className="text-xs text-mute">{hint}</span> : null}
      </div>
      {children}
    </fieldset>
  );
}

function ConditionMeter({ grade, on }: { grade: ConditionGrade; on: boolean }) {
  const level = CONDITION_ORDER.length - CONDITION_ORDER.indexOf(grade); // 5 = deadstock … 1 = good
  return (
    <span aria-hidden className="flex items-end gap-[3px]">
      {CONDITION_ORDER.map((_, i) => (
        <span
          key={i}
          style={{ height: `${6 + i * 2.5}px` }}
          className={`w-[3px] rounded-full transition-colors ${i < level ? (on ? "bg-cream" : "bg-ember") : on ? "bg-cream/25" : "bg-ink/15"}`}
        />
      ))}
    </span>
  );
}

// Two thumbs on one track. Values commit to the URL when a thumb is released.
function PriceSlider({ floor, ceil }: { floor: number; ceil: number }) {
  const { params, set } = useFilters();
  const clamp = (n: number) => Math.min(ceil, Math.max(floor, n));
  const urlLo = params.get("min") ? clamp(+params.get("min")!) : floor;
  const urlHi = params.get("max") ? clamp(+params.get("max")!) : ceil;
  const [lo, setLo] = useState(urlLo);
  const [hi, setHi] = useState(urlHi);
  const [synced, setSynced] = useState(`${urlLo}-${urlHi}`);
  if (synced !== `${urlLo}-${urlHi}`) {
    // The URL changed elsewhere (a quick range, a removed chip): follow it.
    setSynced(`${urlLo}-${urlHi}`);
    setLo(urlLo);
    setHi(urlHi);
  }
  const pct = (n: number) => ((n - floor) / (ceil - floor || 1)) * 100;
  const commit = () => set({ min: lo > floor ? String(lo) : undefined, max: hi < ceil ? String(hi) : undefined });
  const thumb = { onPointerUp: commit, onKeyUp: commit, onTouchEnd: commit };

  return (
    <div>
      <p className="mb-4 flex items-baseline justify-between text-sm">
        <span className="font-medium tabular-nums text-ink">{rs(lo)}</span>
        <span aria-hidden className="mx-3 h-px flex-1 bg-ink/10" />
        <span className="font-medium tabular-nums text-ink">
          {rs(hi)}
          {hi === ceil ? "+" : ""}
        </span>
      </p>
      <div className="relative h-6">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-ink/10" />
        <span aria-hidden className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-ember" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
        <input
          type="range"
          aria-label="Lowest price"
          min={floor}
          max={ceil}
          step={PRICE_STEP}
          value={lo}
          onChange={(e) => setLo(Math.min(+e.target.value, hi - PRICE_STEP))}
          {...thumb}
          className="dual-range"
        />
        <input
          type="range"
          aria-label="Highest price"
          min={floor}
          max={ceil}
          step={PRICE_STEP}
          value={hi}
          onChange={(e) => setHi(Math.max(+e.target.value, lo + PRICE_STEP))}
          {...thumb}
          className="dual-range"
        />
      </div>
    </div>
  );
}

function RefinePanel({ facets }: { facets: FacetCounts }) {
  const { params, set, toggle, list, pending } = useFilters();
  const size = params.get("size");
  const conditions = list("condition");
  const min = params.get("min") ?? "";
  const max = params.get("max") ?? "";
  const { floor, ceil } = facets.price;
  // Quick ranges, split evenly across what is actually in stock.
  const third = Math.round((ceil - floor) / 3 / PRICE_STEP) * PRICE_STEP || PRICE_STEP;
  const quick = [
    { label: `Under ${rs(floor + third)}`, max: floor + third },
    { label: `${rs(floor + third)} – ${rs(floor + third * 2)}`, min: floor + third, max: floor + third * 2 },
    { label: `${rs(floor + third * 2)} and up`, min: floor + third * 2 },
  ];

  return (
    <div className={`flex flex-col gap-7 transition-opacity duration-300 ${pending ? "opacity-60" : ""}`}>
      {config.auctionsEnabled ? (
        <Group title="How to buy">
          <div className="grid grid-cols-3 gap-1 rounded-full border border-white/80 bg-white/40 p-1">
            {[
              [undefined, "All"],
              ["buy_now", "Buy now"],
              ["auction", "Auction"],
            ].map(([value, label]) => {
              const on = (params.get("type") ?? undefined) === value;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set({ type: value })}
                  className={`h-9 rounded-full text-[0.8125rem] transition-all duration-300 ${on ? chipOn : "text-ink-soft hover:text-ink"}`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </Group>
      ) : null}

      <Group title="Size" hint="EU">
        <div className="grid grid-cols-5 gap-1.5">
          {facets.sizes.map(([s, count]) => {
            const on = size === s;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                aria-label={`EU ${s}, ${count} ${count === 1 ? "pair" : "pairs"}`}
                onClick={() => set({ size: on ? undefined : s })}
                className={`relative grid aspect-square place-items-center rounded-2xl text-sm font-medium transition-all duration-300 ease-calm ${on ? chipOn : chipIdle}`}
              >
                {s}
                <span aria-hidden className={`absolute right-1.5 top-1.5 text-[0.5625rem] tabular-nums ${on ? "text-cream/55" : "text-mute"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Condition" hint="Taller bars, less wear">
        <div className="flex flex-col gap-1.5">
          {CONDITION_ORDER.map((c) => {
            const on = conditions.includes(c);
            const count = facets.conditions[c] ?? 0;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                disabled={!count && !on}
                onClick={() => toggle("condition", c)}
                title={CONDITIONS[c].note}
                className={`group flex items-center gap-3.5 rounded-2xl px-3.5 py-3 text-left transition-all duration-300 ease-calm disabled:cursor-not-allowed disabled:opacity-40 ${on ? chipOn : chipIdle}`}
              >
                <ConditionMeter grade={c} on={on} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{CONDITIONS[c].label}</span>
                  <span className={`block text-xs leading-snug ${on ? "text-cream/65" : "text-ink-soft"}`}>{CONDITIONS[c].note}</span>
                </span>
                <span className={`text-xs tabular-nums ${on ? "text-cream/60" : "text-mute"}`}>{count}</span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Price">
        <PriceSlider floor={floor} ceil={ceil} />
        <div className="mt-5 flex flex-wrap gap-1.5">
          {quick.map((r) => {
            const on = min === (r.min ? String(r.min) : "") && max === (r.max ? String(r.max) : "");
            return (
              <button
                key={r.label}
                type="button"
                aria-pressed={on}
                onClick={() => set(on ? { min: undefined, max: undefined } : { min: r.min?.toString(), max: r.max?.toString() })}
                className={`h-8 rounded-full px-3 text-xs transition-all duration-300 ${on ? chipOn : chipIdle}`}
              >
                {r.label}
              </button>
            );
          })}
        </div>
      </Group>
    </div>
  );
}

/* ── Where the panel lives ───────────────────────────────────── */

export function RefineButton({ facets, count }: { facets: FacetCounts; count: number }) {
  const [open, setOpen] = useState(false);
  const { activeCount, clear } = useFilters();
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex h-12 flex-1 items-center justify-center gap-2 text-sm text-ink transition-colors hover:bg-white/40 lg:h-10 lg:flex-none lg:shrink-0 lg:justify-start lg:rounded-full lg:pl-4 lg:pr-3 ${chipOnLg}`}
      >
        <SlidersHorizontal className="size-4" strokeWidth={1.25} />
        Refine
        {activeCount ? <span className="grid size-5 place-items-center rounded-full bg-ember text-[0.6875rem] tabular-nums text-white">{activeCount}</span> : null}
      </button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Refine" surface="bg-cream/75 backdrop-blur-2xl backdrop-saturate-150">
        <div className="flex-1 overflow-y-auto px-5 pb-8 pt-5">
          <RefinePanel facets={facets} />
        </div>
        <div className="flex gap-2 border-t border-ink/10 bg-white/30 p-4 backdrop-blur-xl">
          <button type="button" onClick={clear} className={`h-12 rounded-full px-5 text-sm ${chipIdle}`}>
            Clear
          </button>
          <button type="button" onClick={() => setOpen(false)} className="h-12 flex-1 rounded-full bg-ink text-sm text-cream">
            Show {count} {count === 1 ? "pair" : "pairs"}
          </button>
        </div>
      </Drawer>
    </>
  );
}
