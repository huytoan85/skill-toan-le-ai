import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteProduct, getProductById, saveProduct } from "@/lib/store";
import type { Product } from "@/lib/types";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await getProductById(id);
  if (!existing) {
    return NextResponse.json(
      { error: "Không tìm thấy sản phẩm" },
      { status: 404 }
    );
  }

  const body = (await req.json()) as Partial<Product>;
  const updated: Product = {
    ...existing,
    ...body,
    id: existing.id,
    createdAt: existing.createdAt,
  };

  await saveProduct(updated);
  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const ok = await deleteProduct(id);
  if (!ok) {
    return NextResponse.json(
      { error: "Không tìm thấy sản phẩm" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
