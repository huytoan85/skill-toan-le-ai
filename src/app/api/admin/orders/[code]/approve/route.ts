import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { generateActivationCode, sendActivationEmail } from "@/lib/email";
import { getOrderByCode, grantEntitlement, saveOrder } from "@/lib/store";

export async function POST(
  req: Request,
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

  if (!order.activationCode) {
    order.activationCode = generateActivationCode();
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

  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ||
    req.headers.get("origin") ||
    "https://skill-toan-le-ai.vercel.app";

  const emailResult = await sendActivationEmail(order, origin);

  return NextResponse.json({
    ok: true,
    order,
    entitlement,
    activationCode: order.activationCode,
    emailSent: emailResult.sent,
    emailReason: emailResult.reason,
  });
}
