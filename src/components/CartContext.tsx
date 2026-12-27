"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { MENU_ITEMS, type MenuItem } from "@/data/menu";

export interface BagLineItem {
  item: MenuItem;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

interface CartContextValue {
  quantities: Record<string, number>;
  updateQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  bagItems: BagLineItem[];
  totalCount: number;
  subtotal: number;
}

const STORAGE_KEY = "sugarmoon_bag_v1";
const EMPTY_QUANTITIES: Record<string, number> = {};
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: Record<string, number> = EMPTY_QUANTITIES;

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_QUANTITIES;
    } else {
      const parsed = JSON.parse(raw) as Record<string, number>;
      cachedParsed =
        parsed && typeof parsed === "object" ? parsed : EMPTY_QUANTITIES;
    }
    return cachedParsed;
  } catch {
    return EMPTY_QUANTITIES;
  }
}

function getServerSnapshot(): Record<string, number> {
  return EMPTY_QUANTITIES;
}

function writeSnapshot(next: Record<string, number>) {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedParsed = next;
  } catch {
    cachedParsed = next;
  }
  listeners.forEach((listener) => listener());
}

const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const quantities = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const updateQuantity = useCallback((id: string, delta: number) => {
    const prev = getSnapshot();
    const nextQty = Math.max(0, (prev[id] ?? 0) + delta);
    const next = { ...prev };
    if (nextQty === 0) {
      delete next[id];
    } else {
      next[id] = nextQty;
    }
    writeSnapshot(next);
  }, []);

  const removeItem = useCallback((id: string) => {
    const prev = getSnapshot();
    if (!(id in prev)) return;
    const next = { ...prev };
    delete next[id];
    writeSnapshot(next);
  }, []);

  const clearCart = useCallback(() => {
    writeSnapshot(EMPTY_QUANTITIES);
  }, []);

  const bagItems = useMemo<BagLineItem[]>(() => {
    const list: BagLineItem[] = [];
    for (const item of MENU_ITEMS) {
      const qty = quantities[item.id] ?? 0;
      if (qty > 0) {
        const unitPrice = parseFloat(item.price) || 0;
        list.push({
          item,
          qty,
          unitPrice,
          lineTotal: unitPrice * qty,
        });
      }
    }
    return list;
  }, [quantities]);

  const totalCount = useMemo(
    () => bagItems.reduce((sum, entry) => sum + entry.qty, 0),
    [bagItems]
  );

  const subtotal = useMemo(
    () => bagItems.reduce((sum, entry) => sum + entry.lineTotal, 0),
    [bagItems]
  );

  const value = useMemo(
    () => ({
      quantities,
      updateQuantity,
      removeItem,
      clearCart,
      bagItems,
      totalCount,
      subtotal,
    }),
    [quantities, updateQuantity, removeItem, clearCart, bagItems, totalCount, subtotal]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
