export type ProductType = "skill" | "tool";

export type ProductStatus = "published" | "coming_soon";

export interface Product {
  id: string;
  code: string;
  slug: string;
  title: string;
  type: ProductType;
  category: string;
  shortDesc: string;
  longDesc: string;
  priceVnd: number;
  originalPriceVnd: number;
  accentFrom: string;
  accentTo: string;
  coverImage?: string;
  demoVideoUrl?: string;
  deliverables: string[];
  techNotes?: string;
  version: string;
  osSupport: string;
  fileSize: string;
  downloadUrl: string;
  status: ProductStatus;
  featured?: boolean;
  createdAt: string;
}

export type PublicProduct = Omit<Product, "downloadUrl">;

export interface OrderItem {
  productId: string;
  title: string;
  priceVnd: number;
}

export type OrderStatus = "pending" | "submitted" | "approved" | "cancelled";

export interface Order {
  code: string;
  email: string;
  phoneOrZalo?: string;
  items: OrderItem[];
  isAllAccess: boolean;
  subtotalVnd: number;
  discountVnd: number;
  totalVnd: number;
  discountLabel?: string;
  activationCode?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export interface Entitlement {
  email: string;
  productIds: string[];
  isAllAccess: boolean;
  updatedAt: string;
}

export interface StoreSettings {
  siteName: string;
  tagline: string;
  bankId: string;
  bankName: string;
  accountNo: string;
  accountName: string;
  zaloUrl: string;
  zaloPhone: string;
  allAccessPriceVnd: number;
  allAccessOriginalPriceVnd: number;
  combo3DiscountPercent: number;
  combo5DiscountPercent: number;
}

export interface BonusItem {
  id: string;
  title: string;
  description: string;
  downloadUrl: string;
  badge: string;
}

export interface StoreData {
  products: Product[];
  orders: Order[];
  users: User[];
  entitlements: Record<string, Entitlement>;
  settings: StoreSettings;
  bonuses: BonusItem[];
}
