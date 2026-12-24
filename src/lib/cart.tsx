"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  key: string;
  productId: number;
  slug: string;
  name: string;
  image: string;
  size: string | null;
  price: number;
  currency: string;
  qty: number;
};

type NewItem = Omit<CartItem, "key" | "qty">;

type Ctx = {
  items: CartItem[];
  isOpen: boolean;
  count: number;
  total: number;
  currency: string;
  add: (item: NewItem) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
};

const CartContext = createContext<Ctx | null>(null);
const STORAGE = "dosei-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  // Le panier est gardé dans le téléphone, il survit au rechargement
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* panier vide */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE, JSON.stringify(items));
    } catch {
      /* stockage indisponible */
    }
  }, [items, ready]);

  const add = useCallback((item: NewItem) => {
    const key = `${item.productId}-${item.size ?? ""}`;
    setItems((prev) =>
      prev.some((x) => x.key === key)
        ? prev.map((x) => (x.key === key ? { ...x, qty: Math.min(x.qty + 1, 9) } : x))
        : [...prev, { ...item, key, qty: 1 }]
    );
    setOpen(true);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((x) => x.key !== key)
        : prev.map((x) => (x.key === key ? { ...x, qty: Math.min(qty, 9) } : x))
    );
  }, []);

  const remove = useCallback((key: string) => {
    setItems((prev) => prev.filter((x) => x.key !== key));
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      items,
      isOpen,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: items.reduce((n, i) => n + i.price * i.qty, 0),
      currency: items[0]?.currency ?? "DH",
      add,
      setQty,
      remove,
      clear: () => setItems([]),
      open: () => setOpen(true),
      close: () => setOpen(false),
    }),
    [items, isOpen, add, setQty, remove]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart doit être utilisé dans <CartProvider>");
  return ctx;
}