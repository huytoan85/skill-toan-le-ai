import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/auth";
import { getUserByEmail } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json({ user: null });
  }
  const user = await getUserByEmail(email);
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
    },
  });
}
