"use client";

import { MessageCircle } from "lucide-react";
import { useCart } from "./CartProvider";

export function FloatingZalo() {
  const { settings, cartProducts } = useCart();

  return (
    <a
      href={settings.zaloUrl}
      target="_blank"
      rel="noreferrer"
      className={`fixed right-4 z-30 flex items-center gap-2 rounded-full border border-cyan-400/30 bg-[#0b1324]/90 px-4 py-2.5 text-xs font-bold text-white shadow-xl shadow-cyan-950/50 backdrop-blur-md transition hover:scale-105 hover:border-cyan-400 ${
        cartProducts.length > 0 ? "bottom-24" : "bottom-5"
      }`}
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500 text-slate-950">
        <MessageCircle className="h-3.5 w-3.5" />
      </span>
      <span className="hidden sm:inline">Hỏi nhanh qua Zalo</span>
    </a>
  );
}
