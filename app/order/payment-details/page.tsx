'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowRight, Camera, CheckCircle2, Clock, Search } from 'lucide-react';
import CopyField from '@/components/CopyField';
import { money } from '@/lib/order';

interface PublicOrderPayment {
  id: string;
  status: string;
  customerFirstName: string;
  paymentMethod: string;
  paymentMethodLabel: string;
  paymentOpening: string;
  paymentClosing: string;
  subtotal: number;
  discount: number;
  shipping: number;
  shippingCarrier: string;
  total: number;
  dueToday?: {
    amount: number;
    isInstallment: boolean;
    label: string;
  };
  zip: string;
  items: Array<{ name: string; quantity: number; lineTotal: number }>;
  paymentDetails: {
    parsedFields: Array<{ label: string; value: string }>;
    customNote?: string;
    sentAt: string;
  } | null;
  paymentConfirmedAt: string | null;
  terms: string[];
}

function PaymentDetailsInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const orderId = (sp.get('order') || '').trim();
  const [lookupInput, setLookupInput] = useState(orderId);
  const [order, setOrder] = useState<PublicOrderPayment | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    let active = true;
    fetch(`/api/order/payment-details/?order=${encodeURIComponent(orderId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (!data.ok) {
          setOrder(null);
          setError(data.error || 'Order not found.');
        } else {
          setError(null);
          setOrder(data.order);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setOrder(null);
        setError('Unable to load payment details right now.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = lookupInput.trim();
    if (!cleaned) return;
    setLoading(true);
    setError(null);
    router.push(`/order/payment-details/?order=${encodeURIComponent(cleaned)}`);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[740px] px-4 py-16 text-center text-sm text-[#525C55]">
        Loading verified payment instructions…
      </div>
    );
  }

  if (!orderId || error || !order) {
    return (
      <div className="mx-auto max-w-[620px] px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[#E5E3DB] bg-white p-8">
          <p className="text-xs font-medium text-[#1B4332]">Official Payment Sheet</p>
          <h1 className="font-display mt-1.5 text-2xl font-semibold text-[#161B18]">
            {error ? 'Order Not Found' : 'Open Your Payment Details'}
          </h1>
          <p className="mt-2 text-sm text-[#525C55]">
            Enter the Order Number from your confirmation email or WhatsApp message (for example,{' '}
            <code className="font-mono text-xs text-[#161B18]">PLC-261201-4821</code>) to open your
            tap-to-copy payment instructions.
          </p>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLookup} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              required
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              placeholder="PLC-261201-4821"
              className="flex-1 rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3.5 py-2.5 font-mono text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#143326] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Load Payment Sheet</span>
            </button>
          </form>

          <div className="mt-6 border-t border-[#ECEAE3] pt-4 text-xs text-[#525C55]">
            Need help finding your order number?{' '}
            <Link href="/contact/" className="font-semibold text-[#1B4332] hover:underline">
              Contact Dispatch Desk →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const dueAmount = order.dueToday?.amount ?? order.total;
  const dueLabel = order.dueToday?.label ?? 'Exact Amount Due';
  const isInstallment = Boolean(order.dueToday?.isInstallment);

  return (
    <div className="mx-auto max-w-[760px] px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-[#E5E3DB] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE3] pb-4">
          <div>
            <p className="text-xs font-medium text-[#1B4332]">Official Payment Sheet</p>
            <h1 className="font-display mt-1 text-2xl font-semibold text-[#161B18] sm:text-3xl">
              Order #{order.id}
            </h1>
          </div>
          <div className="text-right tabular-nums">
            <div className="text-xs text-[#525C55]">
              {isInstallment ? 'Due Today (1 of 4)' : 'Amount Due'}
            </div>
            <div className="font-mono text-2xl font-semibold text-[#1B4332]">
              {money(dueAmount)}
            </div>
            {isInstallment && (
              <div className="text-[11px] text-[#525C55]">
                Order Total: {money(order.total)}
              </div>
            )}
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#3F4742]">
          Hi {order.customerFirstName}, {order.paymentOpening}
        </p>

        {order.paymentConfirmedAt && (
          <div className="mt-5 flex items-center gap-2.5 rounded-lg border border-[#C6DDD0] bg-[#F2F6F3] p-4 text-xs text-[#1B4332]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Your payment confirmation has been received and logged by our desk on{' '}
              {new Date(order.paymentConfirmedAt).toLocaleString()}. Thank you!
            </span>
          </div>
        )}

        {!order.paymentDetails ? (
          <div className="mt-6 flex items-start gap-3 rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-5 text-sm text-[#525C55]">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#9A651D]" />
            <div>
              <div className="font-semibold text-[#161B18]">
                Payment instructions are being prepared
              </div>
              <p className="mt-1 text-xs leading-relaxed">
                Our dispatch team has received your order and will email your verified{' '}
                {order.paymentMethodLabel} details shortly. Refresh this page once that email
                arrives.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            <div className="text-xs font-semibold text-[#161B18]">
              Tap any field below to copy ({order.paymentMethodLabel})
            </div>

            {order.paymentDetails.customNote && (
              <div className="rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-4 text-sm text-[#161B18] whitespace-pre-line">
                {order.paymentDetails.customNote}
              </div>
            )}

            <CopyField label="Order Reference (include in memo/note)" value={order.id} />
            <CopyField label={dueLabel} value={money(dueAmount)} />

            {order.paymentDetails.parsedFields.map((field, idx) => (
              <CopyField key={`${field.label}-${idx}`} label={field.label} value={field.value} />
            ))}

            <div className="pt-4">
              <p className="text-sm text-[#3F4742]">{order.paymentClosing}</p>

              {/* Screenshot instruction */}
              <div className="mt-5 flex items-start gap-3 rounded-lg border border-[#C6DDD0] bg-[#F2F6F3] p-4">
                <Camera className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
                <div className="text-xs">
                  <div className="font-semibold text-[#161B18]">After You Send Payment</div>
                  <p className="mt-1 leading-relaxed text-[#3F4742]">
                    Please take a screenshot of your payment confirmation (transfer receipt, transaction hash, or payment app confirmation screen) and upload it below. This helps us verify and process your order faster.
                  </p>
                </div>
              </div>

              <Link
                href={`/order/confirm-payment/?order=${encodeURIComponent(order.id)}`}
                className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#1B4332] px-6 py-3 text-sm font-medium text-white hover:bg-[#143326]"
              >
                <Camera className="h-4 w-4" />
                <span>I&apos;ve Sent Payment — Upload Screenshot</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Order Summary & Terms */}
        <div className="mt-8 border-t border-[#ECEAE3] pt-6">
          <h2 className="text-sm font-semibold text-[#161B18]">Order Summary</h2>
          <div className="mt-3 space-y-2 text-xs tabular-nums">
            {order.items.map((i, idx) => (
              <div key={idx} className="flex justify-between text-[#3F4742]">
                <span>
                  {i.name} × {i.quantity}
                </span>
                <span className="font-mono font-medium text-[#161B18]">{money(i.lineTotal)}</span>
              </div>
            ))}
            {order.discount > 0 && (
              <div className="flex justify-between text-[#1B4332]">
                <span>Crypto Discount (10%)</span>
                <span className="font-mono">-{money(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#525C55]">
              <span>
                {order.shippingCarrier} (ZIP {order.zip})
              </span>
              <span className="font-mono text-[#161B18]">{money(order.shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-[#ECEAE3] pt-2 font-semibold text-[#161B18]">
              <span>Order Total</span>
              <span className="font-mono">{money(order.total)}</span>
            </div>
          </div>

          <div className="mt-6 rounded-lg bg-[#FAFAF7] p-4">
            <h3 className="text-xs font-semibold text-[#161B18]">Payment &amp; Dispatch Terms</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-[#525C55]">
              {order.terms.map((t, idx) => (
                <li key={idx}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderPaymentDetailsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#525C55]">Loading…</div>}>
      <PaymentDetailsInner />
    </Suspense>
  );
}
