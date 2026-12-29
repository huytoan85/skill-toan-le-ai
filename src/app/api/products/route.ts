import { NextResponse } from "next/server";
import { getPublicProducts, getSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const [products, settings] = await Promise.all([
    getPublicProducts(),
    getSettings(),
  ]);
  return NextResponse.json({ products, settings });
}
