import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { formatVnd } from "./pricing";
import type { Order } from "./types";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateActivationCode(): string {
  const bytes = crypto.randomBytes(8);
  let raw = "";
  for (let i = 0; i < 8; i++) {
    raw += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `TL-${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}

async function deliverEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<{ sent: boolean; provider?: string; reason?: string }> {
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.EMAIL_FROM ||
            "Skill Toan Le AI <onboarding@resend.dev>",
          to: [to],
          subject,
          html,
          text,
        }),
      });
      if (!res.ok) {
        const err = await res.text();
        console.error("[Email/Resend] Lỗi:", err);
        return { sent: false, provider: "resend", reason: `HTTP ${res.status}` };
      }
      return { sent: true, provider: "resend" };
    } catch (err) {
      console.error("[Email/Resend] Exception:", err);
      return { sent: false, provider: "resend", reason: "Network error" };
    }
  }

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT || 465),
        secure: Number(process.env.SMTP_PORT || 465) === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: process.env.EMAIL_FROM || `"Skill Toàn Lê AI" <${smtpUser}>`,
        to,
        subject,
        text,
        html,
      });

      return { sent: true, provider: "smtp" };
    } catch (err) {
      console.error("[Email/SMTP] Lỗi:", err);
      return { sent: false, provider: "smtp", reason: "SMTP send failed" };
    }
  }

  return {
    sent: false,
    reason: "Chưa cấu hình SMTP_USER/SMTP_PASS hoặc RESEND_API_KEY trên Vercel",
  };
}

export async function sendActivationEmail(
  order: Order,
  siteUrl: string
): Promise<{ sent: boolean; provider?: string; reason?: string }> {
  const baseUrl = siteUrl.replace(/\/$/, "");
  const code = order.activationCode || "";
  const activateLink = `${baseUrl}/kich-hoat?code=${encodeURIComponent(
    code
  )}&email=${encodeURIComponent(order.email)}`;

  const productListHtml = order.isAllAccess
    ? "<li><strong>Mở Toàn Sàn VIP — Toàn bộ Skill &amp; Tool Flow AI</strong></li>"
    : order.items.map((i) => `<li>${i.title}</li>`).join("");

  const subject = `[Skill Toàn Lê AI] Mã kích hoạt đơn ${order.code}: ${code}`;
  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;background:#06080f;color:#e2e8f0;padding:32px 16px;">
      <div style="max-width:560px;margin:0 auto;background:#0c111d;border:1px solid #1e293b;border-radius:16px;padding:28px;">
        <h2 style="margin:0 0 8px;color:#22d3ee;">Skill Toàn Lê AI</h2>
        <p style="margin:0 0 20px;color:#94a3b8;font-size:14px;">Đơn hàng <strong>${order.code}</strong> (${formatVnd(order.totalVnd)}) của bạn đã được duyệt thành công!</p>
        <div style="background:#06080f;border:1px solid #0891b2;border-radius:12px;padding:18px;text-align:center;margin-bottom:20px;">
          <div style="font-size:12px;color:#94a3b8;margin-bottom:6px;">MÃ KÍCH HOẠT CỦA BẠN</div>
          <div style="font-family:monospace;font-size:24px;font-weight:700;letter-spacing:2px;color:#22d3ee;">${code}</div>
        </div>
        <p style="font-size:13px;color:#cbd5e1;margin:0 0 8px;"><strong>Sản phẩm đã mở khóa:</strong></p>
        <ul style="font-size:13px;color:#cbd5e1;padding-left:18px;margin:0 0 22px;">${productListHtml}</ul>
        <div style="text-align:center;margin-bottom:20px;">
          <a href="${activateLink}" style="display:inline-block;background:linear-gradient(90deg,#06b6d4,#4f46e5);color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:10px;">
            Kích hoạt &amp; Tải Skill ngay
          </a>
        </div>
        <p style="font-size:12px;color:#64748b;margin:0;">Hoặc truy cập ${baseUrl}/kich-hoat và nhập Email + Mã kích hoạt ở trên.</p>
      </div>
    </div>
  `;

  const text = [
    `Skill Toàn Lê AI — Đơn hàng ${order.code} đã được duyệt!`,
    `Mã kích hoạt của bạn: ${code}`,
    `Link kích hoạt nhanh: ${activateLink}`,
  ].join("\n");

  return deliverEmail({ to: order.email, subject, html, text });
}

export async function sendAdminNewOrderEmail(
  order: Order,
  siteUrl: string
): Promise<{ sent: boolean; provider?: string; reason?: string }> {
  const to = process.env.ADMIN_NOTIFY_EMAIL || process.env.SMTP_USER;
  if (!to) {
    return { sent: false, reason: "Chưa cấu hình ADMIN_NOTIFY_EMAIL hoặc SMTP_USER" };
  }

  const baseUrl = siteUrl.replace(/\/$/, "");
  const adminUrl = `${baseUrl}/admin`;
  const productListHtml = order.isAllAccess
    ? "<li><strong>⭐ Mở Toàn Sàn VIP (Tất cả Skill &amp; Tool)</strong></li>"
    : order.items.map((i) => `<li>${i.title}</li>`).join("");

  const subject = `[ĐƠN MỚI ${formatVnd(order.totalVnd)}] ${order.code} — ${order.email}`;
  const html = `
    <div style="font-family:Segoe UI,Arial,sans-serif;background:#06080f;color:#e2e8f0;padding:32px 16px;">
      <div style="max-width:560px;margin:0 auto;background:#0c111d;border:1px solid #1e293b;border-radius:16px;padding:28px;">
        <h2 style="margin:0 0 8px;color:#22d3ee;">🔔 Có đơn hàng mới cần duyệt!</h2>
        <p style="margin:0 0 16px;color:#94a3b8;font-size:14px;">Khách vừa bấm <strong>"Tôi đã chuyển khoản xong"</strong> trên sàn Skill Toàn Lê AI.</p>
        <div style="background:#06080f;border:1px solid #1e293b;border-radius:12px;padding:16px;margin-bottom:18px;font-size:13px;line-height:1.7;">
          <div><strong>Mã đơn:</strong> <span style="font-family:monospace;color:#22d3ee;">${order.code}</span></div>
          <div><strong>Email khách:</strong> ${order.email}</div>
          ${order.phoneOrZalo ? `<div><strong>Zalo/SĐT:</strong> ${order.phoneOrZalo}</div>` : ""}
          <div><strong>Số tiền:</strong> <strong style="color:#34d399;">${formatVnd(order.totalVnd)}</strong></div>
          ${order.discountLabel ? `<div><strong>Ưu đãi:</strong> ${order.discountLabel}</div>` : ""}
        </div>
        <p style="font-size:13px;color:#cbd5e1;margin:0 0 8px;"><strong>Sản phẩm đặt mua:</strong></p>
        <ul style="font-size:13px;color:#cbd5e1;padding-left:18px;margin:0 0 22px;">${productListHtml}</ul>
        <div style="text-align:center;">
          <a href="${adminUrl}" style="display:inline-block;background:linear-gradient(90deg,#10b981,#06b6d4);color:#06080f;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:10px;">
            Mở Admin để Duyệt &amp; Gửi mã kích hoạt
          </a>
        </div>
      </div>
    </div>
  `;

  const text = [
    `ĐƠN HÀNG MỚI — ${order.code}`,
    `Email khách: ${order.email}`,
    order.phoneOrZalo ? `Zalo/SĐT: ${order.phoneOrZalo}` : null,
    `Số tiền: ${formatVnd(order.totalVnd)}`,
    `Duyệt đơn tại: ${adminUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return deliverEmail({ to, subject, html, text });
}
