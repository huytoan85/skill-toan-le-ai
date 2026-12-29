"use client";

import Link from "next/link";
import { Cpu, ShoppingCart, Sparkles, User } from "lucide-react";
import { useCart } from "./CartProvider";

export function Navbar() {
  const { cartProducts, userEmail, openCartCheckout, openAllAccessCheckout } =
    useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#06080f]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 shadow-lg shadow-cyan-500/25 transition-transform group-hover:scale-105">
            <Cpu className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-white sm:text-base">
              Skill Toàn Lê{" "}
              <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                AI
              </span>
            </span>
            <span className="hidden text-[11px] font-medium text-slate-400 sm:block">
              Skill Video & Tool Flow Automation
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex">
          <Link href="/#san" className="transition-colors hover:text-cyan-400">
            Sàn Skill & Tool
          </Link>
          <Link
            href="/#combo"
            className="transition-colors hover:text-cyan-400"
          >
            Gói Combo
          </Link>
          <Link href="/#qua" className="transition-colors hover:text-cyan-400">
            Quà tặng
          </Link>
          <Link href="/#faq" className="transition-colors hover:text-cyan-400">
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (cartProducts.length > 0) {
                openCartCheckout();
              } else {
                const el = document.getElementById("san");
                el?.scrollIntoView({ behavior: "smooth" });
              }
            }}
            className="relative flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:bg-white/10"
            title="Giỏ hàng của bạn"
          >
            <ShoppingCart className="h-4 w-4 text-cyan-400" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {cartProducts.length > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-cyan-500 px-1.5 text-[11px] font-bold text-slate-950">
                {cartProducts.length}
              </span>
            )}
          </button>

          <Link
            href={userEmail ? "/tai-khoan" : "/dang-nhap"}
            className="flex h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-200 transition hover:border-indigo-400/40 hover:bg-white/10"
          >
            <User className="h-4 w-4 text-indigo-400" />
            <span className="max-w-[110px] truncate">
              {userEmail ? "Tài khoản" : "Đăng nhập"}
            </span>
          </Link>

          <button
            type="button"
            onClick={openAllAccessCheckout}
            className="hidden h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-3.5 text-xs font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110 sm:flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Mở toàn sàn
          </button>
        </div>
      </div>
    </header>
  );
}
