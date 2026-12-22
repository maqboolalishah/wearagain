// Frosted glass surface, shared by the shop's toolbar, Refine panel and anything else that floats.
// Kept out of client modules so server components can use the class string too.
export const glass =
  "border border-white/70 bg-white/40 shadow-[0_10px_40px_-16px_rgb(17_17_17/0.22),inset_0_1px_0_rgb(255_255_255/0.6)] backdrop-blur-xl backdrop-saturate-150";

// The same surface, switched on only from the lg breakpoint (Tailwind needs the literal class names).
export const glassLg =
  "lg:border lg:border-white/70 lg:bg-white/40 lg:shadow-[0_10px_40px_-16px_rgb(17_17_17/0.22),inset_0_1px_0_rgb(255_255_255/0.6)] lg:backdrop-blur-xl lg:backdrop-saturate-150";

// The quiet glass for the product page: no shadow, a faint tint and an edge that melts into the page.
export const glassFlat = "border border-white/40 bg-white/20 backdrop-blur-lg";

// The product page's cards: fully see-through with no visible edge. The border stays (transparent)
// so a card can still light up burnt orange when clicked, without shifting its contents.
export const glassClear = "border border-transparent bg-transparent";
