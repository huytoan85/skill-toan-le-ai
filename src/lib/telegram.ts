import { formatVnd } from "./pricing";
import type { Order } from "./types";

export async function sendTelegramOrderNotification(
  order: Order,
  siteUrl: string
): Promise<{ sent: boolean; reason?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.log(
      `[Telegram] Chưa cấu hình TELEGRAM_BOT_TOKEN/CHAT_ID. Đơn hàng ${order.code} (${order.email}) - ${formatVnd(order.totalVnd)}`
    );
    return { sent: false, reason: "Telegram env not configured" };
  }

  const itemSummary = order.isAllAccess
    ? "⭐ MỞ TOÀN SÀN VIP (Tất cả Skill & Tool)"
    : order.items.map((i) => `• ${i.title}`).join("\n");

  const lines = [
    `🔔 <b>ĐƠN HÀNG MỚI — SKILL TOÀN LÊ AI</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `📦 Mã đơn: <code>${order.code}</code>`,
    `📧 Email nhận: <code>${order.email}</code>`,
    order.phoneOrZalo ? `💬 Zalo/SĐT: ${order.phoneOrZalo}` : null,
    `💰 Số tiền: <b>${formatVnd(order.totalVnd)}</b>`,
    order.discountLabel ? `🎁 Ưu đãi: ${order.discountLabel}` : null,
    ``,
    `<b>Sản phẩm:</b>`,
    itemSummary,
    ``,
    `👉 <a href="${siteUrl.replace(/\/$/, "")}/admin">Mở trang Admin để duyệt đơn</a>`,
  ].filter(Boolean);

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      console.error("[Telegram] Gửi thất bại:", errText);
      return { sent: false, reason: `HTTP ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error("[Telegram] Lỗi kết nối:", err);
    return { sent: false, reason: "Network error" };
  }
}
