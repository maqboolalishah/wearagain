"use client";

import { ArrowDown, ArrowUp, GripVertical, X } from "lucide-react";
import { CldUploadButton } from "next-cloudinary";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveProduct } from "@/app/actions/admin";
import { ProductImage } from "@/components/product-image";
import { Button, buttonClass } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/input";
import { config } from "@/lib/config";
import type { ProductInput } from "@/lib/schemas";
import { CONDITIONS, type ConditionGrade, type Product } from "@/lib/types";

type Img = ProductInput["images"][number];

const empty: ProductInput = {
  brand: "",
  model: "",
  colorway: "",
  sizeEu: "",
  sizeUk: "",
  sizeUs: "",
  condition: "excellent",
  conditionNotes: "",
  authenticity: "verified",
  description: "",
  story: "",
  releaseYear: null,
  saleType: "buy_now",
  price: null,
  status: "draft",
  featured: false,
  images: [],
};

function fromProduct(p: Product): ProductInput {
  return {
    brand: p.brand,
    model: p.model,
    colorway: p.colorway,
    sizeEu: p.sizeEu,
    sizeUk: p.sizeUk,
    sizeUs: p.sizeUs,
    condition: p.condition,
    conditionNotes: p.conditionNotes,
    authenticity: p.authenticity,
    description: p.description,
    story: p.story,
    releaseYear: p.releaseYear,
    saleType: p.saleType,
    price: p.price,
    status: p.status,
    featured: p.featured,
    images: p.images.map((i) => ({ src: i.src, alt: i.alt, isSpinFrame: i.isSpinFrame })),
  };
}

export function ProductForm({ product }: { product: Product | null }) {
  const [form, setForm] = useState<ProductInput>(product ? fromProduct(product) : empty);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) => setForm((f) => ({ ...f, [key]: value }));
  const text = (key: "brand" | "model" | "colorway" | "sizeEu" | "sizeUk" | "sizeUs" | "conditionNotes" | "description" | "story") => ({
    id: key,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const result = await saveProduct(product?.id ?? null, form);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-6">
        <section className="flex flex-col gap-5 border border-line bg-cream p-6">
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Brand" htmlFor="brand">
              <Input required {...text("brand")} />
            </Field>
            <Field label="Model" htmlFor="model">
              <Input required {...text("model")} />
            </Field>
            <Field label="Colorway" htmlFor="colorway">
              <Input required {...text("colorway")} />
            </Field>
            <Field label="Size EU" htmlFor="sizeEu">
              <Input required {...text("sizeEu")} />
            </Field>
            <Field label="Size UK" htmlFor="sizeUk">
              <Input required {...text("sizeUk")} />
            </Field>
            <Field label="Size US" htmlFor="sizeUs">
              <Input required {...text("sizeUs")} />
            </Field>
            <Field label="Condition" htmlFor="condition">
              <Select id="condition" value={form.condition} onChange={(e) => set("condition", e.target.value as ConditionGrade)}>
                {(Object.keys(CONDITIONS) as ConditionGrade[]).map((c) => (
                  <option key={c} value={c}>
                    {CONDITIONS[c].label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Authenticity" htmlFor="authenticity">
              <Select id="authenticity" value={form.authenticity} onChange={(e) => set("authenticity", e.target.value as ProductInput["authenticity"])}>
                <option value="verified">Authenticated</option>
                <option value="pending">Pending</option>
              </Select>
            </Field>
            <Field label="Release year" htmlFor="releaseYear">
              <Input id="releaseYear" inputMode="numeric" value={form.releaseYear ?? ""} onChange={(e) => set("releaseYear", e.target.value ? Number(e.target.value) : null)} />
            </Field>
          </div>
          <Field label="Condition report" htmlFor="conditionNotes" hint="Name every flaw: creasing, sole wear, marks, missing extras.">
            <Textarea {...text("conditionNotes")} />
          </Field>
          <Field label="Description" htmlFor="description">
            <Textarea {...text("description")} />
          </Field>
          <Field label="Story and provenance" htmlFor="story">
            <Textarea {...text("story")} />
          </Field>
        </section>

        <ImageManager images={form.images} onChange={(images) => set("images", images)} />
      </div>

      <aside className="flex flex-col gap-6 xl:sticky xl:top-10 xl:self-start">
        <section className="flex flex-col gap-5 border border-line bg-cream p-6">
          <Field label="Status" htmlFor="status" hint="Only Live pairs appear in the shop.">
            <Select id="status" value={form.status} onChange={(e) => set("status", e.target.value as ProductInput["status"])}>
              <option value="draft">Draft</option>
              <option value="live">Live</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
              <option value="archived">Archived</option>
            </Select>
          </Field>
          <Field label="Sale type" htmlFor="saleType" hint="For auctions, create the auction from the Auctions page after saving.">
            <Select id="saleType" value={form.saleType} onChange={(e) => set("saleType", e.target.value as ProductInput["saleType"])}>
              <option value="buy_now">Buy Now</option>
              <option value="auction">Auction</option>
            </Select>
          </Field>
          {form.saleType === "buy_now" ? (
            <Field label="Price" htmlFor="price">
              <Input id="price" inputMode="numeric" value={form.price ?? ""} onChange={(e) => set("price", e.target.value ? Number(e.target.value.replace(/[^0-9]/g, "")) : null)} />
            </Field>
          ) : null}
          <Checkbox checked={form.featured} onChange={(e) => set("featured", e.target.checked)} label="Featured on the homepage" />
        </section>
        {error ? (
          <p className="text-sm text-alert" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" pending={pending}>
          {product ? "Save changes" : "Create product"}
        </Button>
      </aside>
    </form>
  );
}

function ImageManager({ images, onChange }: { images: Img[]; onChange: (images: Img[]) => void }) {
  const [dragging, setDragging] = useState<number | null>(null);
  const [path, setPath] = useState("");
  // Several uploads can finish in a row; keep the latest list so none are lost.
  const imagesRef = useRef(images);
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  function move(from: number, to: number) {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  }

  return (
    <section className="border border-line bg-cream p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="label text-ink">Photos</h2>
          <p className="mt-1 text-xs text-ink-soft">Drag to reorder. The first photo is the cover. Mark 8+ photos as spin frames for a 360° view.</p>
        </div>
        {config.cloudinary.enabled ? (
          <CldUploadButton
            signatureEndpoint="/api/cloudinary/sign"
            options={{ multiple: true, folder: "wearagain/products", sources: ["local", "camera"], clientAllowedFormats: ["jpg", "jpeg", "png", "webp", "heic"] }}
            onSuccess={(result) => {
              const info = result.info;
              if (info && typeof info === "object" && "public_id" in info) {
                const publicId = String(info.public_id);
                imagesRef.current = [...imagesRef.current, { src: publicId, alt: "", isSpinFrame: false }];
                onChange(imagesRef.current);
              }
            }}
            className={buttonClass("secondary", "sm")}
          >
            Upload photos
          </CldUploadButton>
        ) : (
          <div className="flex gap-2">
            <input
              value={path}
              onChange={(e) => setPath(e.target.value)}
              placeholder="/demo/… or https://…"
              aria-label="Image path or URL"
              className="h-9 w-56 border border-line-strong px-2 text-sm focus:border-ink focus:outline-none"
            />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                if (!path.trim()) return;
                onChange([...images, { src: path.trim(), alt: "", isSpinFrame: false }]);
                setPath("");
              }}
            >
              Add
            </Button>
          </div>
        )}
      </div>
      {!config.cloudinary.enabled ? <p className="mb-4 text-xs text-ember">Add your Cloudinary keys to upload photos directly. Until then, paste an image path or URL.</p> : null}
      {images.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img, i) => (
            <li
              key={`${img.src}-${i}`}
              draggable
              onDragStart={() => setDragging(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragging !== null) move(dragging, i);
                setDragging(null);
              }}
              className={`border bg-paper ${dragging === i ? "border-ink opacity-60" : "border-line"}`}
            >
              <div className="relative aspect-square cursor-grab active:cursor-grabbing">
                <ProductImage src={img.src} alt={img.alt || "Product photo"} sizes="200px" />
                <GripVertical className="absolute left-1.5 top-1.5 size-4 text-ink-soft" aria-hidden />
                {i === 0 ? <span className="label absolute bottom-1.5 left-1.5 bg-cream px-1.5 py-0.5">Cover</span> : null}
              </div>
              <div className="flex flex-col gap-2 p-2">
                <input
                  value={img.alt}
                  onChange={(e) => onChange(images.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
                  placeholder="Alt text"
                  aria-label={`Alt text for photo ${i + 1}`}
                  className="h-8 w-full border border-line bg-cream px-2 text-xs focus:border-ink focus:outline-none"
                />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs text-ink-soft">
                    <input type="checkbox" checked={img.isSpinFrame} onChange={(e) => onChange(images.map((x, j) => (j === i ? { ...x, isSpinFrame: e.target.checked } : x)))} className="accent-ink" />
                    Spin
                  </label>
                  <span className="flex">
                    <button type="button" onClick={() => move(i, i - 1)} className="p-1 text-ink-soft hover:text-ink" aria-label="Move earlier">
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button type="button" onClick={() => move(i, i + 1)} className="p-1 text-ink-soft hover:text-ink" aria-label="Move later">
                      <ArrowDown className="size-3.5" />
                    </button>
                    <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))} className="p-1 text-ink-soft hover:text-alert" aria-label="Remove photo">
                      <X className="size-3.5" />
                    </button>
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="border border-dashed border-line-strong px-5 py-10 text-center text-sm text-ink-soft">No photos yet.</p>
      )}
    </section>
  );
}
