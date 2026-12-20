import { CONDITIONS, type ConditionGrade, type ShopFilters } from "./types";

type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const list = (v: string | string[] | undefined) => one(v)?.split(",").filter(Boolean);
const num = (v: string | string[] | undefined) => {
  const n = Number(one(v));
  return one(v) && Number.isFinite(n) ? n : undefined;
};

// Filters live in the URL so a filtered view can be shared or bookmarked.
export function parseShopParams(params: Params): ShopFilters {
  const type = one(params.type);
  const sort = one(params.sort);
  return {
    brand: list(params.brand),
    size: one(params.size),
    condition: list(params.condition)?.filter((c): c is ConditionGrade => c in CONDITIONS),
    min: num(params.min),
    max: num(params.max),
    type: type === "buy_now" || type === "auction" ? type : undefined,
    sort: sort === "price_asc" || sort === "price_desc" ? sort : "newest",
  };
}
