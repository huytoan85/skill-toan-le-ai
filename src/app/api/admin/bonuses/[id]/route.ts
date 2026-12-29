import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteBonus, getBonuses, saveBonus } from "@/lib/store";
import type { BonusItem } from "@/lib/types";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const bonuses = await getBonuses();
  const existing = bonuses.find((b) => b.id === id);
  if (!existing) {
    return NextResponse.json(
      { error: "Không tìm thấy quà tặng" },
      { status: 404 }
    );
  }

  const body = (await req.json()) as Partial<BonusItem>;
  const updated: BonusItem = {
    ...existing,
    badge: (body.badge ?? existing.badge).trim(),
    title: (body.title ?? existing.title).trim(),
    description: (body.description ?? existing.description).trim(),
    downloadUrl: (body.downloadUrl ?? existing.downloadUrl).trim(),
    id: existing.id,
  };

  await saveBonus(updated);
  return NextResponse.json({ bonus: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const ok = await deleteBonus(id);
  if (!ok) {
    return NextResponse.json(
      { error: "Không tìm thấy quà tặng" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
