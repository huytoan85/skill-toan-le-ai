"use client";

import React, { useCallback, useEffect, useState } from "react";
import { upload } from "@vercel/blob/client";
import {
  CheckCircle2,
  Copy,
  Edit3,
  Gift,
  Image as ImageIcon,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  Video,
  X,
  XCircle,
} from "lucide-react";
import { formatVnd } from "@/lib/pricing";
import type { BonusItem, Order, Product, StoreSettings } from "@/lib/types";

const ORDER_STATUS_LABEL: Record<
  Order["status"],
  { text: string; cls: string }
> = {
  pending: { text: "Chờ CK", cls: "bg-slate-500/20 text-slate-300" },
  submitted: { text: "Khách đã báo CK", cls: "bg-amber-500/20 text-amber-300" },
  approved: { text: "Đã duyệt", cls: "bg-emerald-500/20 text-emerald-300" },
  cancelled: { text: "Đã hủy", cls: "bg-rose-500/20 text-rose-300" },
};

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState<"orders" | "products" | "bonuses" | "settings">(
    "orders"
  );

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [bonuses, setBonuses] = useState<BonusItem[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  // Product modal state
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(
    null
  );
  const [deliverablesText, setDeliverablesText] = useState("");
  const [editingBonus, setEditingBonus] = useState<Partial<BonusItem> | null>(
    null
  );
  const [uploadingField, setUploadingField] = useState<
    "cover" | "video" | "product_file" | "bonus_file" | null
  >(null);

  async function handleMediaUpload(
    field: "cover" | "video" | "product_file" | "bonus_file",
    file: File | undefined
  ) {
    if (!file) return;
    setUploadingField(field);
    try {
      const blob = await upload(file.name, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
      });
      if (field === "cover") {
        setEditingProduct((prev) =>
          prev ? { ...prev, coverImage: blob.url } : prev
        );
        showToast("Đã upload ảnh bìa thành công!");
      } else if (field === "video") {
        setEditingProduct((prev) =>
          prev ? { ...prev, demoVideoUrl: blob.url } : prev
        );
        showToast("Đã upload video demo thành công!");
      } else if (field === "product_file") {
        setEditingProduct((prev) =>
          prev ? { ...prev, downloadUrl: blob.url } : prev
        );
        showToast("Đã upload file cài đặt thành công!");
      } else {
        setEditingBonus((prev) =>
          prev ? { ...prev, downloadUrl: blob.url } : prev
        );
        showToast("Đã upload file quà tặng thành công!");
      }
    } catch (err) {
      showToast(
        `Lỗi upload: ${(err as Error).message || "Không thể tải file lên"}`
      );
    } finally {
      setUploadingField(null);
    }
  }

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const loadAll = useCallback(async () => {
    setBusy(true);
    try {
      const [oRes, pRes, bRes, sRes] = await Promise.all([
        fetch("/api/admin/orders", { cache: "no-store" }),
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/admin/bonuses", { cache: "no-store" }),
        fetch("/api/admin/settings", { cache: "no-store" }),
      ]);
      if (oRes.ok) {
        const d = (await oRes.json()) as { orders: Order[] };
        setOrders(d.orders);
      }
      if (pRes.ok) {
        const d = (await pRes.json()) as { products: Product[] };
        setProducts(d.products);
      }
      if (bRes.ok) {
        const d = (await bRes.json()) as { bonuses: BonusItem[] };
        setBonuses(d.bonuses);
      }
      if (sRes.ok) {
        const d = (await sRes.json()) as { settings: StoreSettings };
        setSettings(d.settings);
      }
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    async function check() {
      const res = await fetch("/api/admin/session", { cache: "no-store" });
      const data = (await res.json()) as { authenticated: boolean };
      setAuthed(data.authenticated);
      if (data.authenticated) {
        void loadAll();
      }
    }
    void check();
  }, [loadAll]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      setAuthError("Tên đăng nhập hoặc mật khẩu quản trị không đúng");
      return;
    }
    setAuthed(true);
    setPassword("");
    void loadAll();
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
  }

  async function handleOrderAction(code: string, action: "approve" | "cancel") {
    setBusy(true);
    const res = await fetch(`/api/admin/orders/${code}/${action}`, {
      method: "POST",
    });
    if (res.ok) {
      const data = (await res.json()) as {
        activationCode?: string;
        emailSent?: boolean;
      };
      if (action === "approve") {
        const emailNote = data.emailSent
          ? "Đã gửi email mã kích hoạt cho khách."
          : "Chưa cấu hình SMTP/Resend — hãy bấm Copy mã gửi khách.";
        showToast(
          `Đã duyệt đơn ${code}! Mã kích hoạt: ${data.activationCode}. ${emailNote}`
        );
      } else {
        showToast(`Đã hủy đơn ${code}`);
      }
      await loadAll();
    }
    setBusy(false);
  }

  function copyActivationMessage(order: Order) {
    const link = `${window.location.origin}/kich-hoat?code=${encodeURIComponent(
      order.activationCode || ""
    )}&email=${encodeURIComponent(order.email)}`;
    const msg = [
      `Skill Toàn Lê AI — Đơn ${order.code} đã được duyệt!`,
      `Email: ${order.email}`,
      `Mã kích hoạt: ${order.activationCode}`,
      `Link kích hoạt & tải file: ${link}`,
    ].join("\n");
    void navigator.clipboard.writeText(msg);
    showToast(`Đã chép tin nhắn & mã kích hoạt đơn ${order.code}`);
  }

  function openNewProduct() {
    setEditingProduct({
      code: "SK07",
      slug: "",
      title: "",
      type: "skill",
      category: "Skill tạo video",
      shortDesc: "",
      longDesc: "",
      priceVnd: 135000,
      originalPriceVnd: 250000,
      version: "v1.0",
      osSupport: "Windows / macOS",
      fileSize: "25 MB (.zip)",
      downloadUrl: "",
      status: "published",
      accentFrom: "#06b6d4",
      accentTo: "#6366f1",
    });
    setDeliverablesText("");
  }

  function openEditProduct(p: Product) {
    setEditingProduct({ ...p });
    setDeliverablesText(p.deliverables.join("\n"));
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;
    setBusy(true);
    const payload = {
      ...editingProduct,
      deliverables: deliverablesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const isUpdate = Boolean(editingProduct.id);
    const res = await fetch(
      isUpdate
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products",
      {
        method: isUpdate ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (res.ok) {
      setEditingProduct(null);
      showToast(isUpdate ? "Đã cập nhật sản phẩm" : "Đã thêm sản phẩm mới");
      await loadAll();
    }
    setBusy(false);
  }

  async function handleDeleteProduct(id: string) {
    if (!confirm("Bạn chắc chắn muốn xóa sản phẩm này?")) return;
    setBusy(true);
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Đã xóa sản phẩm");
      await loadAll();
    }
    setBusy(false);
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setBusy(true);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      showToast("Đã lưu cài đặt VietQR & Bảng giá");
    }
    setBusy(false);
  }

  if (authed === null) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center text-sm text-slate-400">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-cyan-400" />
        Đang kiểm tra quyền quản trị...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4">
        <form
          onSubmit={handleLogin}
          className="glass-card w-full space-y-4 rounded-3xl p-7"
        >
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-xl font-bold text-white">
              Quản trị Skill Toàn Lê AI
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Nhập tài khoản quản trị để tiếp tục
            </p>
          </div>

          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Tên đăng nhập Admin"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
          />

          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mật khẩu quản trị"
            className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
          />

          {authError && (
            <p className="text-xs text-rose-400">{authError}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 py-2.5 text-sm font-bold text-white"
          >
            Đăng nhập Admin
          </button>
        </form>
      </div>
    );
  }

  const submittedCount = orders.filter((o) => o.status === "submitted").length;
  const approvedOrders = orders.filter((o) => o.status === "approved");
  const revenue = approvedOrders.reduce((sum, o) => sum + o.totalVnd, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-24 pt-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
            <ShieldCheck className="h-6 w-6 text-cyan-400" />
            Bảng điều khiển Admin
          </h1>
          <p className="text-xs text-slate-400">
            Duyệt đơn hàng VietQR, cập nhật file tải & cấu hình ngân hàng
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadAll()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
            Làm mới
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Thoát
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-300">
          {toast}
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Chờ duyệt (Đã báo CK)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-amber-300">
            {submittedCount}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Đơn đã duyệt</div>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-400">
            {approvedOrders.length}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Doanh thu đã duyệt</div>
          <div className="mt-1 font-mono text-2xl font-bold text-cyan-400">
            {formatVnd(revenue)}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Sản phẩm trên sàn</div>
          <div className="mt-1 font-mono text-2xl font-bold text-white">
            {products.length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setTab("orders")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === "orders"
              ? "bg-cyan-500/20 text-cyan-300"
              : "text-slate-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <ShoppingBag className="h-4 w-4" />
          Đơn hàng ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("products")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === "products"
              ? "bg-cyan-500/20 text-cyan-300"
              : "text-slate-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Edit3 className="h-4 w-4" />
          Sản phẩm ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("bonuses")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === "bonuses"
              ? "bg-cyan-500/20 text-cyan-300"
              : "text-slate-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Gift className="h-4 w-4" />
          Quà tặng ({bonuses.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("settings")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
            tab === "settings"
              ? "bg-cyan-500/20 text-cyan-300"
              : "text-slate-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          <Settings className="h-4 w-4" />
          Cài đặt VietQR & Giá
        </button>
      </div>

      {/* TAB 1: ORDERS */}
      {tab === "orders" && (
        <div className="glass-card overflow-x-auto rounded-2xl">
          {orders.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Chưa có đơn hàng nào.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-slate-400">
                <tr>
                  <th className="px-4 py-3">Mã đơn</th>
                  <th className="px-4 py-3">Email & Zalo</th>
                  <th className="px-4 py-3">Sản phẩm</th>
                  <th className="px-4 py-3">Tổng tiền</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-200">
                {orders.map((order) => {
                  const st = ORDER_STATUS_LABEL[order.status];
                  return (
                    <tr key={order.code}>
                      <td className="px-4 py-3 font-mono font-bold text-cyan-300">
                        {order.code}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-white">
                          {order.email}
                        </div>
                        {order.phoneOrZalo && (
                          <div className="text-[11px] text-slate-400">
                            Zalo: {order.phoneOrZalo}
                          </div>
                        )}
                      </td>
                      <td className="max-w-xs px-4 py-3">
                        {order.isAllAccess
                          ? "⭐ Mở Toàn Sàn VIP"
                          : order.items.map((i) => i.title).join(", ")}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold">
                        {formatVnd(order.totalVnd)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${st.cls}`}
                        >
                          {st.text}
                        </span>
                        {order.activationCode && (
                          <div className="mt-1 font-mono text-[11px] font-bold text-cyan-300">
                            {order.activationCode}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {order.status === "approved" && order.activationCode && (
                            <button
                              type="button"
                              onClick={() => copyActivationMessage(order)}
                              className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2.5 py-1.5 text-[11px] font-bold text-cyan-300 hover:bg-cyan-500/25"
                            >
                              <Copy className="h-3.5 w-3.5" />
                              Copy mã gửi khách
                            </button>
                          )}
                          {order.status !== "approved" && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleOrderAction(order.code, "approve")
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Duyệt & Mở khóa
                            </button>
                          )}
                          {order.status !== "cancelled" &&
                            order.status !== "approved" && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleOrderAction(order.code, "cancel")
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/25"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Hủy
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 2: PRODUCTS */}
      {tab === "products" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              Thêm Skill / Tool mới
            </button>
          </div>

          <div className="glass-card overflow-x-auto rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-slate-400">
                <tr>
                  <th className="px-4 py-3">Mã</th>
                  <th className="px-4 py-3">Tên sản phẩm</th>
                  <th className="px-4 py-3">Danh mục</th>
                  <th className="px-4 py-3">Giá bán</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-200">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-mono font-bold text-cyan-300">
                      {p.code}
                    </td>
                    <td className="px-4 py-3 font-semibold text-white">
                      {p.title}
                    </td>
                    <td className="px-4 py-3 text-slate-400">{p.category}</td>
                    <td className="px-4 py-3 font-mono">
                      {formatVnd(p.priceVnd)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          p.status === "published"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-slate-500/20 text-slate-300"
                        }`}
                      >
                        {p.status === "published" ? "Đang bán" : "Sắp ra mắt"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="rounded-lg bg-white/10 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-white/20"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProduct(p.id)}
                          className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BONUSES */}
      {tab === "bonuses" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditingBonus({
                  badge: `Quà tặng #${bonuses.length + 1}`,
                  title: "",
                  description: "",
                  downloadUrl: "",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              Thêm quà tặng mới
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {bonuses.map((b) => (
              <div
                key={b.id}
                className="glass-card flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-bold text-indigo-300">
                    {b.badge}
                  </span>
                  <h3 className="mt-2.5 text-base font-bold text-white">
                    {b.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {b.description}
                  </p>
                  <p className="mt-2 truncate font-mono text-[11px] text-cyan-300">
                    File: {b.downloadUrl || "(Chưa gắn file)"}
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setEditingBonus({ ...b })}
                    className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                  >
                    Sửa & Up file
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm("Xóa quà tặng này?")) return;
                      setBusy(true);
                      const res = await fetch(`/api/admin/bonuses/${b.id}`, {
                        method: "DELETE",
                      });
                      if (res.ok) {
                        showToast("Đã xóa quà tặng");
                        await loadAll();
                      }
                      setBusy(false);
                    }}
                    className="rounded-lg bg-rose-500/15 p-1.5 text-rose-300 hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SETTINGS */}
      {tab === "settings" && settings && (
        <form
          onSubmit={handleSaveSettings}
          className="glass-card grid gap-5 rounded-3xl p-6 sm:grid-cols-2"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Mã Ngân hàng VietQR (VD: MB, VCB, TCB, ACB)
            </label>
            <input
              type="text"
              value={settings.bankId}
              onChange={(e) =>
                setSettings({ ...settings, bankId: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Tên Ngân hàng hiển thị
            </label>
            <input
              type="text"
              value={settings.bankName}
              onChange={(e) =>
                setSettings({ ...settings, bankName: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Số tài khoản nhận tiền
            </label>
            <input
              type="text"
              value={settings.accountNo}
              onChange={(e) =>
                setSettings({ ...settings, accountNo: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 font-mono text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Tên chủ tài khoản (Không dấu, IN HOA)
            </label>
            <input
              type="text"
              value={settings.accountName}
              onChange={(e) =>
                setSettings({ ...settings, accountName: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Link Zalo hỗ trợ
            </label>
            <input
              type="text"
              value={settings.zaloUrl}
              onChange={(e) =>
                setSettings({ ...settings, zaloUrl: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              SĐT Zalo hiển thị
            </label>
            <input
              type="text"
              value={settings.zaloPhone}
              onChange={(e) =>
                setSettings({ ...settings, zaloPhone: e.target.value })
              }
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Giá Mở Toàn Sàn (VND)
            </label>
            <input
              type="number"
              value={settings.allAccessPriceVnd}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  allAccessPriceVnd: Number(e.target.value),
                })
              }
              className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 font-mono text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Giảm Combo 3+ (%)
              </label>
              <input
                type="number"
                value={settings.combo3DiscountPercent}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    combo3DiscountPercent: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 font-mono text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Giảm Combo 5+ (%)
              </label>
              <input
                type="number"
                value={settings.combo5DiscountPercent}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    combo5DiscountPercent: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 font-mono text-sm text-white"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-6 py-2.5 text-sm font-bold text-white"
            >
              Lưu cài đặt
            </button>
          </div>
        </form>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <form
            onSubmit={handleSaveProduct}
            className="glass-card relative max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl p-6"
          >
            <button
              type="button"
              onClick={() => setEditingProduct(null)}
              className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold text-white">
              {editingProduct.id ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
            </h3>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Mã</label>
                <input
                  required
                  value={editingProduct.code || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      code: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-400">
                  Slug URL (VD: skill-tao-video-moi)
                </label>
                <input
                  required
                  value={editingProduct.slug || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      slug: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Tên sản phẩm
              </label>
              <input
                required
                value={editingProduct.title || ""}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    title: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Loại</label>
                <select
                  value={editingProduct.type || "skill"}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      type: e.target.value as "skill" | "tool",
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#0b1120] px-3 py-2 text-xs text-white"
                >
                  <option value="skill">AI Skill</option>
                  <option value="tool">Tool Flow</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Danh mục
                </label>
                <select
                  value={editingProduct.category || "Skill tạo video"}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      category: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#0b1120] px-3 py-2 text-xs text-white"
                >
                  <option value="Skill tạo video">Skill tạo video</option>
                  <option value="Tool làm video Flow">Tool làm video Flow</option>
                  <option value="Tự động hóa">Tự động hóa</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Trạng thái
                </label>
                <select
                  value={editingProduct.status || "published"}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      status: e.target.value as "published" | "coming_soon",
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#0b1120] px-3 py-2 text-xs text-white"
                >
                  <option value="published">Đang bán</option>
                  <option value="coming_soon">Sắp ra mắt</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Giá bán (VND)
                </label>
                <input
                  type="number"
                  value={editingProduct.priceVnd || 0}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      priceVnd: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Giá gốc
                </label>
                <input
                  type="number"
                  value={editingProduct.originalPriceVnd || 0}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      originalPriceVnd: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Phiên bản
                </label>
                <input
                  value={editingProduct.version || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      version: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Hệ điều hành
                </label>
                <input
                  value={editingProduct.osSupport || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      osSupport: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Link tải file (.zip / Google Drive / S3 / R2)
              </label>
              <div className="flex gap-2">
                <input
                  value={editingProduct.downloadUrl || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      downloadUrl: e.target.value,
                    })
                  }
                  placeholder="https://drive.google.com/... hoặc bấm Up file"
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25">
                  {uploadingField === "product_file" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Up file
                  <input
                    type="file"
                    className="hidden"
                    disabled={uploadingField !== null}
                    onChange={(e) => {
                      void handleMediaUpload("product_file", e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <ImageIcon className="h-3.5 w-3.5 text-cyan-400" />
                  Ảnh bìa (tùy chọn)
                </label>
                <div className="flex gap-2">
                  <input
                    value={editingProduct.coverImage || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        coverImage: e.target.value,
                      })
                    }
                    placeholder="Dán link ảnh hoặc bấm Upload"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25">
                    {uploadingField === "cover" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Up ảnh
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => {
                        void handleMediaUpload("cover", e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <Video className="h-3.5 w-3.5 text-indigo-400" />
                  Video Demo (.mp4 / YouTube / Drive)
                </label>
                <div className="flex gap-2">
                  <input
                    value={editingProduct.demoVideoUrl || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        demoVideoUrl: e.target.value,
                      })
                    }
                    placeholder="Dán link YouTube/MP4 hoặc bấm Upload"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-indigo-400/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/25">
                    {uploadingField === "video" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Up MP4
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime"
                      className="hidden"
                      disabled={uploadingField !== null}
                      onChange={(e) => {
                        void handleMediaUpload("video", e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Mô tả ngắn
              </label>
              <textarea
                rows={2}
                value={editingProduct.shortDesc || ""}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    shortDesc: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Tài nguyên đi kèm (mỗi dòng 1 mục)
              </label>
              <textarea
                rows={3}
                value={deliverablesText}
                onChange={(e) => setDeliverablesText(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-5 py-2 text-xs font-bold text-white"
              >
                Lưu sản phẩm
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BONUS CREATE / EDIT MODAL */}
      {editingBonus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const isUpdate = Boolean(editingBonus.id);
              const res = await fetch(
                isUpdate
                  ? `/api/admin/bonuses/${editingBonus.id}`
                  : "/api/admin/bonuses",
                {
                  method: isUpdate ? "PUT" : "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(editingBonus),
                }
              );
              if (res.ok) {
                setEditingBonus(null);
                showToast(
                  isUpdate ? "Đã cập nhật quà tặng" : "Đã thêm quà tặng mới"
                );
                await loadAll();
              }
              setBusy(false);
            }}
            className="glass-card relative w-full max-w-lg space-y-4 rounded-3xl p-6"
          >
            <button
              type="button"
              onClick={() => setEditingBonus(null)}
              className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-bold text-white">
              {editingBonus.id ? "Cập nhật quà tặng" : "Thêm quà tặng mới"}
            </h3>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Nhãn (VD: Quà tặng #1)
              </label>
              <input
                required
                value={editingBonus.badge || ""}
                onChange={(e) =>
                  setEditingBonus({ ...editingBonus, badge: e.target.value })
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Tên quà tặng
              </label>
              <input
                required
                value={editingBonus.title || ""}
                onChange={(e) =>
                  setEditingBonus({ ...editingBonus, title: e.target.value })
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">Mô tả</label>
              <textarea
                rows={3}
                value={editingBonus.description || ""}
                onChange={(e) =>
                  setEditingBonus({
                    ...editingBonus,
                    description: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-400">
                File tải quà tặng (.zip / .pdf / .xlsx / Google Drive)
              </label>
              <div className="flex gap-2">
                <input
                  value={editingBonus.downloadUrl || ""}
                  onChange={(e) =>
                    setEditingBonus({
                      ...editingBonus,
                      downloadUrl: e.target.value,
                    })
                  }
                  placeholder="Dán link Drive hoặc bấm Up file"
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25">
                  {uploadingField === "bonus_file" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Upload className="h-3.5 w-3.5" />
                  )}
                  Up file
                  <input
                    type="file"
                    className="hidden"
                    disabled={uploadingField !== null}
                    onChange={(e) => {
                      void handleMediaUpload("bonus_file", e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingBonus(null)}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-5 py-2 text-xs font-bold text-white"
              >
                Lưu quà tặng
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
