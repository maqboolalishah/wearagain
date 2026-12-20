import { ProductForm } from "@/components/admin/product-form";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "New product" };

export default function NewProduct() {
  return (
    <>
      <PageHeader title="New product">Save as Draft while you add photos, then set it Live.</PageHeader>
      <ProductForm product={null} />
    </>
  );
}
