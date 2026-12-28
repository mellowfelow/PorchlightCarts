'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { getAllProducts } from '@/lib/catalog';
import {
  calculateShipping,
  isValidUsZip,
  lookupUsZipLocation,
  normalizeUsZip,
} from '@/lib/shipping';
import { SITE } from '@/lib/site';
import { money } from '@/lib/order';
import { useStore } from './StoreProvider';

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME',
  'MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','PR',
  'RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function CheckoutClient() {
  const router = useRouter();
  const { cart, cartSubtotal, updateQuantity, removeFromCart, clearCart } = useStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateCode, setStateCode] = useState('CA');
  const [zip, setZip] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit-card');
  const [usePayIn4, setUsePayIn4] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submittingChannel, setSubmittingChannel] = useState<'email' | 'whatsapp' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const enrichedItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = getAllProducts().find((p) => p.id === item.productId);
        return product ? { ...item, product } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart]);

  const shippingQuote = useMemo(() => {
    return calculateShipping(
      enrichedItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      zip
    );
  }, [enrichedItems, zip]);

  const stateMismatch =
    shippingQuote.validZip &&
    Boolean(shippingQuote.stateCode) &&
    shippingQuote.stateCode !== stateCode;

  function handleZipChange(rawValue: string) {
    const cleaned = normalizeUsZip(rawValue);
    setZip(cleaned);
    const detected = lookupUsZipLocation(cleaned);
    if (detected && US_STATES.includes(detected.stateCode)) {
      setStateCode(detected.stateCode);
    }
  }

  const cryptoDiscount =
    paymentMethod === 'crypto'
      ? Math.round(cartSubtotal * (SITE.orderRules.cryptoDiscountPercent / 100))
      : 0;

  const estimatedTotal = Math.max(
    0,
    cartSubtotal - cryptoDiscount + (shippingQuote.validZip ? shippingQuote.totalShipping : 0)
  );

  const meetsMinOrder = cartSubtotal >= SITE.orderRules.minOrder;

  async function submitOrder(channel: 'email' | 'whatsapp') {
    setErrorMsg(null);

    if (!meetsMinOrder) {
      setErrorMsg(`Minimum order is ${money(SITE.orderRules.minOrder)}.`);
      return;
    }
    if (!name.trim() || !email.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setErrorMsg('Please complete all required contact and delivery address fields.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setErrorMsg('Please enter a valid email address so we can send your order confirmation.');
      return;
    }
    if (!isValidUsZip(zip)) {
      setErrorMsg('Please enter a valid 5-digit US ZIP code (00501–99950) to calculate freight.');
      return;
    }

    const chosenMethod = SITE.reply.paymentMethods.find((m) => m.id === paymentMethod);
    if (!chosenMethod || !chosenMethod.available) {
      setErrorMsg('Selected payment method is currently unavailable. Please pick another option.');
      return;
    }
    if (chosenMethod.maxOrder !== undefined && cartSubtotal >= chosenMethod.maxOrder) {
      setErrorMsg(`${chosenMethod.label} is only available for orders under ${money(chosenMethod.maxOrder)}. Please choose another payment method.`);
      return;
    }

    setSubmittingChannel(channel);
    try {
      const res = await fetch('/api/contact/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formName: 'order',
          channel,
          honeypot,
          customer: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
            state: stateCode,
            zip: normalizeUsZip(zip),
            notes: notes.trim() || undefined,
          },
          paymentMethod: usePayIn4 ? 'pay-in-4' : paymentMethod,
          items: enrichedItems.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Could not submit order. Please double-check your details.');
        setSubmittingChannel(null);
        return;
      }

      if (data.waUrl) {
        try {
          window.sessionStorage.setItem(`plc_wa_${data.orderId}`, data.waUrl);
        } catch { /* Ignore */ }
      }

      clearCart();
      setSubmittingChannel(null);

      router.push(
        `/thank-you-order/?order=${encodeURIComponent(data.orderId)}&channel=${encodeURIComponent(
          channel
        )}&total=${encodeURIComponent(String(data.total))}&method=${encodeURIComponent(usePayIn4 ? 'pay-in-4' : paymentMethod)}`
      );
    } catch {
      setErrorMsg('Network error submitting your order. Please try again.');
      setSubmittingChannel(null);
    }
  }

  if (enrichedItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#A8B0AA]" strokeWidth={1.3} />
        <h1 className="font-display mt-5 text-2xl font-semibold text-[#161B18]">Your cart is empty</h1>
        <p className="mt-2 text-sm text-[#525C55]">
          Add items to your cart before checking out.
        </p>
        <Link
          href="/shop/"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#1B4332] px-6 py-3 text-sm font-medium text-white hover:bg-[#143326]"
        >
          Browse Golf Carts
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/shop/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B4332] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Continue Shopping
      </Link>

      <h1 className="font-display mt-4 text-3xl font-semibold tracking-tight text-[#161B18]">
        Checkout
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        {/* Left column: Form */}
        <div className="space-y-6 lg:col-span-3">
          <form
            onSubmit={(e) => { e.preventDefault(); submitOrder('email'); }}
            className="space-y-6"
          >
            {/* Honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            {/* Contact Information */}
            <div className="space-y-4 rounded-xl border border-[#E5E3DB] bg-white p-6">
              <h2 className="text-base font-semibold text-[#161B18]">Contact Information</h2>
              <div>
                <label className="block text-xs font-medium text-[#525C55]">Full Name *</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Ellis"
                  className="mt-1.5 w-full rounded-lg border border-[#D5D2C8] px-4 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#525C55]">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jordan@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#D5D2C8] px-4 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#525C55]">Phone / WhatsApp *</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                    className="mt-1.5 w-full rounded-lg border border-[#D5D2C8] px-4 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Delivery Address & Freight */}
            <div className="space-y-4 rounded-xl border border-[#E5E3DB] bg-white p-6">
              <h2 className="text-base font-semibold text-[#161B18]">Delivery Address &amp; Freight</h2>
              <div>
                <label className="block text-xs font-medium text-[#525C55]">Street Address *</label>
                <input
                  required
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="742 Harbor View Ln"
                  className="mt-1.5 w-full rounded-lg border border-[#D5D2C8] px-4 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-6 gap-3">
                <div className="col-span-6 sm:col-span-3">
                  <label className="block text-xs font-medium text-[#525C55]">City *</label>
                  <input
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Newport Beach"
                    className="mt-1.5 w-full rounded-lg border border-[#D5D2C8] px-4 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
                <div className="col-span-3 sm:col-span-1">
                  <label className="block text-xs font-medium text-[#525C55]">State *</label>
                  <select
                    value={stateCode}
                    onChange={(e) => setStateCode(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#D5D2C8] bg-white px-2 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                  >
                    {US_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-3 sm:col-span-2">
                  <label className="block text-xs font-medium text-[#525C55]">ZIP Code *</label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    value={zip}
                    onChange={(e) => handleZipChange(e.target.value)}
                    placeholder="92660"
                    className="mt-1.5 w-full rounded-lg border border-[#D5D2C8] px-4 py-2.5 text-sm font-mono text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              </div>

              {stateMismatch && (
                <div className="flex items-start gap-2 rounded-lg border border-[#E5C998] bg-[#FDF9F1] px-3 py-2.5 text-xs text-[#7D5112]">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    ZIP {shippingQuote.zip} maps to <strong>{shippingQuote.stateName} ({shippingQuote.stateCode})</strong>. Freight is calculated from your ZIP code —{' '}
                    <button type="button" onClick={() => setStateCode(shippingQuote.stateCode)} className="font-semibold underline cursor-pointer">
                      set state to {shippingQuote.stateCode}
                    </button>.
                  </span>
                </div>
              )}

              {shippingQuote.validZip ? (
                <div className="space-y-2.5 rounded-lg border border-[#DCE6DF] bg-[#F3F7F4] p-4 text-xs text-[#161B18] tabular-nums">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B4332]">
                      <Truck className="h-4 w-4" />
                      Zone {shippingQuote.zone} · {shippingQuote.stateName}
                    </span>
                    <span className="font-mono font-semibold">{money(shippingQuote.totalShipping)}</span>
                  </div>
                  <div className="text-xs text-[#3F4742]">
                    {shippingQuote.regionLabel} · Est. transit {shippingQuote.estimatedTransit}
                  </div>
                  <div className="space-y-1 border-t border-[#D7E4DB] pt-2">
                    {shippingQuote.breakdown.map((line) => (
                      <div key={`${line.productId}-${line.carrierTier}`} className="flex justify-between gap-2 text-xs text-[#3F4742]">
                        <span className="truncate">{line.name} ×{line.quantity} ({line.carrierTier})</span>
                        <span className="shrink-0 font-mono font-medium text-[#161B18]">{money(line.cost)}</span>
                      </div>
                    ))}
                  </div>
                  {(shippingQuote.multiCartSavings > 0 || shippingQuote.bundleSavings > 0) && (
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#1B4332]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Freight savings applied:{' '}
                        {shippingQuote.multiCartSavings > 0 ? `${money(shippingQuote.multiCartSavings)} multi-cart consolidation` : ''}
                        {shippingQuote.multiCartSavings > 0 && shippingQuote.bundleSavings > 0 ? ' + ' : ''}
                        {shippingQuote.bundleSavings > 0 ? `${money(shippingQuote.bundleSavings)} bundled accessory parcel` : ''}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg bg-[#F2F1EC] px-4 py-3 text-xs text-[#525C55]">
                  Enter your 5-digit US ZIP code above to lock in your exact location freight rate ({shippingQuote.totalWeightLbs} lbs total shipment).
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div className="space-y-3 rounded-xl border border-[#E5E3DB] bg-white p-6">
              <h2 className="text-base font-semibold text-[#161B18]">Payment Method</h2>
              <div className="space-y-2.5">
                {SITE.reply.paymentMethods.filter((m) => !m.isFinancing).map((method) => {
                  const overMaxOrder = method.maxOrder !== undefined && cartSubtotal >= method.maxOrder;
                  const isAvailable = method.available && !overMaxOrder;
                  const selected = paymentMethod === method.id;
                  return (
                    <label
                      key={method.id}
                      className={`flex items-start gap-3 rounded-lg border p-4 text-sm transition-colors ${
                        !isAvailable
                          ? 'cursor-not-allowed border-[#ECEAE3] bg-[#F7F6F2] opacity-65'
                          : selected
                          ? 'cursor-pointer border-[#1B4332] bg-[#F3F7F4]'
                          : 'cursor-pointer border-[#E5E3DB] hover:border-[#BDBAB0]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        disabled={!isAvailable}
                        checked={selected}
                        onChange={() => setPaymentMethod(method.id)}
                        className="mt-0.5 accent-[#1B4332]"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#161B18]">{method.label}</span>
                          {overMaxOrder && (
                            <span className="text-xs font-medium text-[#9A651D]">
                              Orders under {money(method.maxOrder!)} only
                            </span>
                          )}
                          {method.maintenanceNote && !overMaxOrder && (
                            <span className="text-xs font-medium text-[#9A651D]">{method.maintenanceNote}</span>
                          )}
                          {method.discountPercent && (
                            <span className="text-xs font-semibold text-[#1B4332]">Save {method.discountPercent}%</span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#525C55]">{method.description}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Payment Plan */}
            <div className="space-y-3 rounded-xl border border-[#E5E3DB] bg-white p-6">
              <h2 className="text-base font-semibold text-[#161B18]">Payment Plan</h2>
              <div className="space-y-2.5">
                <label
                  className={`flex items-start gap-3 rounded-lg border p-4 text-sm transition-colors ${
                    !usePayIn4
                      ? 'cursor-pointer border-[#1B4332] bg-[#F3F7F4]'
                      : 'cursor-pointer border-[#E5E3DB] hover:border-[#BDBAB0]'
                  }`}
                >
                  <input type="radio" name="paymentPlan" checked={!usePayIn4} onChange={() => setUsePayIn4(false)} className="mt-0.5 accent-[#1B4332]" />
                  <div>
                    <span className="font-semibold text-[#161B18]">Pay in Full</span>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#525C55]">Full amount due at time of order.</p>
                  </div>
                </label>
                <label
                  className={`flex items-start gap-3 rounded-lg border p-4 text-sm transition-colors ${
                    usePayIn4
                      ? 'cursor-pointer border-[#1B4332] bg-[#F3F7F4]'
                      : 'cursor-pointer border-[#E5E3DB] hover:border-[#BDBAB0]'
                  }`}
                >
                  <input type="radio" name="paymentPlan" checked={usePayIn4} onChange={() => setUsePayIn4(true)} className="mt-0.5 accent-[#1B4332]" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#161B18]">Pay in 4</span>
                      <span className="text-xs font-semibold text-[#1B4332]">25% today</span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#525C55]">
                      4 equal payments — 25% due today, remaining 3 payments every 4 weeks.
                    </p>
                  </div>
                </label>
              </div>
              {usePayIn4 && (
                <div className="rounded-lg bg-[#F3F7F4] px-4 py-3 text-xs text-[#1B4332]">
                  First installment: <span className="font-semibold">{money(Math.round((estimatedTotal / 4) * 100) / 100)}</span> due today
                  · 3 remaining payments of <span className="font-semibold">{money(Math.round((estimatedTotal / 4) * 100) / 100)}</span> every 4 weeks
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="rounded-xl border border-[#E5E3DB] bg-white p-6">
              <label className="block text-xs font-medium text-[#525C55]">
                Delivery Gate Code or Cart Fitment Notes (optional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gated community access notes, preferred delivery weekday, or cart model for accessory fitment..."
                className="mt-1.5 w-full rounded-lg border border-[#D5D2C8] bg-white px-4 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {!meetsMinOrder && (
              <div className="flex items-start gap-2.5 rounded-lg border border-[#E5C998] bg-[#FDF9F1] p-4 text-sm text-[#7D5112]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Minimum order value is {money(SITE.orderRules.minOrder)}. Add{' '}
                  {money(SITE.orderRules.minOrder - cartSubtotal)} more to check out.
                </span>
              </div>
            )}

            {/* Submit buttons */}
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="submit"
                disabled={submittingChannel !== null || !meetsMinOrder}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>{submittingChannel === 'email' ? 'Placing Order…' : 'Place Order via Email'}</span>
              </button>
              <button
                type="button"
                disabled={submittingChannel !== null || !meetsMinOrder}
                onClick={() => submitOrder('whatsapp')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-[#1B4332] bg-white px-6 py-3.5 text-sm font-semibold text-[#1B4332] transition-colors hover:bg-[#F2F6F3] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{submittingChannel === 'whatsapp' ? 'Preparing…' : 'Place Order via WhatsApp'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right column: Order summary (sticky) */}
        <div className="lg:col-span-2">
          <div className="lg:sticky lg:top-20">
            <div className="rounded-xl border border-[#E5E3DB] bg-white p-6">
              <h2 className="flex items-center gap-2 text-base font-semibold text-[#161B18]">
                <ShoppingBag className="h-4 w-4 text-[#1B4332]" />
                Order Summary
              </h2>

              <div className="mt-4 divide-y divide-[#ECEAE3]">
                {enrichedItems.map((item) => (
                  <div key={item.productId} className="flex gap-3 py-3 first:pt-0">
                    {item.product.images[0] && (
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F2F1EC]">
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <Link href={item.product.url} className="text-sm font-medium text-[#161B18] hover:text-[#1B4332] line-clamp-2">
                        {item.product.name}
                      </Link>
                      <div className="mt-0.5 text-xs text-[#7A837D]">{item.product.brand}</div>
                      <div className="mt-1.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#E5E3DB]">
                          <button type="button" onClick={() => updateQuantity(item.productId, item.quantity - 1)} aria-label="Decrease quantity" className="px-2 py-1 text-[#525C55] hover:text-[#161B18] cursor-pointer">
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 text-xs font-medium tabular-nums">{item.quantity}</span>
                          <button type="button" onClick={() => updateQuantity(item.productId, item.quantity + 1)} aria-label="Increase quantity" className="px-2 py-1 text-[#525C55] hover:text-[#161B18] cursor-pointer">
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-semibold tabular-nums text-[#161B18]">
                            {money((item.product.displayPriceUsd ?? 0) * item.quantity)}
                          </span>
                          <button type="button" onClick={() => removeFromCart(item.productId)} aria-label={`Remove ${item.product.name}`} className="p-1 text-[#7A837D] hover:text-red-700 cursor-pointer">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-[#ECEAE3] pt-4 text-sm tabular-nums">
                <div className="flex justify-between text-[#525C55]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#161B18]">{money(cartSubtotal)}</span>
                </div>
                {cryptoDiscount > 0 && (
                  <div className="flex justify-between font-medium text-[#1B4332]">
                    <span>Crypto Discount (10%)</span>
                    <span>-{money(cryptoDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#525C55]">
                  <span>Freight {shippingQuote.validZip ? `(${shippingQuote.stateCode} ${shippingQuote.zip})` : ''}</span>
                  <span className="font-medium text-[#161B18]">
                    {shippingQuote.validZip ? money(shippingQuote.totalShipping) : 'Enter ZIP'}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#ECEAE3] pt-2 text-base font-semibold text-[#161B18]">
                  <span>{shippingQuote.validZip ? 'Order Total' : 'Estimated Total'}</span>
                  <span className="font-mono">{money(estimatedTotal)}</span>
                </div>
                {usePayIn4 && (
                  <div className="flex justify-between pt-1 text-sm font-semibold text-[#1B4332]">
                    <span>Due Today (25%)</span>
                    <span className="font-mono">{money(Math.round((estimatedTotal / 4) * 100) / 100)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
