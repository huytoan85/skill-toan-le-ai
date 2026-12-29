import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getOrderByCode, grantEntitlement, saveOrder } from "@/lib/store";

export async function POST(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { code } = await context.params;
  const order = await getOrderByCode(code);
  if (!order) {
    return NextResponse.json(
      { error: "Không tìm thấy đơn hàng" },
      { status: 404 }
    );
  }

  order.status = "approved";
  order.updatedAt = new Date().toISOString();
  await saveOrder(order);

  const productIds = order.isAllAccess
    ? []
    : order.items.map((item) => item.productId);

  const entitlement = await grantEntitlement(
    order.email,
    productIds,
    order.isAllAccess
  );

  return NextResponse.json({ ok: true, order, entitlement });
}
