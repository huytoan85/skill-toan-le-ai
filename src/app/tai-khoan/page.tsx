"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  Gift,
  Loader2,
  LogOut,
  Package,
  Sparkles,
  Workflow,
} from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatVnd } from "@/lib/pricing";
import type { BonusItem, Entitlement, Order, PublicProduct } from "@/lib/types";

interface AccountPayload {
  user: { id: string; email: string; name: string };
  entitlement: Entitlement;
  unlockedProducts: PublicProduct[];
  bonuses: BonusItem[];
  orders: Order[];
}

const STATUS_BADGE: Record<Order["status"], { label: string; cls: string }> = {
  pending: {
    label: "Chờ chuyển khoản",
    cls: "bg-slate-500/20 text-slate-300",
  },
  submitted: {
    label: "Đang chờ duyệt",
    cls: "bg-amber-500/20 text-amber-300",
  },
  approved: {
    label: "Đã mở khóa",
    cls: "bg-emerald-500/20 text-emerald-300",
  },
  cancelled: {
    label: "Đã hủy",
    cls: "bg-rose-500/20 text-rose-300",
  },
};

export default function AccountPage() {
  const router = useRouter();
  const { refreshUser } = useCart();
  const [data, setData] = useState<AccountPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/account", { cache: "no-store" });
        if (res.status === 401) {
          router.replace("/dang-nhap?next=/tai-khoan");
          return;
        }
        if (res.ok) {
          const payload = (await res.json()) as AccountPayload;
          setData(payload);
        }
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshUser();
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center gap-2 text-sm text-slate-400">
        <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
        Đang tải thư viện tài nguyên của bạn...
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 pb-24 pt-10">
      {/* Header */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-white">
              Xin chào, {data.user.name}
            </h1>
            {data.entitlement.isAllAccess && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-0.5 text-xs font-bold text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                VIP Toàn Sàn
              </span>
            )}
          </div>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {data.user.email}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Đăng xuất
        </button>
      </div>

      {/* Unlocked Products */}
      <section>
        <h2 className="flex items-center gap-2 text-xl font-bold text-white">
          <Package className="h-5 w-5 text-cyan-400" />
          Skill & Tool đã mở khóa ({data.unlockedProducts.length})
        </h2>

        {data.unlockedProducts.length === 0 ? (
          <div className="glass-card mt-4 rounded-2xl p-8 text-center">
            <p className="text-sm text-slate-300">
              Tài khoản của bạn chưa có Skill hoặc Tool nào được mở khóa.
            </p>
            <Link
              href="/#san"
              className="mt-4 inline-block rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-5 py-2.5 text-xs font-bold text-white"
            >
              Khám phá Sàn Skill & Tool
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.unlockedProducts.map((product) => (
              <div
                key={product.id}
                className="glass-card flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono font-bold text-cyan-300">
                      {product.type === "tool" ? (
                        <Workflow className="h-3 w-3" />
                      ) : (
                        <Sparkles className="h-3 w-3" />
                      )}
                      {product.code}
                    </span>
                    <span className="font-mono text-slate-400">
                      {product.version} · {product.fileSize}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-white">
                    {product.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-400">
                    {product.osSupport}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <a
                    href={`/api/download/${product.id}`}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 py-2.5 text-xs font-bold text-white transition hover:brightness-110"
                  >
                    <Download className="h-4 w-4" />
                    Tải file cài đặt
                  </a>
                  <Link
                    href={`/san-pham/${product.slug}`}
                    className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
                  >
                    Chi tiết
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bonuses */}
      {data.bonuses.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-xl font-bold text-white">
            <Gift className="h-5 w-5 text-indigo-400" />
            Quà tặng kèm của bạn
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {data.bonuses.map((bonus) => (
              <div
                key={bonus.id}
                className="glass-card flex flex-col justify-between rounded-2xl border-indigo-400/25 p-5"
              >
                <div>
                  <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-bold text-indigo-300">
                    {bonus.badge}
                  </span>
                  <h3 className="mt-2.5 text-base font-bold text-white">
                    {bonus.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {bonus.description}
                  </p>
                </div>
                <a
                  href={`/api/download/${bonus.id}`}
                  className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/15"
                >
                  <Download className="h-3.5 w-3.5 text-cyan-400" />
                  Tải quà tặng
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Order History */}
      <section>
        <h2 className="text-xl font-bold text-white">
          Lịch sử đơn hàng ({data.orders.length})
        </h2>
        {data.orders.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">Chưa có đơn hàng nào.</p>
        ) : (
          <div className="glass-card mt-4 overflow-x-auto rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-slate-400">
                <tr>
                  <th className="px-4 py-3">Mã đơn</th>
                  <th className="px-4 py-3">Sản phẩm</th>
                  <th className="px-4 py-3">Số tiền</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Ngày tạo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-200">
                {data.orders.map((order) => {
                  const badge = STATUS_BADGE[order.status];
                  return (
                    <tr key={order.code}>
                      <td className="px-4 py-3 font-mono font-bold text-cyan-300">
                        {order.code}
                      </td>
                      <td className="px-4 py-3">
                        {order.isAllAccess
                          ? "Mở Toàn Sàn VIP"
                          : order.items.map((i) => i.title).join(", ")}
                      </td>
                      <td className="px-4 py-3 font-mono">
                        {formatVnd(order.totalVnd)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {new Date(order.createdAt).toLocaleString("vi-VN")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
