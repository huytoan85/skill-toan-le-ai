"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, Loader2, Mail, ShieldCheck } from "lucide-react";
import { useCart } from "@/components/CartProvider";

function ActivateFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useCart();

  const [email, setEmail] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const qEmail = searchParams.get("email");
    const qCode = searchParams.get("code");
    if (qEmail) setEmail(qEmail);
    if (qCode) setActivationCode(qCode);
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, activationCode, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Kích hoạt thất bại");
        return;
      }
      await refreshUser();
      router.push("/tai-khoan");
      router.refresh();
    } catch {
      setError("Lỗi kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="glass-card w-full rounded-3xl p-7 shadow-2xl">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-600 shadow-lg shadow-cyan-500/20">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-white">
            Kích hoạt Skill & Tool
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Nhập Email đặt hàng và Mã kích hoạt (VD:{" "}
            <code className="text-cyan-300">TL-XXXX-XXXX</code>) để mở khóa vào
            sàn tải file
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Email nhận hàng
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tenban@gmail.com"
                className="w-full rounded-xl border border-white/15 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Mã kích hoạt
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                required
                value={activationCode}
                onChange={(e) =>
                  setActivationCode(e.target.value.toUpperCase())
                }
                placeholder="TL-XXXX-XXXX"
                className="w-full rounded-xl border border-white/15 bg-black/40 py-2.5 pl-10 pr-4 font-mono text-sm uppercase tracking-wider text-cyan-300 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Đặt mật khẩu đăng nhập (nếu chưa có tài khoản)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự (tùy chọn)"
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Kích hoạt & Vào tải Skill
          </button>
        </form>

        <div className="mt-5 border-t border-white/10 pt-4 text-center text-xs text-slate-400">
          Đã kích hoạt trước đó?{" "}
          <Link href="/dang-nhap" className="text-cyan-400 hover:underline">
            Đăng nhập bằng Email
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ActivatePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-400">
          Đang tải...
        </div>
      }
    >
      <ActivateFormContent />
    </Suspense>
  );
}
