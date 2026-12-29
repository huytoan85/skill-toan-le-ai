import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/store";
import type { StoreSettings } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as Partial<StoreSettings>;
  const current = await getSettings();
  const updated: StoreSettings = {
    ...current,
    ...body,
    allAccessPriceVnd: Number(body.allAccessPriceVnd ?? current.allAccessPriceVnd),
    allAccessOriginalPriceVnd: Number(
      body.allAccessOriginalPriceVnd ?? current.allAccessOriginalPriceVnd
    ),
    combo3DiscountPercent: Number(
      body.combo3DiscountPercent ?? current.combo3DiscountPercent
    ),
    combo5DiscountPercent: Number(
      body.combo5DiscountPercent ?? current.combo5DiscountPercent
    ),
  };

  await saveSettings(updated);
  return NextResponse.json({ settings: updated });
}
