import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { PageHeader } from "@/components/admin/ui";
import { data } from "@/lib/data";

export const metadata = { title: "Edit product" };

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  const product = await data.adminGetProduct((await params).id);
  if (!product) notFound();
  return (
    <>
      <PageHeader
        title={`${product.brand} ${product.model}`}
        action={
          product.status !== "draft" && product.status !== "archived" ? (
            <Link href={`/shop/${product.slug}`} className="text-xs underline underline-offset-4">
              View in store
            </Link>
          ) : undefined
        }
      >
        {product.colorway}
      </PageHeader>
      <ProductForm product={product} />
    </>
  );
}
