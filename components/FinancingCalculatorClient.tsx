'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator } from 'lucide-react';
import { PRODUCTS } from '@/lib/products';
import { money } from '@/lib/order';
import { useStore } from './StoreProvider';

export default function FinancingCalculatorClient() {
  const { addToCart, setCartOpen } = useStore();
  const [selectedId, setSelectedId] = useState(PRODUCTS[0].id);
  const [customAmount, setCustomAmount] = useState<string>(String(PRODUCTS[0].price));

  const selectedProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedId) || PRODUCTS[0],
    [selectedId]
  );

  const amount = Math.max(200, Number(customAmount) || 0);
  const installment = amount / 4;

  const schedule = [
    { label: 'Payment 1 — Today (Reserves Cart & Dispatch Slot)', due: 'At Order Approval' },
    { label: 'Payment 2 — 2 Weeks Later', due: 'Day 14' },
    { label: 'Payment 3 — 4 Weeks Later', due: 'Day 28' },
    { label: 'Payment 4 — 6 Weeks Later (Final Installment)', due: 'Day 42' },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Interactive Pay-in-4 Calculator */}
      <div className="rounded-xl border border-[#E5E3DB] bg-white p-6 sm:p-8 lg:col-span-7">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1B4332]">
          <Calculator className="h-4 w-4" />
          <span>Interactive Pay-in-4 Breakdown</span>
        </div>
        <h2 className="font-display mt-2 text-2xl font-semibold text-[#161B18]">
          Calculate Your 4 Equal Installments
        </h2>

        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="fin-model" className="block text-xs font-medium text-[#525C55]">
              Pick a Cart or Kit
            </label>
            <select
              id="fin-model"
              value={selectedId}
              onChange={(e) => {
                const next = PRODUCTS.find((p) => p.id === e.target.value);
                setSelectedId(e.target.value);
                if (next) setCustomAmount(String(next.price));
              }}
              className="mt-1.5 w-full rounded-md border border-[#D5D2C8] bg-white px-3 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
            >
              {PRODUCTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {money(p.price)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="fin-amount" className="block text-xs font-medium text-[#525C55]">
              Or Enter Custom Order Total (including estimated freight)
            </label>
            <input
              id="fin-amount"
              type="number"
              min={200}
              step={50}
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 font-mono text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
            />
          </div>

          {/* 4-Installment Schedule Table */}
          <div className="rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-5">
            <div className="flex items-baseline justify-between border-b border-[#E5E3DB] pb-4">
              <div>
                <div className="text-xs text-[#525C55]">Each Bi-Weekly Payment</div>
                <div className="mt-1 font-mono text-3xl font-semibold text-[#1B4332] tabular-nums">
                  {money(installment)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#525C55]">Order Total</div>
                <div className="mt-1 font-mono text-base font-semibold text-[#161B18] tabular-nums">
                  {money(amount)}
                </div>
              </div>
            </div>

            <div className="mt-4 divide-y divide-[#ECEAE3]">
              {schedule.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-medium text-[#161B18]">{row.label}</div>
                    <div className="text-[#525C55]">{row.due}</div>
                  </div>
                  <div className="font-mono font-semibold text-[#161B18] tabular-nums">
                    {money(installment)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                addToCart(selectedProduct.id, 1);
                setCartOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-md bg-[#1B4332] px-5 py-3 text-xs font-medium text-white hover:bg-[#143326] cursor-pointer"
            >
              <span>Add {selectedProduct.name.split(' ').slice(0, 3).join(' ')} to Cart</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <Link
              href="/shop/"
              className="inline-flex items-center gap-2 rounded-md border border-[#D5D2C8] bg-white px-5 py-3 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
            >
              Browse All Models
            </Link>
          </div>
        </div>
      </div>

      {/* How Pay in 4 Works */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-xl border border-[#E5E3DB] bg-white p-6">
          <h3 className="text-base font-semibold text-[#161B18]">How Pay in 4 Works at Porchlight</h3>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#525C55]">
            <li>
              <strong className="text-[#161B18]">01. Select Pay in 4 at checkout.</strong> Enter
              your US delivery ZIP code to include exact freight shipping in your four-part plan.
            </li>
            <li>
              <strong className="text-[#161B18]">02. Receive your payment schedule.</strong> Our
              dispatch desk emails your verified first-installment link (25% of total) and
              bi-weekly dates.
            </li>
            <li>
              <strong className="text-[#161B18]">03. Pre-delivery inspection begins.</strong> Once
              Installment 1 clears, your cart is reserved and scheduled onto an insured carrier.
            </li>
          </ol>
        </div>

        <div className="rounded-xl border border-[#E5E3DB] bg-[#F2F1EC] p-6">
          <h3 className="text-sm font-semibold text-[#161B18]">Prefer 10% Off Upfront?</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#525C55]">
            Orders settled in full via Cryptocurrency (BTC, ETH, USDT, or USDC) automatically
            receive a 10% discount on product subtotal at checkout.
          </p>
        </div>
      </div>
    </div>
  );
}
