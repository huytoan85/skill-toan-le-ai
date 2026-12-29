"use client";

import { ArrowRight, ShoppingCart, Trash2 } from "lucide-react";
import { formatVnd } from "@/lib/pricing";
import { useCart } from "./CartProvider";

export function StickyCartBar() {
  const { cartProducts, pricing, openCartCheckout, clearCart } = useCart();

  if (cartProducts.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-3 z-40 mx-auto max-w-4xl px-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/30 bg-[#0b1120]/95 px-4 py-3 shadow-2xl shadow-cyan-950/60 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-white">
                {cartProducts.length} sản phẩm
              </span>
              <span className="font-mono text-sm font-bold text-cyan-400">
                {formatVnd(pricing.totalVnd)}
              </span>
              {pricing.discountVnd > 0 && (
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Đã giảm {formatVnd(pricing.discountVnd)}
                </span>
              )}
            </div>
            {pricing.nextTierHint && (
              <p className="text-xs text-slate-400">{pricing.nextTierHint}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCart}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 transition hover:border-rose-400/40 hover:text-rose-300"
            title="Xóa giỏ hàng"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={openCartCheckout}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 text-xs font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
          >
            Thanh toán VietQR
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
