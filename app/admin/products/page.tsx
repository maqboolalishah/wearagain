import Link from "next/link";
import { PageHeader, Panel, Table } from "@/components/admin/ui";
import { ProductImage } from "@/components/product-image";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { data } from "@/lib/data";
import { formatMoney } from "@/lib/format";

export const metadata = { title: "Products" };

export default async function AdminProducts({ searchParams }: PageProps<"/admin/products">) {
  const [products, settings, { saved }] = await Promise.all([data.adminListProducts(), data.getSettings(), searchParams]);
  return (
    <>
      <PageHeader title="Products" action={<Link href="/admin/products/new" className={buttonClass("primary", "sm")}>Add product</Link>}>
        {products.length} pairs. Archive a pair to hide it without losing its history.
      </PageHeader>
      {saved ? <p className="mb-4 border-l-2 border-ember bg-ember-wash px-4 py-3 text-sm text-ember" role="status">Saved.</p> : null}
      <Panel>
        <Table head={["", "Pair", "Size", "Type", "Price", "Status", ""]} empty={products.length ? undefined : "No products yet. Add your first pair."}>
          {products.map((p) => (
            <tr key={p.id} className="hover:bg-paper">
              <td className="w-16 px-5 py-3">
                <div className="relative size-12 bg-paper">
                  <ProductImage src={p.images[0]?.src} alt="" sizes="48px" />
                </div>
              </td>
              <td className="px-5 py-3">
                <p className="font-medium">
                  {p.brand} {p.model}
                </p>
                <p className="text-xs text-ink-soft">{p.colorway}</p>
              </td>
              <td className="px-5 py-3">EU {p.sizeEu}</td>
              <td className="px-5 py-3">{p.saleType === "auction" ? "Auction" : "Buy Now"}</td>
              <td className="px-5 py-3">{p.price !== null ? formatMoney(p.price, settings.currency) : "—"}</td>
              <td className="px-5 py-3">
                <span className="flex gap-1.5">
                  <Badge tone={p.status === "live" ? "ember" : "neutral"}>{p.status}</Badge>
                  {p.featured ? <Badge>Featured</Badge> : null}
                </span>
              </td>
              <td className="px-5 py-3 text-right">
                <Link href={`/admin/products/${p.id}`} className="text-xs underline underline-offset-4">
                  Edit
                </Link>
              </td>
            </tr>
          ))}
        </Table>
      </Panel>
    </>
  );
}
