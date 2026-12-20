import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";

export const alt = "wearagain: thrift pre-owned shoes from Rs 4,000";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social preview. Uses /public/brand/logo.png when present, otherwise the wordmark.
export default async function OpenGraphImage() {
  let logo: string | null = null;
  if (brand.logo?.endsWith(".png")) {
    const file = await readFile(join(process.cwd(), "public", brand.logo)).catch(() => null);
    if (file) logo = `data:image/png;base64,${file.toString("base64")}`;
  }
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f3eee3", color: "#111111" }}>
        {logo ? <img src={logo} alt="" height={120} /> : <div style={{ fontSize: 120, fontFamily: "sans-serif", letterSpacing: -2 }}>wearagain</div>}
        <div style={{ width: 80, height: 2, background: "#d9541e", margin: "36px 0" }} />
        <div style={{ fontSize: 26, letterSpacing: 8, textTransform: "uppercase", color: "#55514a" }}>Thrift · Checked · From Rs 4,000</div>
      </div>
    ),
    size,
  );
}
