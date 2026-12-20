import "server-only";
import { notFound } from "next/navigation";
import { data } from "./data";
import type { Viewer } from "./types";

// Every admin page and action calls this. The database enforces the same rule with RLS.
export async function requireAdmin(): Promise<Viewer> {
  const viewer = await data.getViewer();
  if (!viewer || viewer.role !== "admin") notFound();
  return viewer;
}
