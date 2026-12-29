import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getBonuses, saveBonus } from "@/lib/store";
import type { BonusItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const bonuses = await getBonuses();
  return NextResponse.json({ bonuses });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<BonusItem>;
    if (!body.title?.trim()) {
      return NextResponse.json(
        { error: "Thiếu tên quà tặng" },
        { status: 400 }
      );
    }

    const bonus: BonusItem = {
      id: `bonus_${crypto.randomBytes(4).toString("hex")}`,
      badge: (body.badge || "Quà tặng").trim(),
      title: body.title.trim(),
      description: (body.description || "").trim(),
      downloadUrl: (body.downloadUrl || "").trim(),
    };

    await saveBonus(bonus);
    return NextResponse.json({ bonus });
  } catch {
    return NextResponse.json(
      { error: "Không thể tạo quà tặng" },
      { status: 500 }
    );
  }
}
