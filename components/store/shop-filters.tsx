"use client";

import { SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Drawer } from "@/components/ui/drawer";
import { config } from "@/lib/config";
import { CONDITIONS, type ConditionGrade } from "@/lib/types";

interface Props {
  brands: string[];
  sizes: string[];
  count: number;
}

export function ShopFilters(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex items-center justify-between gap-4 border-y border-line py-3 lg:hidden">
        <button type="button" onClick={() => setOpen(true)} className="label flex items-center gap-2 text-ink">
          <SlidersHorizontal className="size-4" strokeWidth={1.25} /> Filter
        </button>
        <SortSelect />
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title="Filter">
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <FilterPanel {...props} />
        </div>
        <div className="border-t border-line p-6">
          <button type="button" onClick={() => setOpen(false)} className="h-12 w-full bg-ink text-xs font-medium uppercase tracking-[0.18em] text-cream">
            Show {props.count} {props.count === 1 ? "pair" : "pairs"}
          </button>
        </div>
      </Drawer>
      <aside className="hidden lg:block" aria-label="Filters">
        <FilterPanel {...props} />
      </aside>
    </>
  );
}

function useParam() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  function set(key: string, value: string | undefined) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    startTransition(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }));
  }
  function toggle(key: string, value: string) {
    const current = params.get(key)?.split(",").filter(Boolean) ?? [];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    set(key, next.join(",") || undefined);
  }
  function clear() {
    const sort = params.get("sort");
    startTransition(() => router.replace(sort ? `${pathname}?sort=${sort}` : pathname, { scroll: false }));
  }
  return { params, set, toggle, clear, pending, router, pathname, startTransition };
}

export function SortSelect() {
  const { params, set } = useParam();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="label">Sort</span>
      <select
        value={params.get("sort") ?? "newest"}
        onChange={(e) => set("sort", e.target.value === "newest" ? undefined : e.target.value)}
        className="bg-transparent py-1 text-sm focus:outline-none"
      >
        <option value="newest">Newest</option>
        <option value="price_asc">Price, low to high</option>
        <option value="price_desc">Price, high to low</option>
      </select>
    </label>
  );
}

function FilterPanel({ brands, sizes }: Props) {
  const { params, set, toggle, clear, pending, router, pathname, startTransition } = useParam();
  const selected = (key: string) => params.get(key)?.split(",") ?? [];
  const hasFilters = ["brand", "size", "condition", "min", "max", "type"].some((k) => params.has(k));

  return (
    <div className={`flex flex-col gap-9 transition-opacity ${pending ? "opacity-60" : ""}`}>
      {config.auctionsEnabled ? (
        <FilterGroup title="Buy">
          {[
            [undefined, "All"],
            ["buy_now", "Buy Now"],
            ["auction", "Auction"],
          ].map(([value, label]) => (
            <Option key={label} checked={(params.get("type") ?? undefined) === value} type="radio" name="type" onChange={() => set("type", value)}>
              {label}
            </Option>
          ))}
        </FilterGroup>
      ) : null}
      <FilterGroup title="Brand">
        {brands.map((b) => (
          <Option key={b} checked={selected("brand").includes(b)} onChange={() => toggle("brand", b)}>
            {b}
          </Option>
        ))}
      </FilterGroup>
      <FilterGroup title="Size (EU)">
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => {
            const active = params.get("size") === s;
            return (
              <button
                key={s}
                type="button"
                aria-pressed={active}
                onClick={() => set("size", active ? undefined : s)}
                className={`h-9 min-w-12 border px-2 text-sm transition-colors ${active ? "border-ink bg-ink text-cream" : "border-line-strong hover:border-ink"}`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </FilterGroup>
      <FilterGroup title="Condition">
        {(Object.keys(CONDITIONS) as ConditionGrade[]).map((c) => (
          <Option key={c} checked={selected("condition").includes(c)} onChange={() => toggle("condition", c)}>
            {CONDITIONS[c].label}
          </Option>
        ))}
      </FilterGroup>
      <FilterGroup title="Price">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const next = new URLSearchParams(params);
            for (const key of ["min", "max"]) {
              const v = String(f.get(key) ?? "").replace(/[^0-9]/g, "");
              if (v) next.set(key, v);
              else next.delete(key);
            }
            startTransition(() => router.replace(`${pathname}?${next}`, { scroll: false }));
          }}
        >
          <input name="min" inputMode="numeric" aria-label="Minimum price" placeholder="Min" defaultValue={params.get("min") ?? ""} className="h-10 w-full border border-line-strong px-2 text-sm focus:border-ink focus:outline-none" />
          <span className="text-mute">to</span>
          <input name="max" inputMode="numeric" aria-label="Maximum price" placeholder="Max" defaultValue={params.get("max") ?? ""} className="h-10 w-full border border-line-strong px-2 text-sm focus:border-ink focus:outline-none" />
          <button type="submit" className="label h-10 shrink-0 px-2 text-ink">
            Go
          </button>
        </form>
      </FilterGroup>
      {hasFilters ? (
        <button
          type="button"
          onClick={clear}
          className="label self-start border-b border-ink/40 pb-1 text-ink"
        >
          Clear filters
        </button>
      ) : null}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="label mb-4">{title}</legend>
      <div className="flex flex-col gap-2.5">{children}</div>
    </fieldset>
  );
}

function Option({ checked, onChange, children, type = "checkbox", name }: { checked: boolean; onChange: () => void; children: React.ReactNode; type?: "checkbox" | "radio"; name?: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-soft hover:text-ink">
      <input type={type} name={name} checked={checked} onChange={onChange} className="size-4 accent-ink" />
      {children}
    </label>
  );
}
