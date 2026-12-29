import { NextResponse } from "next/server";
import { sendAdminNewOrderEmail } from "@/lib/email";
import { getOrderByCode, saveOrder } from "@/lib/store";
import { sendTelegramOrderNotification } from "@/lib/telegram";

export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const order = await getOrderByCode(code);

  if (!order) {
    return NextResponse.json(
      { error: "Không tìm thấy mã đơn hàng" },
      { status: 404 }
    );
  }

  if (order.status === "pending") {
    order.status = "submitted";
    order.updatedAt = new Date().toISOString();
    await saveOrder(order);
  }

  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ||
    req.headers.get("origin") ||
    "https://skill-toan-le-ai.vercel.app";

  const [tg, adminMail] = await Promise.all([
    sendTelegramOrderNotification(order, origin),
    sendAdminNewOrderEmail(order, origin),
  ]);

  return NextResponse.json({
    ok: true,
    order,
    telegramSent: tg.sent,
    adminEmailSent: adminMail.sent,
  });
}
