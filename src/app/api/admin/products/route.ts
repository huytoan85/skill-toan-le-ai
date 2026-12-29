import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getProducts, saveProduct } from "@/lib/store";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const products = await getProducts();
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<Product>;
    if (!body.title || !body.slug || !body.code) {
      return NextResponse.json(
        { error: "Thiếu mã sản phẩm, tên hoặc đường dẫn slug" },
        { status: 400 }
      );
    }

    const product: Product = {
      id: `prod_${crypto.randomBytes(5).toString("hex")}`,
      code: body.code.trim().toUpperCase(),
      slug: body.slug.trim().toLowerCase(),
      title: body.title.trim(),
      type: body.type === "tool" ? "tool" : "skill",
      category: body.category || "Skill tạo video",
      shortDesc: body.shortDesc || "",
      longDesc: body.longDesc || body.shortDesc || "",
      priceVnd: Number(body.priceVnd) || 135000,
      originalPriceVnd: Number(body.originalPriceVnd) || 250000,
      accentFrom: body.accentFrom || "#06b6d4",
      accentTo: body.accentTo || "#6366f1",
      coverImage: body.coverImage || undefined,
      demoVideoUrl: body.demoVideoUrl || undefined,
      deliverables: Array.isArray(body.deliverables) ? body.deliverables : [],
      techNotes: body.techNotes || undefined,
      version: body.version || "v1.0",
      osSupport: body.osSupport || "Windows / macOS",
      fileSize: body.fileSize || "25 MB (.zip)",
      downloadUrl: body.downloadUrl || `local://starter/${body.code}.txt`,
      status: body.status === "coming_soon" ? "coming_soon" : "published",
      featured: Boolean(body.featured),
      createdAt: new Date().toISOString(),
    };

    await saveProduct(product);
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json(
      { error: "Không thể tạo sản phẩm" },
      { status: 500 }
    );
  }
}
