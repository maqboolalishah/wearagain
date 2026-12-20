import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { data } from "@/lib/data";

// Signs uploads from the admin's Cloudinary widget. The API secret never leaves the server.
export async function POST(request: Request) {
  const viewer = await data.getViewer();
  if (viewer?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!secret) return NextResponse.json({ error: "Cloudinary is not configured" }, { status: 500 });

  const body = (await request.json()) as { paramsToSign?: Record<string, string | number> };
  const params = body.paramsToSign ?? {};
  const payload = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  const signature = createHash("sha1").update(payload + secret).digest("hex");
  return NextResponse.json({ signature });
}
