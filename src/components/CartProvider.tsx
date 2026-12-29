"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { calculateCartPricing } from "@/lib/pricing";
import type { PublicProduct, StoreSettings } from "@/lib/types";

interface CheckoutTarget {
  mode: "cart" | "direct" | "all_access";
  directProduct?: PublicProduct;
}

interface CartContextValue {
  cartIds: string[];
  cartProducts: PublicProduct[];
  allProducts: PublicProduct[];
  settings: StoreSettings;
  userEmail: string | null;
  pricing: ReturnType<typeof calculateCartPricing>;
  isInCart: (id: string) => boolean;
  toggleCart: (id: string) => void;
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  demoProduct: PublicProduct | null;
  openDemo: (product: PublicProduct) => void;
  closeDemo: () => void;
  checkoutTarget: CheckoutTarget | null;
  openCartCheckout: () => void;
  openDirectCheckout: (product: PublicProduct) => void;
  openAllAccessCheckout: () => void;
  closeCheckout: () => void;
  refreshUser: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "skill_toan_le_ai_cart_v1";

export function CartProvider({
  children,
  initialProducts,
  initialSettings,
}: {
  children: React.ReactNode;
  initialProducts: PublicProduct[];
  initialSettings: StoreSettings;
}) {
  const [cartIds, setCartIds] = useState<string[]>([]);
  const [allProducts] = useState<PublicProduct[]>(initialProducts);
  const [settings] = useState<StoreSettings>(initialSettings);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [demoProduct, setDemoProduct] = useState<PublicProduct | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(
    null
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) {
          setCartIds(parsed);
        }
      }
    } catch {
      // ignore localStorage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartIds));
    } catch {
      // ignore
    }
  }, [cartIds]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: { email: string } | null };
        setUserEmail(data.user?.email ?? null);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const cartProducts = useMemo(
    () =>
      allProducts.filter(
        (p) => cartIds.includes(p.id) && p.status === "published"
      ),
    [allProducts, cartIds]
  );

  const pricing = useMemo(
    () => calculateCartPricing(cartProducts, settings),
    [cartProducts, settings]
  );

  const isInCart = useCallback(
    (id: string) => cartIds.includes(id),
    [cartIds]
  );

  const toggleCart = useCallback((id: string) => {
    setCartIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const addToCart = useCallback((id: string) => {
    setCartIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCartIds((prev) => prev.filter((item) => item !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCartIds([]);
  }, []);

  const openDemo = useCallback((product: PublicProduct) => {
    setDemoProduct(product);
  }, []);

  const closeDemo = useCallback(() => {
    setDemoProduct(null);
  }, []);

  const openCartCheckout = useCallback(() => {
    setCheckoutTarget({ mode: "cart" });
  }, []);

  const openDirectCheckout = useCallback((product: PublicProduct) => {
    setCheckoutTarget({ mode: "direct", directProduct: product });
  }, []);

  const openAllAccessCheckout = useCallback(() => {
    setCheckoutTarget({ mode: "all_access" });
  }, []);

  const closeCheckout = useCallback(() => {
    setCheckoutTarget(null);
  }, []);

  return (
    <CartContext.Provider
      value={{
        cartIds,
        cartProducts,
        allProducts,
        settings,
        userEmail,
        pricing,
        isInCart,
        toggleCart,
        addToCart,
        removeFromCart,
        clearCart,
        demoProduct,
        openDemo,
        closeDemo,
        checkoutTarget,
        openCartCheckout,
        openDirectCheckout,
        openAllAccessCheckout,
        closeCheckout,
        refreshUser,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
