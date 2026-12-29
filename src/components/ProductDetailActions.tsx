"use client";

import Link from "next/link";
import { Check, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { formatVnd } from "@/lib/pricing";
import type { PublicProduct } from "@/lib/types";
import { useCart } from "./CartProvider";

export function ProductDetailActions({
  product,
}: {
  product: PublicProduct;
}) {
  const {
    isInCart,
    toggleCart,
    openDirectCheckout,
    openAllAccessCheckout,
    settings,
  } = useCart();

  const inCart = isInCart(product.id);
  const isComingSoon = product.status === "coming_soon";

  return (
    <div className="glass-card sticky top-24 rounded-3xl p-6">
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <span className="text-xs text-slate-400">Giá sở hữu vĩnh viễn</span>
          <div className="mt-1 font-mono text-3xl font-extrabold text-cyan-400">
            {isComingSoon ? "Sắp ra mắt" : formatVnd(product.priceVnd)}
          </div>
        </div>
        {!isComingSoon && (
          <span className="font-mono text-sm text-slate-500 line-through">
            {formatVnd(product.originalPriceVnd)}
          </span>
        )}
      </div>

      {!isComingSoon && (
        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={() => openDirectCheckout(product)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
          >
            <ShoppingBag className="h-4 w-4" />
            Mua ngay qua VietQR
          </button>

          <button
            type="button"
            onClick={() => toggleCart(product.id)}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${
              inCart
                ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            }`}
          >
            {inCart ? (
              <>
                <Check className="h-4 w-4" />
                Đã thêm vào giỏ (Bấm để bỏ)
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Thêm vào giỏ (Combo giảm đến {settings.combo5DiscountPercent}%)
              </>
            )}
          </button>
        </div>
      )}

      <div className="mt-5 rounded-2xl border border-indigo-400/25 bg-indigo-500/10 p-4">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          Mở Toàn Sàn — Tiết kiệm hơn
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">
          Chỉ{" "}
          <strong className="text-white">
            {formatVnd(settings.allAccessPriceVnd)}
          </strong>{" "}
          mở khóa toàn bộ Skill tạo video & Tool Flow hiện có và tương lai.
        </p>
        <button
          type="button"
          onClick={openAllAccessCheckout}
          className="mt-3 w-full rounded-lg bg-white/10 py-2 text-xs font-bold text-white transition hover:bg-white/15"
        >
          Mua gói Toàn Sàn →
        </button>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4 text-xs text-slate-400">
        <p>Quy trình nhận hàng:</p>
        <ol className="mt-1.5 list-inside list-decimal space-y-1">
          <li>Quét mã VietQR & nhập Email của bạn</li>
          <li>Admin duyệt đơn (3–10 phút)</li>
          <li>
            Vào{" "}
            <Link href="/tai-khoan" className="text-cyan-400 underline">
              Tài khoản
            </Link>{" "}
            tải file .zip về chạy ngay
          </li>
        </ol>
      </div>
    </div>
  );
}
