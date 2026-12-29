import { NextResponse } from "next/server";
import { getProductBySlug, getSettings, stripDownloadUrl } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getSettings(),
  ]);

  if (!product) {
    return NextResponse.json(
      { error: "Không tìm thấy sản phẩm" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    product: stripDownloadUrl(product),
    settings,
  });
}
