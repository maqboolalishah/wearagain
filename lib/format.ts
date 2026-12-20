const moneyFormatters = new Map<string, Intl.NumberFormat>();

// One money format for the whole store. Prices are whole currency units.
export function formatMoney(amount: number, currency: string): string {
  let f = moneyFormatters.get(currency);
  if (!f) {
    f = new Intl.NumberFormat("en-PK", { style: "currency", currency, maximumFractionDigits: 0 });
    moneyFormatters.set(currency, f);
  }
  return f.format(amount);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function productTitle(p: { brand: string; model: string }): string {
  return `${p.brand} ${p.model}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
