import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/auth";
import { getBonuses, getEntitlement, getProductById } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ productId: string }> }
) {
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json({ error: "Vui lòng đăng nhập" }, { status: 401 });
  }

  const { productId } = await context.params;
  const entitlement = await getEntitlement(email);

  // Check if downloading a bonus item
  const bonuses = await getBonuses();
  const bonus = bonuses.find((b) => b.id === productId);
  if (bonus) {
    const hasAnyProduct =
      entitlement.isAllAccess || entitlement.productIds.length > 0;
    if (!hasAnyProduct) {
      return NextResponse.json(
        { error: "Bạn cần sở hữu ít nhất 1 Skill/Tool để nhận quà tặng" },
        { status: 403 }
      );
    }

    if (
      bonus.downloadUrl.startsWith("http://") ||
      bonus.downloadUrl.startsWith("https://")
    ) {
      return NextResponse.redirect(bonus.downloadUrl);
    }

    const content = [
      `====================================================`,
      `SKILL TOÀN LÊ AI — QUÀ TẶNG KÈM`,
      `====================================================`,
      `Tên quà tặng: ${bonus.title}`,
      `Email sở hữu: ${email}`,
      ``,
      `Mô tả: ${bonus.description}`,
      ``,
      `Ghi chú: Bạn có thể thay thế link local:// trong trang Admin hoặc seed.ts`,
      `bằng link Google Drive / Cloudflare R2 / S3 thật để khách tải trực tiếp file .zip.`,
    ].join("\n");

    return new NextResponse(content, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="${bonus.id}.txt"`,
      },
    });
  }

  // Regular product download
  const product = await getProductById(productId);
  if (!product) {
    return NextResponse.json(
      { error: "Không tìm thấy sản phẩm" },
      { status: 404 }
    );
  }

  const hasAccess =
    entitlement.isAllAccess || entitlement.productIds.includes(product.id);

  if (!hasAccess) {
    return NextResponse.json(
      { error: "Tài khoản của bạn chưa mở khóa sản phẩm này" },
      { status: 403 }
    );
  }

  if (
    product.downloadUrl.startsWith("http://") ||
    product.downloadUrl.startsWith("https://")
  ) {
    return NextResponse.redirect(product.downloadUrl);
  }

  const starterContent = [
    `====================================================`,
    `SKILL TOÀN LÊ AI — GÓI TÀI NGUYÊN & HƯỚNG DẪN CÀI ĐẶT`,
    `====================================================`,
    `Mã sản phẩm: ${product.code}`,
    `Tên sản phẩm: ${product.title}`,
    `Phiên bản: ${product.version} (${product.osSupport})`,
    `Email cấp quyền: ${email}`,
    ``,
    `DANH SÁCH TÀI NGUYÊN ĐI KÈM:`,
    ...product.deliverables.map((d, i) => `  ${i + 1}. ${d}`),
    ``,
    `LƯU Ý KỸ THUẬT:`,
    product.techNotes || "Chạy trực tiếp theo hướng dẫn đi kèm.",
    ``,
    `---`,
    `[Dành cho chủ sàn]: Vào trang /admin -> tab Sản phẩm -> Sửa "${product.code}"`,
    `và dán link Google Drive / R2 / S3 file .zip thật vào ô "Link tải file (.zip)".`,
  ].join("\n");

  return new NextResponse(starterContent, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${product.code}-${product.slug}.txt"`,
    },
  });
}
