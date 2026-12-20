import { CldImage } from "next-cloudinary";
import Image from "next/image";
import { config } from "@/lib/config";

// The only place that decides where a product image comes from.
// Paths and URLs ("/demo/x.svg", "https://...") load directly; anything else is a Cloudinary public_id.
export function isCloudinaryId(src: string): boolean {
  return !src.startsWith("/") && !/^https?:\/\//.test(src);
}

interface Props {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  // "cover" fills the frame (photos); "contain" shows the whole image (zoom view, drawings).
  fit?: "cover" | "contain";
}

export function ProductImage({ src, alt, sizes, priority, className = "", fit }: Props) {
  const cls = `${(fit ?? (src?.endsWith(".svg") ? "contain" : "cover")) === "cover" ? "object-cover" : "object-contain"} ${className}`;
  if (!src || (isCloudinaryId(src) && !config.cloudinary.enabled)) {
    return <div className="absolute inset-0 bg-paper" role="img" aria-label={alt} />;
  }
  if (isCloudinaryId(src)) {
    return (
      <CldImage
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        format="auto"
        quality="auto"
        className={cls}
      />
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={src.endsWith(".svg")} className={cls} />;
}
