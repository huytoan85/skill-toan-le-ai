import type { StoreSettings } from "./types";

export interface CartPricingResult {
  subtotalVnd: number;
  discountVnd: number;
  totalVnd: number;
  discountLabel?: string;
  nextTierHint?: string;
}

export function calculateCartPricing(
  items: { priceVnd: number }[],
  settings: Pick<StoreSettings, "combo3DiscountPercent" | "combo5DiscountPercent">
): CartPricingResult {
  const count = items.length;
  const subtotalVnd = items.reduce((sum, item) => sum + item.priceVnd, 0);

  if (count === 0) {
    return {
      subtotalVnd: 0,
      discountVnd: 0,
      totalVnd: 0,
    };
  }

  let discountPercent = 0;
  let discountLabel: string | undefined;
  let nextTierHint: string | undefined;

  if (count >= 5) {
    discountPercent = settings.combo5DiscountPercent;
    discountLabel = `Combo 5+ sản phẩm (-${discountPercent}%)`;
  } else if (count >= 3) {
    discountPercent = settings.combo3DiscountPercent;
    discountLabel = `Combo 3+ sản phẩm (-${discountPercent}%)`;
    const need = 5 - count;
    nextTierHint = `Thêm ${need} sản phẩm nữa để được giảm ${settings.combo5DiscountPercent}%`;
  } else {
    const need = 3 - count;
    nextTierHint = `Thêm ${need} sản phẩm nữa để mở khóa Combo giảm ${settings.combo3DiscountPercent}%`;
  }

  const discountVnd = Math.round((subtotalVnd * discountPercent) / 100);
  const totalVnd = Math.max(0, subtotalVnd - discountVnd);

  return {
    subtotalVnd,
    discountVnd,
    totalVnd,
    discountLabel,
    nextTierHint,
  };
}

export function buildVietQrUrl(
  settings: Pick<StoreSettings, "bankId" | "accountNo" | "accountName">,
  amountVnd: number,
  orderCode: string
): string {
  const bankId = encodeURIComponent(settings.bankId.trim());
  const accountNo = encodeURIComponent(settings.accountNo.trim());
  const addInfo = encodeURIComponent(orderCode);
  const accountName = encodeURIComponent(settings.accountName.trim());
  return `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${amountVnd}&addInfo=${addInfo}&accountName=${accountName}`;
}

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)} ₫`;
}
