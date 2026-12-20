"use client";

import { Rotate3d, ZoomIn } from "lucide-react";
import { useState } from "react";
import { ProductImage } from "@/components/product-image";
import { Modal } from "@/components/ui/modal";
import type { ProductImage as Img } from "@/lib/types";
import { SpinViewer } from "./spin-viewer";

export function Gallery({ images, title }: { images: Img[]; title: string }) {
  const photos = images.filter((i) => !i.isSpinFrame);
  const frames = images.filter((i) => i.isSpinFrame);
  const canSpin = frames.length >= 8;
  const [index, setIndex] = useState(0);
  const [spin, setSpin] = useState(false);
  const [zoom, setZoom] = useState(false);
  const current = photos[index] ?? photos[0];

  return (
    <div className="grid min-w-0 gap-3 md:grid-cols-[80px_minmax(0,1fr)] md:gap-4">
      <div className="relative aspect-square w-full overflow-hidden border border-line bg-paper md:col-start-2 md:row-start-1">
        {spin && canSpin ? (
          <SpinViewer frames={frames} title={title} />
        ) : (
          <button type="button" onClick={() => setZoom(true)} className="group absolute inset-0 cursor-zoom-in" aria-label="Zoom image">
            <ProductImage src={current?.src} alt={current?.alt ?? title} sizes="(min-width: 1024px) 55vw, 100vw" priority />
            <span className="absolute bottom-4 right-4 grid size-10 place-items-center rounded-full bg-cream/90 text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              <ZoomIn className="size-4" strokeWidth={1.25} />
            </span>
          </button>
        )}
        {canSpin ? (
          <button
            type="button"
            onClick={() => setSpin(!spin)}
            aria-pressed={spin}
            className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-cream/90 px-3 py-1.5 text-[0.625rem] font-medium uppercase tracking-[0.18em] shadow-soft"
          >
            <Rotate3d className="size-3.5" strokeWidth={1.25} /> {spin ? "Photos" : "360° view"}
          </button>
        ) : null}
      </div>
      {photos.length > 1 ? (
        <ul className="flex gap-2 overflow-x-auto md:col-start-1 md:row-start-1 md:flex-col" aria-label="Product photos">
          {photos.map((img, i) => (
            <li key={img.id} className="shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIndex(i);
                  setSpin(false);
                }}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index && !spin}
                className={`relative block size-18 overflow-hidden border bg-paper transition-colors md:size-20 ${i === index && !spin ? "border-ink" : "border-line hover:border-line-strong"}`}
              >
                <ProductImage src={img.src} alt="" sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <Modal open={zoom} onClose={() => setZoom(false)} title={title}>
        <ZoomPane src={current?.src} alt={current?.alt ?? title} />
      </Modal>
    </div>
  );
}

// Follows the pointer to inspect details up close.
function ZoomPane({ src, alt }: { src: string | undefined; alt: string }) {
  const [origin, setOrigin] = useState("50% 50%");
  return (
    <div
      className="relative aspect-square overflow-hidden bg-paper"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      <div className="absolute inset-0 scale-[2.2]" style={{ transformOrigin: origin }}>
        <ProductImage src={src} alt={alt} sizes="(min-width: 640px) 1000px, 200vw" fit="contain" />
      </div>
    </div>
  );
}
