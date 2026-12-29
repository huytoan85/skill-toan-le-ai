import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { buildVietQrUrl, calculateCartPricing } from "@/lib/pricing";
import { getProducts, getSettings, saveOrder } from "@/lib/store";
import type { Order } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      phoneOrZalo?: string;
      productIds?: string[];
      isAllAccess?: boolean;
    };

    const email = (body.email || "").trim().toLowerCase();
    const phoneOrZalo = (body.phoneOrZalo || "").trim();
    const isAllAccess = Boolean(body.isAllAccess);

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Vui lòng nhập email hợp lệ để nhận Skill & Tool" },
        { status: 400 }
      );
    }

    const [products, settings] = await Promise.all([
      getProducts(),
      getSettings(),
    ]);

    let items: Order["items"] = [];
    let subtotalVnd = 0;
    let discountVnd = 0;
    let totalVnd = 0;
    let discountLabel: string | undefined;

    if (isAllAccess) {
      subtotalVnd = settings.allAccessOriginalPriceVnd;
      totalVnd = settings.allAccessPriceVnd;
      discountVnd = Math.max(0, subtotalVnd - totalVnd);
      discountLabel = "Gói Mở Toàn Sàn VIP";
      items = [
        {
          productId: "ALL_ACCESS",
          title: "Mở Toàn Sàn Skill Toàn Lê AI (Tất cả Skill & Tool)",
          priceVnd: settings.allAccessPriceVnd,
        },
      ];
    } else {
      const requestedIds = Array.from(new Set(body.productIds || []));
      const selected = products.filter(
        (p) => requestedIds.includes(p.id) && p.status === "published"
      );

      if (selected.length === 0) {
        return NextResponse.json(
          { error: "Chưa có sản phẩm hợp lệ trong đơn hàng" },
          { status: 400 }
        );
      }

      items = selected.map((p) => ({
        productId: p.id,
        title: p.title,
        priceVnd: p.priceVnd,
      }));

      const pricing = calculateCartPricing(items, settings);
      subtotalVnd = pricing.subtotalVnd;
      discountVnd = pricing.discountVnd;
      totalVnd = pricing.totalVnd;
      discountLabel = pricing.discountLabel;
    }

    const randomDigits = crypto.randomInt(100000, 999999);
    const code = `TL${randomDigits}`;
    const now = new Date().toISOString();

    const order: Order = {
      code,
      email,
      phoneOrZalo: phoneOrZalo || undefined,
      items,
      isAllAccess,
      subtotalVnd,
      discountVnd,
      totalVnd,
      discountLabel,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };

    await saveOrder(order);

    const qrUrl = buildVietQrUrl(settings, order.totalVnd, order.code);

    return NextResponse.json({
      order,
      qrUrl,
      bankInfo: {
        bankId: settings.bankId,
        bankName: settings.bankName,
        accountNo: settings.accountNo,
        accountName: settings.accountName,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Không thể tạo đơn hàng" },
      { status: 500 }
    );
  }
}
