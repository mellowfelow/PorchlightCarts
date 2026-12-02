'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import { SITE } from '@/lib/site';
import { money, paymentMethodParts } from '@/lib/order';
import { waLink } from '@/lib/whatsapp';

/**
 * Order confirmation page: shows order reference, instructs customer to watch
 * their inbox for the official payment-details email, and provides WhatsApp handoff when selected.
 */
function ThankYouOrderInner() {
  const sp = useSearchParams();
  const orderId = sp.get('order') || '';
  const channel = sp.get('channel') || 'email';
  const total = Number(sp.get('total') || 0);
  const methodId = sp.get('method') || 'bank-transfer';
  const method = paymentMethodParts(methodId);

  const [waUrl] = useState<string | null>(() => {
    if (!orderId) return null;
    if (typeof window !== 'undefined') {
      try {
        const saved = window.sessionStorage.getItem(`plc_wa_${orderId}`);
        if (saved) return saved;
      } catch {
        // Ignore
      }
    }
    return waLink(
      `Hi ${SITE.name}, I just placed order #${orderId} (${method.label}${
        total > 0 ? `, estimated total ${money(total)}` : ''
      }). Please let me know when payment details are ready.`
    );
  });

  return (
    <div className="mx-auto max-w-[680px] px-4 py-16 sm:px-6">
      <div className="rounded-xl border border-[#E5E3DB] bg-white p-8">
        <div className="flex items-center gap-3 text-[#1B4332]">
          <CheckCircle2 className="h-7 w-7 shrink-0" />
          <p className="text-xs font-semibold">Order Confirmation</p>
        </div>

        <h1 className="font-display mt-3 text-3xl font-semibold text-[#161B18]">
          Thank You — Your Order Has Been Logged
        </h1>

        {orderId && (
          <div className="mt-5 rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[#525C55]">Order Reference</span>
              <span className="font-mono font-semibold text-[#161B18]">{orderId}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[#525C55]">Selected Payment Method</span>
              <span className="font-medium text-[#161B18]">{method.label}</span>
            </div>
            {total > 0 && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                <span className="text-[#525C55]">Estimated Total (incl. shipping)</span>
                <span className="font-mono font-semibold text-[#161B18]">{money(total)}</span>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex items-start gap-3 rounded-lg border border-[#DCE5DF] bg-[#F2F6F3] p-4 text-sm text-[#161B18]">
          <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
          <div>
            <p className="font-semibold">Watch your inbox for your payment-details email</p>
            <p className="mt-1 text-xs leading-relaxed text-[#3F4742]">
              We have sent an order confirmation email to the address you provided. Our dispatch
              desk is reviewing your delivery ZIP code and will follow up shortly with your
              official payment-details email and tap-to-copy instructions.
            </p>
          </div>
        </div>

        {channel === 'whatsapp' && waUrl && (
          <div className="mt-6 rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-5">
            <p className="text-sm font-semibold text-[#161B18]">
              Continue on WhatsApp with Our Sales Desk
            </p>
            <p className="mt-1 text-xs text-[#525C55]">
              Tap below to send your pre-filled order summary directly to {SITE.name} on WhatsApp.
            </p>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#1B4332] px-5 py-3 text-xs font-medium text-white hover:bg-[#143326]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Open WhatsApp Order Message</span>
            </a>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#ECEAE3] pt-6">
          <Link
            href="/shop/"
            className="rounded-md bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#143326]"
          >
            Continue Shopping
          </Link>
          <Link
            href="/"
            className="rounded-md border border-[#D5D2C8] bg-white px-5 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ThankYouOrderPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#525C55]">Loading order confirmation…</div>}>
      <ThankYouOrderInner />
    </Suspense>
  );
}
