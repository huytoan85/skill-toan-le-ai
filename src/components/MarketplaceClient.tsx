"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Download,
  Gift,
  Layers,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
import { formatVnd } from "@/lib/pricing";
import { useCart } from "./CartProvider";
import { ProductArtwork } from "./ProductArtwork";

const CATEGORIES = [
  "Tất cả",
  "Skill tạo video",
  "Tool làm video Flow",
  "Tự động hóa",
];

const FAQS = [
  {
    q: "Skill và Tool hoạt động như thế nào?",
    a: "Mỗi sản phẩm đóng gói sẵn file .zip kèm hướng dẫn chi tiết. Tải về, giải nén và chạy trực tiếp trên máy.",
  },
  {
    q: "Người mới không biết code có dùng được không?",
    a: "Có. Toàn bộ có lệnh 1-click và script cài tự động. Cần hỗ trợ chỉ việc nhắn Zalo.",
  },
  {
    q: "Chuyển khoản VietQR bao lâu thì nhận được?",
    a: "Khi bấm 'Tôi đã chuyển khoản xong', Admin nhận thông báo ngay và gửi mã kích hoạt qua Email trong 3–10 phút.",
  },
  {
    q: "Giảm giá Combo tính thế nào?",
    a: "Thêm từ 3 sản phẩm vào giỏ giảm 15%, từ 5 sản phẩm giảm 25%. Hoặc chọn gói Mở Toàn Sàn VIP.",
  },
  {
    q: "Gói Mở Toàn Sàn có được cập nhật sản phẩm mới không?",
    a: "Có. Mọi Skill và Tool ra mắt sau này đều tự động mở khóa miễn phí trong tài khoản của bạn.",
  },
];

export function MarketplaceClient() {
  const {
    allProducts,
    settings,
    isInCart,
    toggleCart,
    openDemo,
    openDirectCheckout,
    openAllAccessCheckout,
  } = useCart();

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Tất cả");

  const publishedCount = useMemo(
    () => allProducts.filter((p) => p.status === "published").length,
    [allProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProducts.filter((p) => {
      const matchCategory =
        activeCategory === "Tất cả" || p.category === activeCategory;
      const matchQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [allProducts, activeCategory, query]);

  const categoryCount = (cat: string) => {
    if (cat === "Tất cả") return allProducts.length;
    return allProducts.filter((p) => p.category === cat).length;
  };

  return (
    <div className="pb-28">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-6xl px-4 pb-8 pt-6 md:pb-12 md:pt-14">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                {publishedCount} Skill & Tool
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-red-600 to-rose-500 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white shadow-lg shadow-red-600/40">
                🔥 HOT · Combo -{settings.combo5DiscountPercent}%
              </span>
            </div>

            <h1 className="mt-4 whitespace-nowrap text-[clamp(1.2rem,5.2vw,2.5rem)] font-extrabold leading-tight tracking-tight text-white">
              <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
                Skill Tạo Video
              </span>{" "}
              &{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Tool Flow AI
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-balance text-sm leading-relaxed text-slate-300 sm:text-base">
              Đóng gói sẵn file <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-cyan-300">.zip</code> — tải về chạy ngay, sản xuất video ngắn chuẩn studio.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#san"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
              >
                Xem Sàn
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#combo"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Bảng giá Combo
              </a>
            </div>
          </div>

          {/* Highlighted VIP Card */}
          <div className="lg:col-span-5">
            <div className="glass-card relative overflow-hidden rounded-3xl border-cyan-400/30 p-5 shadow-2xl shadow-cyan-950/50 sm:p-6">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl" />
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  ĐÁNG MUA NHẤT
                </span>
                <span className="font-mono text-xs text-slate-400">
                  ALL-ACCESS
                </span>
              </div>

              <h2 className="mt-3 text-xl font-bold text-white sm:text-2xl">
                Mở Toàn Sàn VIP
              </h2>
              <p className="mt-1.5 text-balance text-xs text-slate-300 sm:text-sm">
                Trọn bộ {publishedCount} Skill & Tool + cập nhật miễn phí.
              </p>

              <ul className="mt-3.5 space-y-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                  Tải không giới hạn mọi file .zip
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                  Tặng full bộ Quà tặng kèm
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                  Hỗ trợ Zalo ưu tiên 1-1
                </li>
              </ul>

              <div className="mt-5 flex items-center justify-between gap-2.5 border-t border-white/10 pt-4 sm:gap-4">
                <div className="min-w-0">
                  <div className="whitespace-nowrap text-xs text-slate-400 line-through">
                    {formatVnd(settings.allAccessOriginalPriceVnd)}
                  </div>
                  <div className="whitespace-nowrap font-mono text-xl font-extrabold text-cyan-400 sm:text-2xl">
                    {formatVnd(settings.allAccessPriceVnd)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openAllAccessCheckout}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110 sm:gap-2 sm:px-5 sm:text-sm"
                >
                  Mua toàn sàn
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATALOG SECTION */}
      <section id="san" className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Sàn Skill & Tool
          </h2>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm Skill, Tool..."
              className="w-full rounded-xl border border-white/15 bg-white/5 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1 sm:mt-5 sm:flex-wrap sm:overflow-visible">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-300"
                    : "border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white"
                }`}
              >
                {cat} ({categoryCount(cat)})
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="glass-card mt-8 rounded-2xl p-10 text-center">
            <p className="text-sm text-slate-300">
              Không tìm thấy Skill hoặc Tool nào khớp với từ khóa &ldquo;{query}
              &rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCategory("Tất cả");
              }}
              className="mt-3 rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              Xem lại tất cả
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-5 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const inCart = isInCart(product.id);
              const isComingSoon = product.status === "coming_soon";

              return (
                <article
                  key={product.id}
                  className="glass-card glass-card-hover group flex flex-col overflow-hidden rounded-2xl"
                >
                  {/* Visual Cover / Demo trigger */}
                  <button
                    type="button"
                    onClick={() => openDemo(product)}
                    className="relative aspect-[9/16] w-full overflow-hidden bg-[#070b14] text-left"
                  >
                    <ProductArtwork product={product} />
                    <div className="absolute bottom-2 right-2 z-10 rounded-lg border border-white/15 bg-black/80 px-2 py-0.5 font-mono text-[11px] font-bold text-cyan-300 backdrop-blur-md sm:bottom-2.5 sm:right-2.5 sm:px-2.5 sm:py-1 sm:text-xs">
                      {isComingSoon ? "Sắp ra mắt" : formatVnd(product.priceVnd)}
                    </div>
                  </button>

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-2.5 sm:p-4">
                    <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px]">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold sm:px-2 ${
                          product.type === "tool"
                            ? "bg-indigo-500/15 text-indigo-300"
                            : "bg-cyan-500/15 text-cyan-300"
                        }`}
                      >
                        {product.type === "tool" ? (
                          <Workflow className="h-3 w-3" />
                        ) : (
                          <Sparkles className="h-3 w-3" />
                        )}
                        {product.type === "tool" ? "Tool Flow" : "AI Skill"}
                      </span>
                      <span className="hidden truncate text-slate-400 sm:inline">
                        {product.osSupport}
                      </span>
                    </div>

                    <Link
                      href={`/san-pham/${product.slug}`}
                      className="mt-2 line-clamp-2 text-[13px] font-bold leading-snug text-white transition-colors group-hover:text-cyan-300 sm:mt-2.5 sm:text-base"
                    >
                      {product.title}
                    </Link>

                    <p className="mt-1.5 line-clamp-2 flex-1 text-[11px] leading-relaxed text-slate-400 sm:mt-2 sm:line-clamp-3 sm:text-xs">
                      {product.shortDesc}
                    </p>

                    <div className="mt-3 flex items-center gap-1.5 border-t border-white/10 pt-2.5 sm:mt-4 sm:gap-2 sm:pt-3">
                      {isComingSoon ? (
                        <button
                          type="button"
                          onClick={() => openDemo(product)}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2 text-[11px] font-semibold text-slate-300 hover:bg-white/10 sm:text-xs"
                        >
                          <Play className="h-3.5 w-3.5" />
                          Xem trước
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => openDirectCheckout(product)}
                            className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 py-2 text-center text-[11px] font-bold text-white transition hover:brightness-110 sm:text-xs"
                          >
                            Mua ngay
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCart(product.id)}
                            title={inCart ? "Bỏ khỏi giỏ" : "Thêm vào giỏ"}
                            className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2.5 py-2 text-[11px] font-semibold transition sm:px-3 sm:text-xs ${
                              inCart
                                ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                                : "border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400/40 hover:bg-white/10"
                            }`}
                          >
                            {inCart ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Đã chọn</span>
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Giỏ</span>
                              </>
                            )}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* STATS / HIGHLIGHTS STRIP */}
      <section className="mx-auto max-w-6xl px-4 py-6">
        <div className="glass-card grid gap-5 rounded-3xl p-5 sm:grid-cols-3 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                Tải file .zip dùng ngay
              </div>
              <p className="text-xs text-slate-400">
                Cài trực tiếp trên Windows/macOS.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                Tối ưu quy trình Flow AI
              </div>
              <p className="text-xs text-slate-400">
                Tự động hóa từ kịch bản đến render.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                VietQR 0% phí · Duyệt nhanh
              </div>
              <p className="text-xs text-slate-400">
                Nhận mã kích hoạt qua Email.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BONUS SECTION */}
      <section id="qua" className="mx-auto max-w-6xl px-4 py-6">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-indigo-950/60 via-[#0b1120] to-cyan-950/40 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-300">
                <Gift className="h-3.5 w-3.5" />
                QUÀ TẶNG KÈM
              </span>
              <h2 className="mt-2.5 text-xl font-bold text-white sm:text-2xl">
                Mua bất kỳ sản phẩm nào — Tặng bộ Prompt & Script cài nhanh
              </h2>
              <p className="mt-1.5 text-xs text-slate-300 sm:text-sm">
                Tự động mở khóa trong mục <strong className="text-white">Tài khoản</strong> sau khi duyệt đơn.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a
                href="#san"
                className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-slate-200 sm:text-sm"
              >
                Chọn Skill ngay
              </a>
              <Link
                href="/tai-khoan"
                className="rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10 sm:text-sm"
              >
                Vào Tài khoản
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* COMBO PRICING SECTION */}
      <section id="combo" className="mx-auto max-w-6xl px-4 py-10">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Mua theo Combo —{" "}
            <span className="bg-gradient-to-r from-red-500 to-rose-400 bg-clip-text font-extrabold text-transparent">
              Giảm đến {settings.combo5DiscountPercent}%
            </span>
          </h2>
          <p className="mt-1.5 text-xs text-slate-400 sm:text-sm">
            Giảm giá tự động áp dụng khi thêm vào giỏ hàng.
          </p>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {/* Tier 1 */}
          <div className="glass-card flex flex-col justify-between rounded-3xl p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-200">
                  Combo 3+ Sản phẩm
                </span>
                <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-bold text-cyan-300">
                  -{settings.combo3DiscountPercent}%
                </span>
              </div>
              <ul className="mt-4 space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                  Tự chọn Skill hoặc Tool bất kỳ
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                  Tự động giảm {settings.combo3DiscountPercent}% trong giỏ
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                  Kèm đủ bộ Quà tặng
                </li>
              </ul>
            </div>
            <a
              href="#san"
              className="mt-5 block rounded-xl border border-white/15 bg-white/5 py-2.5 text-center text-xs font-bold text-white transition hover:bg-white/10"
            >
              Chọn 3 sản phẩm →
            </a>
          </div>

          {/* Tier 2 */}
          <div className="glass-card flex flex-col justify-between rounded-3xl border-indigo-400/35 p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">
                  Combo 5+ Sản phẩm
                </span>
                <span className="rounded-full bg-gradient-to-r from-red-600 to-rose-500 px-2.5 py-0.5 text-xs font-extrabold text-white shadow-md shadow-red-600/30">
                  HOT -{settings.combo5DiscountPercent}%
                </span>
              </div>
              <ul className="mt-4 space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                  Tự chọn 5+ Skill & Tool bất kỳ
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                  Tự động giảm {settings.combo5DiscountPercent}% trong giỏ
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                  Hỗ trợ cài đặt qua Zalo/Ultraview
                </li>
              </ul>
            </div>
            <a
              href="#san"
              className="mt-5 block rounded-xl bg-indigo-500/20 py-2.5 text-center text-xs font-bold text-indigo-200 transition hover:bg-indigo-500/30"
            >
              Chọn 5 sản phẩm →
            </a>
          </div>

          {/* Tier 3: All Access */}
          <div className="glass-card relative flex flex-col justify-between overflow-hidden rounded-3xl border-cyan-400/45 p-5 shadow-xl shadow-cyan-950/40 sm:p-6">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-500/20 blur-2xl" />
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">
                  Mở Toàn Sàn VIP
                </span>
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-bold text-amber-300">
                  Trọn bộ
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="whitespace-nowrap font-mono text-2xl font-extrabold text-cyan-400">
                  {formatVnd(settings.allAccessPriceVnd)}
                </span>
                <span className="whitespace-nowrap text-xs text-slate-500 line-through">
                  {formatVnd(settings.allAccessOriginalPriceVnd)}
                </span>
              </div>
              <ul className="mt-3.5 space-y-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-cyan-400" />
                  Mở toàn bộ {publishedCount} Skill & Tool
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  Cập nhật sản phẩm mới miễn phí
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-cyan-400" />
                  Hỗ trợ 1-1 ưu tiên qua Zalo
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={openAllAccessCheckout}
              className="mt-5 block w-full rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 py-2.5 text-center text-xs font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
            >
              Mở toàn sàn ngay →
            </button>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-8">
        <h2 className="text-center text-xl font-bold text-white sm:text-2xl">
          Câu hỏi thường gặp
        </h2>

        <div className="mt-6 space-y-2.5">
          {FAQS.map((item, idx) => (
            <details
              key={idx}
              className="glass-card group rounded-2xl px-5 py-4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white">
                <span>{item.q}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-8 border-t border-white/10 bg-[#04060b] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-400 sm:flex-row">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <span className="font-semibold text-slate-200">
              © 2026 Skill Toàn Lê AI
            </span>
            <span>· Skill Video & Tool Flow Automation</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/tai-khoan" className="hover:text-cyan-400">
              Tài khoản & Tải về
            </Link>
            <a
              href={settings.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-cyan-400"
            >
              Zalo {settings.zaloPhone}
            </a>
            <Link href="/admin" className="text-slate-500 hover:text-slate-300">
              Quản trị
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
