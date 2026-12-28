'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { getAllProducts } from '@/lib/catalog';
import { SITE } from '@/lib/site';
import { money } from '@/lib/order';
import { useStore } from './StoreProvider';

export default function CartDrawer() {
  const {
    cart,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const enrichedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = getAllProducts().find((p) => p.id === item.productId);
        return product ? { ...item, product } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart]);

  const meetsMinOrder = cartSubtotal >= SITE.orderRules.minOrder;

  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]">
      <div
        className="fixed inset-0"
        aria-hidden="true"
        onClick={() => setCartOpen(false)}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="relative z-10 flex h-full w-full max-w-lg flex-col bg-[#FAFAF7] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E3DB] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#1B4332]" />
            <h2 className="text-base font-semibold text-[#161B18]">Your Cart</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart drawer"
            className="rounded-md p-2 text-[#525C55] hover:bg-[#F2F1EC] hover:text-[#161B18] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {enrichedItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-10 w-10 text-[#A8B0AA]" strokeWidth={1.4} />
              <p className="mt-4 text-base font-semibold text-[#161B18]">Your cart is empty</p>
              <p className="mt-1 max-w-xs text-sm text-[#525C55]">
                Explore street-legal LSVs, lifted electric carts, gas models, and lithium kits.
              </p>
              <Link
                href="/shop/"
                onClick={() => setCartOpen(false)}
                className="mt-6 rounded-md bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#143326]"
              >
                Browse Golf Carts
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Item list */}
              <div className="divide-y divide-[#E5E3DB] rounded-lg border border-[#E5E3DB] bg-white">
                {enrichedItems.map((item) => (
                  <div key={item.productId} className="flex items-start justify-between gap-4 p-4">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={item.product.url}
                        onClick={() => setCartOpen(false)}
                        className="text-sm font-semibold text-[#161B18] hover:text-[#1B4332]"
                      >
                        {item.product.name}
                      </Link>
                      <div className="mt-0.5 text-xs text-[#525C55]">{item.product.brand}</div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="inline-flex items-center rounded-md border border-[#E5E3DB]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="px-2 py-1 text-[#525C55] hover:text-[#161B18] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="px-2 py-1 text-[#525C55] hover:text-[#161B18] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId)}
                          aria-label={`Remove ${item.product.name}`}
                          className="p-1.5 text-[#7A837D] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right font-mono text-sm font-semibold text-[#161B18] tabular-nums">
                      {money((item.product.displayPriceUsd ?? 0) * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {!meetsMinOrder && (
                <div className="flex items-start gap-2.5 rounded-md border border-[#E5C998] bg-[#FDF9F1] p-3 text-xs text-[#7D5112]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Minimum order value is {money(SITE.orderRules.minOrder)}. Add{' '}
                    {money(SITE.orderRules.minOrder - cartSubtotal)} more to check out.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer summary + checkout CTA */}
        {enrichedItems.length > 0 && (
          <div className="border-t border-[#E5E3DB] bg-white px-5 py-4">
            <div className="space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-[#525C55]">
                <span>Subtotal</span>
                <span className="font-medium text-[#161B18]">{money(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#525C55]">
                <span>Freight &amp; payment</span>
                <span className="font-medium text-[#161B18]">Calculated at checkout</span>
              </div>
              <div className="flex justify-between border-t border-[#ECEAE3] pt-2 text-sm font-semibold text-[#161B18]">
                <span>Subtotal</span>
                <span className="font-mono">{money(cartSubtotal)}</span>
              </div>
            </div>

            <Link
              href="/checkout/"
              onClick={() => setCartOpen(false)}
              className={`mt-4 block w-full rounded-md bg-[#1B4332] px-4 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-[#143326] ${
                !meetsMinOrder ? 'pointer-events-none opacity-50' : ''
              }`}
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
