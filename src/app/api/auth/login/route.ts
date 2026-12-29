import { NextResponse } from "next/server";
import { setUserSessionCookie, verifyPassword } from "@/lib/auth";
import { getUserByEmail } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ email và mật khẩu" },
        { status: 400 }
      );
    }

    const user = await getUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Email hoặc mật khẩu chưa chính xác" },
        { status: 401 }
      );
    }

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
      { error: "Lỗi đăng nhập hệ thống" },
      { status: 500 }
    );
  }
}
