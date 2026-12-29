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
    q: "Skill và Tool tại Skill Toàn Lê AI hoạt động như thế nào?",
    a: "Mỗi sản phẩm được đóng gói thành file .zip hoàn chỉnh gồm bộ Skill (SKILL.md + script tự động) hoặc phần mềm cài đặt sẵn cho Windows/macOS. Bạn chỉ cần tải về, giải nén và chạy theo video hướng dẫn đi kèm.",
  },
  {
    q: "Người mới không biết lập trình có dùng được không?",
    a: "Hoàn toàn được. Tất cả Skill và Tool đều có giao diện hoặc lệnh 1-click kèm script tự động cài đặt môi trường. Nếu gặp vướng mắc, bạn nhắn Zalo sẽ được hỗ trợ cài trực tiếp.",
  },
  {
    q: "Sau khi chuyển khoản VietQR bao lâu thì nhận được file?",
    a: "Ngay khi bạn bấm 'Tôi đã chuyển khoản', hệ thống báo ngay về Telegram của Toàn Lê AI. Trong giờ làm việc, tài khoản của bạn sẽ được mở khóa trong vòng 3–10 phút.",
  },
  {
    q: "Chính sách giảm giá Combo tự động tính thế nào?",
    a: `Bạn chỉ cần bấm '+ Thêm vào giỏ' từ 3 sản phẩm trở lên, hệ thống tự động giảm ngay 15%. Từ 5 sản phẩm trở lên giảm tự động 25%. Hoặc chọn gói Mở Toàn Sàn để sở hữu tất cả với giá ưu đãi nhất.`,
  },
  {
    q: "Mua gói Mở Toàn Sàn có được cập nhật các Tool/Skill mới sau này không?",
    a: "Có. Toàn bộ Skill tạo video và Tool Flow mới phát hành trong tương lai đều được tự động mở khóa miễn phí trong tài khoản của bạn.",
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
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
              <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
              {publishedCount} Skill & Tool sẵn sàng · Combo giảm đến{" "}
              {settings.combo5DiscountPercent}%
            </div>

            <h1 className="mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl">
              Sàn{" "}
              <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
                Skill Tạo Video
              </span>{" "}
              &{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Tool Flow AI
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Mỗi sản phẩm là một bộ Skill hoặc phần mềm tự động hóa đóng gói
              sẵn file <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-cyan-300">.zip</code> — tải về cài là chạy, sản xuất video
              TikTok, Reels, YouTube Shorts hàng loạt chuẩn studio.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#san"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
              >
                Khám phá Sàn Skill & Tool
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#combo"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Xem bảng giá Combo
              </a>
            </div>
          </div>

          {/* Highlighted VIP Card */}
          <div className="lg:col-span-5">
            <div className="glass-card relative overflow-hidden rounded-3xl border-cyan-400/30 p-6 shadow-2xl shadow-cyan-950/50">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl" />
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  ĐÁNG MUA NHẤT
                </span>
                <span className="font-mono text-xs text-slate-400">
                  ALL-ACCESS PASS
                </span>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-white">
                Mở Toàn Sàn Skill Toàn Lê AI
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Sở hữu trọn bộ {publishedCount} Skill tạo video & Tool làm video
                Flow hiện có, cộng thêm toàn bộ bản cập nhật và sản phẩm mới ra
                mắt sau này.
              </p>

              <ul className="mt-4 space-y-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                  Tải không giới hạn mọi file .zip & phần mềm
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                  Tặng full bộ 300+ Prompt & Script cài môi trường
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
                  Hỗ trợ kỹ thuật ưu tiên qua Zalo riêng
                </li>
              </ul>

              <div className="mt-6 flex items-end justify-between gap-4 border-t border-white/10 pt-5">
                <div>
                  <div className="text-xs text-slate-400 line-through">
                    {formatVnd(settings.allAccessOriginalPriceVnd)}
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-cyan-400">
                    {formatVnd(settings.allAccessPriceVnd)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openAllAccessCheckout}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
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
      <section id="san" className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-400">
              // CATALOG SẢN PHẨM
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Skill Tạo Video & Tool Flow AI
            </h2>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm Skill, Tool Flow, mã SK01..."
              className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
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
      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="glass-card grid gap-6 rounded-3xl p-6 sm:grid-cols-3 sm:p-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-bold text-white">
                Tải file .zip dùng ngay
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Đóng gói gọn gàng, không phụ thuộc server ngoài, chạy trực tiếp
                trên máy tính cá nhân.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-bold text-white">
                Tối ưu quy trình Flow AI
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Tự động hóa từ khâu kịch bản, render đa cảnh trên Google Flow
                đến xuất bản video hoàn chỉnh.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-bold text-white">
                VietQR 0% phí & Duyệt nhanh
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Quét mã ngân hàng tiện lợi, báo Telegram tức thì và mở khóa
                quyền tải vĩnh viễn.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BONUS SECTION */}
      <section id="qua" className="mx-auto max-w-6xl px-4 py-10">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-indigo-950/60 via-[#0b1120] to-cyan-950/40 p-6 sm:p-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-bold text-indigo-300">
                <Gift className="h-3.5 w-3.5" />
                QUÀ TẶNG KÈM ĐỘC QUYỀN
              </span>
              <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                Mua bất kỳ Skill hoặc Tool nào — Tặng ngay bộ 300+ Prompt &
                Script cài môi trường
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Quà tặng tự động mở khóa trong trang{" "}
                <strong className="text-white">Tài khoản</strong> ngay sau khi
                đơn hàng đầu tiên của bạn được duyệt.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a
                href="#san"
                className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-slate-200"
              >
                Chọn Skill ngay
              </a>
              <Link
                href="/tai-khoan"
                className="rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Vào Tài khoản
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* COMBO PRICING SECTION */}
      <section id="combo" className="mx-auto max-w-6xl px-4 py-12">
        <div className="text-center">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-400">
            // BẢNG GIÁ COMBO
          </span>
          <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Mua theo Combo, tiết kiệm đến {settings.combo5DiscountPercent}%
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Hệ thống tự động áp dụng giảm giá ngay khi bạn thêm đủ số lượng vào
            giỏ hàng.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {/* Tier 1 */}
          <div className="glass-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-200">
                  Combo 3+ Sản phẩm
                </span>
                <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-bold text-cyan-300">
                  Giảm {settings.combo3DiscountPercent}%
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Phù hợp cho người mới bắt đầu xây 1–2 kênh video AI.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                  Tự chọn bất kỳ Skill hoặc Tool Flow
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                  Tự động trừ {settings.combo3DiscountPercent}% trong giỏ hàng
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                  Nhận trọn bộ quà tặng kèm
                </li>
              </ul>
            </div>
            <a
              href="#san"
              className="mt-6 block rounded-xl border border-white/15 bg-white/5 py-2.5 text-center text-xs font-bold text-white transition hover:bg-white/10"
            >
              Chọn 3 sản phẩm →
            </a>
          </div>

          {/* Tier 2 */}
          <div className="glass-card flex flex-col justify-between rounded-3xl border-indigo-400/35 p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">
                  Combo 5+ Sản phẩm
                </span>
                <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-bold text-indigo-300">
                  Giảm {settings.combo5DiscountPercent}%
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Tối ưu chi phí cho creator sản xuất đa dạng chủ đề video.
              </p>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                  Tự chọn 5+ Skill & Tool bất kỳ
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                  Tự động trừ {settings.combo5DiscountPercent}% trong giỏ hàng
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400" />
                  Hỗ trợ cài đặt môi trường qua Ultraview/Zalo
                </li>
              </ul>
            </div>
            <a
              href="#san"
              className="mt-6 block rounded-xl bg-indigo-500/20 py-2.5 text-center text-xs font-bold text-indigo-200 transition hover:bg-indigo-500/30"
            >
              Chọn 5 sản phẩm →
            </a>
          </div>

          {/* Tier 3: All Access */}
          <div className="glass-card relative flex flex-col justify-between overflow-hidden rounded-3xl border-cyan-400/45 p-6 shadow-xl shadow-cyan-950/40">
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
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-extrabold text-cyan-400">
                  {formatVnd(settings.allAccessPriceVnd)}
                </span>
                <span className="text-xs text-slate-500 line-through">
                  {formatVnd(settings.allAccessOriginalPriceVnd)}
                </span>
              </div>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-cyan-400" />
                  Mở khóa toàn bộ {publishedCount} Skill & Tool hiện có
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  Tự động nhận miễn phí mọi sản phẩm ra mắt mới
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
              className="mt-6 block w-full rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 py-2.5 text-center text-xs font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
            >
              Mở toàn sàn ngay →
            </button>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-12">
        <div className="text-center">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-400">
            // CÂU HỎI THƯỜNG GẶP
          </span>
          <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
            Giải đáp nhanh trước khi mua
          </h2>
        </div>

        <div className="mt-8 space-y-3">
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
