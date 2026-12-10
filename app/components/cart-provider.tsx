"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = { slug: string; quantity: number };
type CartContextValue = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  add: (slug: string, quantity?: number) => void;
  setQuantity: (slug: string, quantity: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "rayo-store-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CartLine[];
          if (Array.isArray(parsed)) {
            setLines(parsed.filter((item) => typeof item.slug === "string" && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 20));
          }
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      } finally {
        setReady(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const value = useMemo<CartContextValue>(() => ({
    lines,
    count: lines.reduce((sum, item) => sum + item.quantity, 0),
    ready,
    add: (slug, quantity = 1) => setLines((current) => {
      const existing = current.find((item) => item.slug === slug);
      if (existing) return current.map((item) => item.slug === slug ? { ...item, quantity: Math.min(20, item.quantity + quantity) } : item);
      return [...current, { slug, quantity: Math.min(20, Math.max(1, quantity)) }];
    }),
    setQuantity: (slug, quantity) => setLines((current) => quantity <= 0 ? current.filter((item) => item.slug !== slug) : current.map((item) => item.slug === slug ? { ...item, quantity: Math.min(20, quantity) } : item)),
    remove: (slug) => setLines((current) => current.filter((item) => item.slug !== slug)),
    clear: () => setLines([]),
  }), [lines, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe utilizarse dentro de CartProvider.");
  return context;
}
