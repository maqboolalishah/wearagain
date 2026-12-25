"use client";

import { ChevronLeft, ChevronRight, Rotate3d } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { isCloudinaryId, ProductImage } from "@/components/product-image";
import { config } from "@/lib/config";
import type { ProductImage as Img } from "@/lib/types";
import { Loupe } from "./loupe";
import { SpinViewer } from "./spin-viewer";

// Phones with motion allowed: the photos change on their own.
const AUTO_MS = 3000;
const autoQuery = "(max-width: 1023px) and (prefers-reduced-motion: no-preference)";
const subscribeAuto = (onChange: () => void) => {
  const mq = matchMedia(autoQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

interface PhotoInfo {
  color: string; // the photo's background: the average colour of its border
  dark: boolean;
  ratio: number; // width / height
}

// Reads each photo once from a tiny copy on a canvas: its shape (so phones can show it whole), and the average
// colour of a thin strip around its border (its background), so the space beside it can take that colour. A photo that can't be read
// (another site without CORS) is simply left out, and the page background shows instead.
function usePhotoInfo(srcs: string[]) {
  const [info, setInfo] = useState<Record<string, PhotoInfo>>({});
  const key = srcs.join("|");
  useEffect(() => {
    let live = true;
    for (const src of key.split("|").filter(Boolean)) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const ratio = img.naturalWidth / img.naturalHeight || 1;
          const w = 48;
          const h = Math.max(1, Math.round(w / ratio));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, w, h);
          const { data } = ctx.getImageData(0, 0, w, h);
          const sx = Math.max(2, Math.round(w * 0.08));
          const sy = Math.max(2, Math.round(h * 0.08));
          let r = 0, g = 0, b = 0, n = 0;
          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              if (x >= sx && x < w - sx && y >= sy && y < h - sy) continue; // border strip only
              const o = (y * w + x) * 4;
              if (data[o + 3] < 128) continue; // skip transparent pixels
              r += data[o];
              g += data[o + 1];
              b += data[o + 2];
              n++;
            }
          }
          if (!live || !n) return;
          [r, g, b] = [r / n, g / n, b / n];
          const dark = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.5;
          setInfo((prev) => ({ ...prev, [src]: { color: `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`, dark, ratio } }));
        } catch {
          // The canvas is tainted (no CORS): keep the page background.
        }
      };
      img.src = isCloudinaryId(src) ? `https://res.cloudinary.com/${config.cloudinary.cloudName}/image/upload/f_png,w_96/${src}` : src;
    }
    return () => {
      live = false;
    };
  }, [key]);
  return info;
}

// The product page's first screen, all in one section. Three layers:
//  1. a blurred, enlarged copy of the photo fills the whole section, so its colours tint everything;
//  2. the sharp photo sits on the left and melts into that blur toward the right, so its shade runs under the text
//     (toward the bottom on phones);
//  3. the size and price panels on the right, as frosted glass. (The page's header sits above this section.)
// Condition, details and the trust points live in their own sections below this one.
export function ProductHero({ images, title, aside }: { images: Img[]; title: string; aside: ReactNode }) {
  const photos = images.filter((i) => !i.isSpinFrame);
  const frames = images.filter((i) => i.isSpinFrame);
  const canSpin = frames.length >= 8;
  const many = photos.length > 1;
  const [index, setIndex] = useState(0);
  const [spin, setSpin] = useState(false);
  const swipe = useRef<number | null>(null);
  const current = photos[index] ?? photos[0];
  const info = usePhotoInfo(photos.map((p) => p.src ?? ""));
  const edge = current?.src ? info[current.src] : undefined;

  function go(i: number) {
    setSpin(false);
    setIndex((i + photos.length) % photos.length);
  }

  // Phones: move to the next photo every 3 seconds. Any change (a swipe, a tap on a dot) restarts the wait,
  // and it pauses while the 360° view is on.
  const auto = useSyncExternalStore(subscribeAuto, () => matchMedia(autoQuery).matches, () => false);
  useEffect(() => {
    if (!auto || !many || spin) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % photos.length), AUTO_MS);
    return () => clearTimeout(t);
  }, [auto, many, spin, index, photos.length]);

  const control =
    "grid size-10 place-items-center rounded-full text-ink transition-[color,background-color,transform] duration-300 ease-calm hover:bg-white/70 hover:text-ember active:scale-95";

  const controls = (
    <div className="flex items-center gap-1 rounded-full border border-white/60 bg-white/45 p-1 shadow-soft backdrop-blur-xl backdrop-saturate-150">
      {many ? (
        <>
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous photo"
            className={control}
          >
            <ChevronLeft className="size-4" strokeWidth={1.5} />
          </button>
          <div
            className="flex items-center gap-1.5 px-1"
            aria-label="Choose a photo"
          >
            {photos.map((img, i) => {
              const on = i === index && !spin;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={on}
                  className={`relative size-9 overflow-hidden rounded-full ring-2 transition-[box-shadow,opacity] duration-300 ease-calm ${
                    on
                      ? "opacity-100 ring-ink"
                      : "opacity-70 ring-transparent hover:opacity-100"
                  }`}
                >
                  <ProductImage src={img.src} alt="" sizes="36px" />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next photo"
            className={control}
          >
            <ChevronRight className="size-4" strokeWidth={1.5} />
          </button>
          {canSpin ? <span className="mx-1 h-5 w-px bg-ink/15" aria-hidden /> : null}
        </>
      ) : null}
      {canSpin ? (
        <button
          type="button"
          onClick={() => setSpin(!spin)}
          aria-pressed={spin}
          aria-label={spin ? "Show photos" : "360° view"}
          className={`${control} ${spin ? "bg-ink! text-cream!" : ""}`}
        >
          <Rotate3d className="size-4" strokeWidth={1.5} />
        </button>
      ) : null}
    </div>
  );

  return (
    <section
      className="relative isolate overflow-clip"
      aria-label={`${title} details`}
    >
      {/* Layer 1: the photo's own colours, blurred across the whole section. */}
      <div aria-hidden className="absolute inset-0 -z-20">
        {photos.map((img, i) => (
          <div
            key={img.id}
            className={`absolute inset-0 scale-125 blur-3xl saturate-150 transition-opacity duration-1000 ease-calm ${i === index ? "opacity-100" : "opacity-0"}`}
          >
            <ProductImage src={img.src} alt="" sizes="160px" />
          </div>
        ))}
        <div className="absolute inset-0 bg-cream/70 lg:bg-cream/30" />
      </div>


      {/* Layer 2: the sharp photo. Phones: full width, in the photo's own shape so none of it is cut off.
          Desktop: from the left edge to where the panels start. */}
      <div
        style={{ ["--ratio" as string]: edge?.ratio ?? 0.8 }}
        className="relative aspect-(--ratio) max-h-[85svh] w-full touch-pan-y lg:absolute lg:aspect-auto lg:max-h-none lg:w-auto lg:inset-y-0 lg:left-0 lg:right-[25.5rem] lg:h-auto lg:[mask-image:linear-gradient(to_left,transparent,black_8%)]"
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") swipe.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipe.current === null || spin || !many) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        }}
      >
        <div className="absolute inset-0">
          {spin && canSpin ? (
            <SpinViewer frames={frames} title={title} />
          ) : (
            <>
              {photos.map((img, i) => (
                <div
                  key={img.id}
                  className={`absolute inset-0 transition-opacity duration-700 ease-calm ${i === index ? "opacity-100" : "opacity-0"}`}
                  aria-hidden={i !== index || undefined}
                >
                  <ProductImage src={img.src} alt={img.alt ?? title} sizes="(min-width: 1024px) 75vw, 100vw" priority={i === 0} />
                </div>
              ))}
              <Loupe src={current?.src} />
            </>
          )}
          {/* Desktop: the photo controls are pinned to the photo, 5px from its bottom-left corner, and move with it. */}
          {many || canSpin ? <div className="absolute bottom-[5px] left-[5px] z-20 hidden lg:block">{controls}</div> : null}
          {/* Phones: no controls, the photos change on their own (and by swiping). Small centred dots show which one is in view. */}
          {many ? (
            <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1.5 lg:hidden" aria-label="Choose a photo">
              {photos.map((img, i) => (
                <button key={img.id} type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === index} className="grid h-6 place-items-center">
                  <span className={`block h-1.5 rounded-full transition-all duration-500 ease-calm ${i === index ? "w-5 bg-white" : "w-1.5 bg-white/55"} shadow-[0_0_0_1px_rgb(17_17_17/0.12)]`} />
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <p className="sr-only" aria-live="polite">
          Photo {index + 1} of {photos.length}
        </p>
      </div>

      {/* Desktop: the right side is filled with the photo's own background colour, read from its right edge,
          so the photo fades into a flat colour that matches it. It changes with the photo. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 hidden transition-[background-color] duration-700 ease-calm lg:block"
        style={edge ? { backgroundColor: edge.color } : undefined}
      />

      {/* Layer 3: the text, floating above the photo's shade. Empty space passes clicks through to the photo. */}
      <div className="container-wide pointer-events-none relative pb-10 pt-6 lg:flex lg:min-h-[calc(100svh-17rem)] lg:max-w-none lg:flex-col lg:py-12 lg:pl-[max(2rem,calc((100vw-1320px)/2+2rem))] lg:pr-6">
        {/* Phones: size and price under the photo. Desktop: the photo on the left, the text in one column on the right. */}
        <div className="grid flex-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
          {/* On a dark background (desktop), the panels swap ink and cream, so their text turns light and stays readable. */}
          <div
            data-tone={edge?.dark ? "dark" : undefined}
            className="pointer-events-auto flex min-w-0 flex-col gap-4 text-ink lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:data-[tone=dark]:[--color-cream:#111111] lg:data-[tone=dark]:[--color-ink-soft:rgb(243_238_227/0.78)] lg:data-[tone=dark]:[--color-ink:#f3eee3] lg:data-[tone=dark]:[--color-mute:rgb(243_238_227/0.62)]"
          >
            {aside}
          </div>
        </div>
      </div>
    </section>
  );
}
