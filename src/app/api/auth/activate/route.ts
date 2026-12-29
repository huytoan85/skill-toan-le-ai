import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { hashPassword, setUserSessionCookie } from "@/lib/auth";
import {
  createUser,
  getOrders,
  getUserByEmail,
  grantEntitlement,
} from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      activationCode?: string;
      password?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    const activationCode = (body.activationCode || "").trim().toUpperCase();
    const password = body.password || "";

    if (!email || !activationCode) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ Email và Mã kích hoạt" },
        { status: 400 }
      );
    }

    const orders = await getOrders();
    const matchedOrder = orders.find(
      (o) =>
        o.status === "approved" &&
        o.email.trim().toLowerCase() === email &&
        (o.activationCode || "").trim().toUpperCase() === activationCode
    );

    if (!matchedOrder) {
      return NextResponse.json(
        {
          error:
            "Email hoặc mã kích hoạt không đúng, hoặc đơn hàng chưa được Admin duyệt",
        },
        { status: 400 }
      );
    }

    const productIds = matchedOrder.isAllAccess
      ? []
      : matchedOrder.items.map((item) => item.productId);
    await grantEntitlement(email, productIds, matchedOrder.isAllAccess);

    let user = await getUserByEmail(email);
    if (!user) {
      const initialPassword =
        password.length >= 6
          ? password
          : crypto.randomBytes(12).toString("hex");
      user = await createUser({
        id: `usr_${crypto.randomBytes(6).toString("hex")}`,
        email,
        name: email.split("@")[0],
        passwordHash: hashPassword(initialPassword),
        createdAt: new Date().toISOString(),
      });
    }

    await setUserSessionCookie(user.email);

    return NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Không thể kích hoạt tài khoản" },
      { status: 500 }
    );
  }
}
