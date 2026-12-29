import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  getAdminPassword,
  getAdminUsername,
  setAdminSessionCookie,
} from "@/lib/auth";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      username?: string;
      password?: string;
    };
    const username = (body.username || "").trim();
    const password = body.password || "";

    const validUser = safeEqual(username, getAdminUsername());
    const validPass = safeEqual(password, getAdminPassword());

    if (!validUser || !validPass) {
      return NextResponse.json(
        { error: "Tên đăng nhập hoặc mật khẩu quản trị không đúng" },
        { status: 401 }
      );
    }

    await setAdminSessionCookie();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Lỗi xác thực" }, { status: 500 });
  }
}
