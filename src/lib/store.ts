import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createInitialStoreData } from "./seed";
import type {
  BonusItem,
  Entitlement,
  Order,
  Product,
  PublicProduct,
  StoreData,
  StoreSettings,
  User,
} from "./types";

const REDIS_KEY = "skill_toan_le_ai:store_v1";
const LOCAL_FILE =
  process.env.VERCEL === "1"
    ? path.join(os.tmpdir(), "skill-toan-le-ai-store.json")
    : path.join(process.cwd(), ".data", "store.json");

function isSupabaseRpcConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
      process.env.SUPABASE_ANON_KEY &&
      process.env.SUPABASE_STORE_SECRET
  );
}

async function supabaseGet(): Promise<StoreData | null> {
  const url = process.env.SUPABASE_URL!.replace(/\/$/, "");
  const anonKey = process.env.SUPABASE_ANON_KEY!;
  const secret = process.env.SUPABASE_STORE_SECRET!;

  const res = await fetch(`${url}/rest/v1/rpc/skill_store_get`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_secret: secret }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase RPC GET failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as StoreData | null;
  return data ?? null;
}

async function supabaseSet(store: StoreData): Promise<void> {
  const url = process.env.SUPABASE_URL!.replace(/\/$/, "");
  const anonKey = process.env.SUPABASE_ANON_KEY!;
  const secret = process.env.SUPABASE_STORE_SECRET!;

  const res = await fetch(`${url}/rest/v1/rpc/skill_store_set`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_secret: secret, p_data: store }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase RPC SET failed (${res.status}): ${text}`);
  }
}

function isUpstashConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

async function upstashGet(): Promise<StoreData | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const res = await fetch(`${url}/get/${REDIS_KEY}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Upstash GET failed: ${res.status}`);
  }
  const data = (await res.json()) as { result: string | null };
  if (!data.result) return null;
  return JSON.parse(data.result) as StoreData;
}

async function upstashSet(store: StoreData): Promise<void> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const res = await fetch(`${url}/set/${REDIS_KEY}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(JSON.stringify(store)),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Upstash SET failed: ${res.status}`);
  }
}

async function readLocalStore(): Promise<StoreData> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    return JSON.parse(raw) as StoreData;
  } catch {
    const initial = createInitialStoreData();
    await writeLocalStore(initial);
    return initial;
  }
}

async function writeLocalStore(store: StoreData): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(store, null, 2), "utf8");
}

export async function readStore(): Promise<StoreData> {
  if (isSupabaseRpcConfigured()) {
    const existing = await supabaseGet();
    if (existing) return existing;
    const initial = createInitialStoreData();
    await supabaseSet(initial);
    return initial;
  }
  if (isUpstashConfigured()) {
    const existing = await upstashGet();
    if (existing) return existing;
    const initial = createInitialStoreData();
    await upstashSet(initial);
    return initial;
  }
  return readLocalStore();
}

export async function writeStore(store: StoreData): Promise<void> {
  if (isSupabaseRpcConfigured()) {
    await supabaseSet(store);
    return;
  }
  if (isUpstashConfigured()) {
    await upstashSet(store);
    return;
  }
  await writeLocalStore(store);
}

export function stripDownloadUrl(product: Product): PublicProduct {
  const { downloadUrl: _omit, ...rest } = product;
  return rest;
}

export async function getProducts(): Promise<Product[]> {
  const store = await readStore();
  return store.products;
}

export async function getPublicProducts(): Promise<PublicProduct[]> {
  const products = await getProducts();
  return products.map(stripDownloadUrl);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const products = await getProducts();
  return products.find((p) => p.slug === slug);
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const products = await getProducts();
  return products.find((p) => p.id === id);
}

export async function saveProduct(product: Product): Promise<Product> {
  const store = await readStore();
  const idx = store.products.findIndex((p) => p.id === product.id);
  if (idx >= 0) {
    store.products[idx] = product;
  } else {
    store.products.unshift(product);
  }
  await writeStore(store);
  return product;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const store = await readStore();
  const before = store.products.length;
  store.products = store.products.filter((p) => p.id !== id);
  if (store.products.length === before) return false;
  await writeStore(store);
  return true;
}

export async function getOrders(): Promise<Order[]> {
  const store = await readStore();
  return [...store.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getOrderByCode(code: string): Promise<Order | undefined> {
  const store = await readStore();
  return store.orders.find((o) => o.code.toUpperCase() === code.toUpperCase());
}

export async function saveOrder(order: Order): Promise<Order> {
  const store = await readStore();
  const idx = store.orders.findIndex((o) => o.code === order.code);
  if (idx >= 0) {
    store.orders[idx] = order;
  } else {
    store.orders.unshift(order);
  }
  await writeStore(store);
  return order;
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const normalized = email.trim().toLowerCase();
  const store = await readStore();
  return store.users.find((u) => u.email.trim().toLowerCase() === normalized);
}

export async function createUser(user: User): Promise<User> {
  const store = await readStore();
  const normalized = user.email.trim().toLowerCase();
  const newUser = { ...user, email: normalized };
  store.users.push(newUser);
  await writeStore(store);
  return newUser;
}

export async function getEntitlement(email: string): Promise<Entitlement> {
  const normalized = email.trim().toLowerCase();
  const store = await readStore();
  return (
    store.entitlements[normalized] ?? {
      email: normalized,
      productIds: [],
      isAllAccess: false,
      updatedAt: new Date(0).toISOString(),
    }
  );
}

export async function grantEntitlement(
  email: string,
  productIds: string[],
  isAllAccess: boolean
): Promise<Entitlement> {
  const normalized = email.trim().toLowerCase();
  const store = await readStore();
  const current = store.entitlements[normalized] ?? {
    email: normalized,
    productIds: [],
    isAllAccess: false,
    updatedAt: new Date().toISOString(),
  };

  const mergedIds = Array.from(new Set([...current.productIds, ...productIds]));
  const updated: Entitlement = {
    email: normalized,
    productIds: mergedIds,
    isAllAccess: current.isAllAccess || isAllAccess,
    updatedAt: new Date().toISOString(),
  };
  store.entitlements[normalized] = updated;
  await writeStore(store);
  return updated;
}

export async function getSettings(): Promise<StoreSettings> {
  const store = await readStore();
  return store.settings;
}

export async function saveSettings(settings: StoreSettings): Promise<StoreSettings> {
  const store = await readStore();
  store.settings = settings;
  await writeStore(store);
  return settings;
}

export async function getBonuses(): Promise<BonusItem[]> {
  const store = await readStore();
  return store.bonuses;
}

export async function saveBonus(bonus: BonusItem): Promise<BonusItem> {
  const store = await readStore();
  const idx = store.bonuses.findIndex((b) => b.id === bonus.id);
  if (idx >= 0) {
    store.bonuses[idx] = bonus;
  } else {
    store.bonuses.push(bonus);
  }
  await writeStore(store);
  return bonus;
}

export async function deleteBonus(id: string): Promise<boolean> {
  const store = await readStore();
  const before = store.bonuses.length;
  store.bonuses = store.bonuses.filter((b) => b.id !== id);
  if (store.bonuses.length === before) return false;
  await writeStore(store);
  return true;
}
