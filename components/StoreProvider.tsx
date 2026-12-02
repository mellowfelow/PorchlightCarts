'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS, type Product } from '@/lib/products';

export interface CartItem {
  productId: string;
  quantity: number;
  selectedColor?: string;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (productId: string, quantity?: number, selectedColor?: string) => void;
  updateQuantity: (productId: string, quantity: number, selectedColor?: string) => void;
  removeFromCart: (productId: string, selectedColor?: string) => void;
  clearCart: () => void;
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  setCompareSelection: (ids: string[]) => void;
  removeCompare: (productId: string) => void;
  clearCompare: () => void;
  toastMessage: string | null;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = 'porchlight_cart_v1';
const COMPARE_KEY = 'porchlight_compare_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedCart = window.localStorage.getItem(CART_KEY);
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          if (Array.isArray(parsed)) setCart(parsed);
        }
        const savedCompare = window.localStorage.getItem(COMPARE_KEY);
        if (savedCompare) {
          const parsed = JSON.parse(savedCompare);
          if (Array.isArray(parsed)) setCompareIds(parsed.slice(0, 3));
        }
      } catch {
        // Ignore storage access issues in restricted contexts
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
    } catch {
      // Ignore
    }
  }, [compareIds, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const addToCart = useCallback(
    (productId: string, quantity = 1, selectedColor?: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;
      const color = selectedColor || product.colors[0];

      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === productId && i.selectedColor === color
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
          return next;
        }
        return [...prev, { productId, quantity, selectedColor: color }];
      });
      showToast(`Added ${product.name} to cart`);
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number, selectedColor?: string) => {
      setCart((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (i) => !(i.productId === productId && i.selectedColor === selectedColor)
          );
        }
        return prev.map((i) =>
          i.productId === productId && i.selectedColor === selectedColor
            ? { ...i, quantity }
            : i
        );
      });
    },
    []
  );

  const removeFromCart = useCallback((productId: string, selectedColor?: string) => {
    setCart((prev) =>
      prev.filter(
        (i) => !(i.productId === productId && i.selectedColor === selectedColor)
      )
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleCompare = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          showToast(`Removed ${product?.name || 'item'} from comparison`);
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 3) {
          showToast('Comparison holds up to 3 carts at a time');
          return prev;
        }
        showToast(`Added ${product?.name || 'item'} to comparison`);
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const setCompareSelection = useCallback((ids: string[]) => {
    const unique = Array.from(new Set(ids)).slice(0, 3);
    setCompareIds(unique);
  }, []);

  const removeCompare = useCallback((productId: string) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const { cartCount, cartSubtotal } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    for (const item of cart) {
      const p: Product | undefined = PRODUCTS.find((prod) => prod.id === item.productId);
      if (!p) continue;
      count += item.quantity;
      subtotal += p.price * item.quantity;
    }
    return { cartCount: count, cartSubtotal: subtotal };
  }, [cart]);

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartSubtotal,
      cartOpen,
      setCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      compareIds,
      toggleCompare,
      setCompareSelection,
      removeCompare,
      clearCompare,
      toastMessage,
    }),
    [
      cart,
      cartCount,
      cartSubtotal,
      cartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      compareIds,
      toggleCompare,
      setCompareSelection,
      removeCompare,
      clearCompare,
      toastMessage,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
