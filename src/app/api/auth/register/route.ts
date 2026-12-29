import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { hashPassword, setUserSessionCookie } from "@/lib/auth";
import { createUser, getUserByEmail } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      name?: string;
    };

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const name = (body.name || "").trim() || email.split("@")[0];

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Email không hợp lệ" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu cần ít nhất 6 ký tự" },
        { status: 400 }
      );
    }

    const existing = await getUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "Email này đã được đăng ký, vui lòng đăng nhập" },
        { status: 409 }
      );
    }

    const user = await createUser({
      id: `usr_${crypto.randomBytes(6).toString("hex")}`,
      email,
      name,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    });

    await setUserSessionCookie(user.email);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Không thể đăng ký tài khoản" },
      { status: 500 }
    );
  }
}
