"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ShoppingBag, X } from "lucide-react";
import { formatVnd } from "@/lib/pricing";
import { useCart } from "./CartProvider";
import { ProductArtwork } from "./ProductArtwork";

export function DemoModal() {
  const { demoProduct, closeDemo, openDirectCheckout } = useCart();

  if (!demoProduct) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={closeDemo}
    >
      <div
        className="glass-card relative w-full max-w-2xl overflow-hidden rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeDemo}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/60 text-slate-300 transition hover:bg-white/10 hover:text-white"
          aria-label="Đóng"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid md:grid-cols-5">
          <div className="relative min-h-[240px] md:col-span-2">
            {demoProduct.demoVideoUrl ? (
              <video
                src={demoProduct.demoVideoUrl}
                controls
                autoPlay
                playsInline
                className="h-full w-full bg-black object-cover"
              />
            ) : (
              <ProductArtwork product={demoProduct} />
            )}
          </div>

          <div className="flex flex-col justify-between p-6 md:col-span-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300">
                  {demoProduct.code}
                </span>
                <span className="text-xs text-slate-400">
                  {demoProduct.category} · {demoProduct.version}
                </span>
              </div>

              <h3 className="mt-2 text-xl font-bold text-white">
                {demoProduct.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {demoProduct.shortDesc}
              </p>

              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Tài nguyên đi kèm
                </p>
                {demoProduct.deliverables.slice(0, 3).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-xs text-slate-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div>
                <div className="text-lg font-bold text-cyan-400">
                  {formatVnd(demoProduct.priceVnd)}
                </div>
                <div className="text-xs text-slate-500 line-through">
                  {formatVnd(demoProduct.originalPriceVnd)}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/san-pham/${demoProduct.slug}`}
                  onClick={closeDemo}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  Chi tiết
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {demoProduct.status === "published" && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = demoProduct;
                      closeDemo();
                      openDirectCheckout(target);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Mua ngay
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
