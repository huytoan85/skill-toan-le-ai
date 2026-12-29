import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/auth";
import {
  getBonuses,
  getEntitlement,
  getOrders,
  getPublicProducts,
  getUserByEmail,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const [user, entitlement, allProducts, allOrders, bonuses] = await Promise.all([
    getUserByEmail(email),
    getEntitlement(email),
    getPublicProducts(),
    getOrders(),
    getBonuses(),
  ]);

  if (!user) {
    return NextResponse.json({ error: "Tài khoản không tồn tại" }, { status: 401 });
  }

  const unlockedProducts = entitlement.isAllAccess
    ? allProducts.filter((p) => p.status === "published")
    : allProducts.filter((p) => entitlement.productIds.includes(p.id));

  const orders = allOrders.filter(
    (o) => o.email.toLowerCase() === email.toLowerCase()
  );

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
    },
    entitlement,
    unlockedProducts,
    bonuses: unlockedProducts.length > 0 || entitlement.isAllAccess ? bonuses : [],
    orders,
  });
}
