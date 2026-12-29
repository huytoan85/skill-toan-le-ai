"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  QrCode,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { formatVnd } from "@/lib/pricing";
import type { Order } from "@/lib/types";
import { useCart } from "./CartProvider";

interface CreatedOrderState {
  order: Order;
  qrUrl: string;
  bankInfo: {
    bankId: string;
    bankName: string;
    accountNo: string;
    accountName: string;
  };
}

export function CheckoutModal() {
  const {
    checkoutTarget,
    closeCheckout,
    cartProducts,
    pricing,
    settings,
    userEmail,
    clearCart,
  } = useCart();

  const [step, setStep] = useState<"form" | "qr" | "done">("form");
  const [email, setEmail] = useState("");
  const [phoneOrZalo, setPhoneOrZalo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<CreatedOrderState | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [telegramSent, setTelegramSent] = useState(false);

  useEffect(() => {
    if (checkoutTarget) {
      setStep("form");
      setError("");
      setCreated(null);
      setTelegramSent(false);
      if (userEmail) setEmail(userEmail);
    }
  }, [checkoutTarget, userEmail]);

  if (!checkoutTarget) return null;

  const isAllAccess = checkoutTarget.mode === "all_access";
  const direct = checkoutTarget.directProduct;

  const summaryItems = isAllAccess
    ? [
        {
          id: "ALL_ACCESS",
          title: "Mở Toàn Sàn VIP (Tất cả Skill & Tool)",
          priceVnd: settings.allAccessPriceVnd,
        },
      ]
    : direct
      ? [{ id: direct.id, title: direct.title, priceVnd: direct.priceVnd }]
      : cartProducts.map((p) => ({
          id: p.id,
          title: p.title,
          priceVnd: p.priceVnd,
        }));

  const totalVnd = isAllAccess
    ? settings.allAccessPriceVnd
    : direct
      ? direct.priceVnd
      : pricing.totalVnd;

  const discountLabel = isAllAccess
    ? "Tiết kiệm tối đa so với mua lẻ"
    : direct
      ? undefined
      : pricing.discountLabel;

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          phoneOrZalo,
          isAllAccess,
          productIds: isAllAccess
            ? []
            : summaryItems.map((item) => item.id),
        }),
      });
      const data = (await res.json()) as CreatedOrderState & { error?: string };
      if (!res.ok) {
        setError(data.error || "Không thể tạo đơn hàng");
        return;
      }
      setCreated(data);
      setStep("qr");
    } catch {
      setError("Lỗi kết nối máy chủ, vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmTransfer() {
    if (!created) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${created.order.code}/confirm`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        telegramSent?: boolean;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Không thể xác nhận đơn hàng");
        return;
      }
      setTelegramSent(Boolean(data.telegramSent));
      if (checkoutTarget?.mode === "cart") {
        clearCart();
      }
      setStep("done");
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  }

  function copyText(label: string, text: string) {
    void navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1800);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={closeCheckout}
    >
      <div
        className="glass-card relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeCheckout}
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        {step === "form" && (
          <form onSubmit={handleCreateOrder} className="space-y-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                <QrCode className="h-3.5 w-3.5" />
                Thanh toán VietQR 24/7
              </span>
              <h3 className="mt-3 text-xl font-bold text-white">
                Thông tin nhận Skill & Tool
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Sau khi chuyển khoản và xác nhận, hệ thống mở khóa trực tiếp
                vào tài khoản đăng ký bằng Email này.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>Đơn hàng ({summaryItems.length} mục)</span>
                {discountLabel && (
                  <span className="text-emerald-400">{discountLabel}</span>
                )}
              </div>
              <ul className="space-y-1.5 text-sm text-slate-200">
                {summaryItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="truncate">{item.title}</span>
                    <span className="shrink-0 font-mono text-xs text-slate-400">
                      {formatVnd(item.priceVnd)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-sm font-semibold text-slate-300">
                  Tổng thanh toán
                </span>
                <span className="font-mono text-xl font-bold text-cyan-400">
                  {formatVnd(totalVnd)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Email nhận tài nguyên <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tenban@gmail.com"
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Số Zalo / Telegram (tùy chọn để hỗ trợ nhanh)
                </label>
                <input
                  type="text"
                  value={phoneOrZalo}
                  onChange={(e) => setPhoneOrZalo(e.target.value)}
                  placeholder="VD: 0912345678"
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || summaryItems.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <QrCode className="h-4 w-4" />
              )}
              Tạo mã VietQR thanh toán
            </button>
          </form>
        )}

        {step === "qr" && created && (
          <div className="space-y-4">
            <div className="text-center">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-xs font-bold text-emerald-300">
                Mã đơn: {created.order.code}
              </span>
              <h3 className="mt-2 text-lg font-bold text-white">
                Quét mã VietQR để chuyển khoản
              </h3>
              <p className="text-xs text-slate-400">
                Mở App Ngân hàng bất kỳ và quét mã bên dưới (đã điền sẵn số
                tiền & nội dung)
              </p>
            </div>

            <div className="mx-auto w-fit overflow-hidden rounded-2xl border border-white/15 bg-white p-2.5 shadow-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={created.qrUrl}
                alt={`VietQR ${created.order.code}`}
                className="h-60 w-60 object-contain"
              />
            </div>

            <div className="space-y-2 rounded-2xl border border-white/10 bg-black/35 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Ngân hàng</span>
                <span className="font-semibold text-white">
                  {created.bankInfo.bankName} · {created.bankInfo.accountName}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Số tài khoản</span>
                <button
                  type="button"
                  onClick={() => copyText("stk", created.bankInfo.accountNo)}
                  className="inline-flex items-center gap-1.5 font-mono font-bold text-cyan-300 hover:text-cyan-200"
                >
                  {created.bankInfo.accountNo}
                  {copiedField === "stk" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Số tiền</span>
                <button
                  type="button"
                  onClick={() =>
                    copyText("amount", String(created.order.totalVnd))
                  }
                  className="inline-flex items-center gap-1.5 font-mono font-bold text-white hover:text-cyan-300"
                >
                  {formatVnd(created.order.totalVnd)}
                  {copiedField === "amount" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Nội dung CK</span>
                <button
                  type="button"
                  onClick={() => copyText("code", created.order.code)}
                  className="inline-flex items-center gap-1.5 font-mono font-bold text-amber-300 hover:text-amber-200"
                >
                  {created.order.code}
                  {copiedField === "code" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleConfirmTransfer}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Tôi đã chuyển khoản xong
            </button>
          </div>
        )}

        {step === "done" && created && (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-white">
              Đã ghi nhận đơn hàng {created.order.code}!
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">
              {telegramSent
                ? "Thông báo đã được gửi trực tiếp tới Telegram của Toàn Lê AI. Admin sẽ đối chiếu và mở khóa Skill/Tool cho email "
                : "Đơn hàng của bạn đã được lưu vào hệ thống chờ duyệt. Admin sẽ đối chiếu và mở khóa Skill/Tool cho email "}
              <span className="font-semibold text-cyan-300">
                {created.order.email}
              </span>{" "}
              trong ít phút.
            </p>

            <div className="rounded-2xl border border-white/10 bg-black/30 p-4 text-left text-xs text-slate-300">
              <p className="font-semibold text-white">Bước tiếp theo:</p>
              <ol className="mt-1.5 list-inside list-decimal space-y-1 text-slate-400">
                <li>
                  Đăng ký hoặc đăng nhập bằng đúng email{" "}
                  <span className="text-slate-200">{created.order.email}</span>.
                </li>
                <li>
                  Vào mục <strong className="text-white">Tài khoản</strong> để
                  tải file cài đặt (.zip) và nhận quà tặng kèm.
                </li>
                <li>
                  Cần hỗ trợ gấp? Nhắn Zalo{" "}
                  <a
                    href={settings.zaloUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-400 underline"
                  >
                    {settings.zaloPhone}
                  </a>{" "}
                  kèm mã đơn <strong className="text-amber-300">{created.order.code}</strong>.
                </li>
              </ol>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href={userEmail ? "/tai-khoan" : "/dang-nhap?next=/tai-khoan"}
                onClick={closeCheckout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                <Sparkles className="h-4 w-4" />
                {userEmail ? "Vào Tài khoản ngay" : "Đăng nhập nhận Skill"}
              </Link>
              <button
                type="button"
                onClick={closeCheckout}
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
