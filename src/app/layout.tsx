import type { Metadata } from "next";
import { CartProvider } from "@/components/CartProvider";
import { CheckoutModal } from "@/components/CheckoutModal";
import { DemoModal } from "@/components/DemoModal";
import { FloatingZalo } from "@/components/FloatingZalo";
import { Navbar } from "@/components/Navbar";
import { StickyCartBar } from "@/components/StickyCartBar";
import { getPublicProducts, getSettings } from "@/lib/store";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Skill Toàn Lê AI — Sàn Skill Tạo Video & Tool Flow AI",
  description:
    "Nền tảng cung cấp Skill tạo video AI và Tool làm video Google Flow tự động hóa. Tải file cài đặt .zip, thanh toán VietQR nhanh chóng.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [products, settings] = await Promise.all([
    getPublicProducts(),
    getSettings(),
  ]);

  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#06080f] text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        <div className="pointer-events-none fixed inset-0 -z-10 tech-grid-bg" />
        <div className="pointer-events-none fixed left-1/2 top-0 -z-10 h-[520px] w-[960px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[140px]" />

        <CartProvider initialProducts={products} initialSettings={settings}>
          <Navbar />
          <main>{children}</main>
          <StickyCartBar />
          <FloatingZalo />
          <DemoModal />
          <CheckoutModal />
        </CartProvider>
      </body>
    </html>
  );
}
