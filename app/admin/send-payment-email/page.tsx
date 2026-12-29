'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Send,
  User,
} from 'lucide-react';
import type { OrderRecord } from '@/lib/orderStore';
import {
  dueTodayAmount,
  money,
  parsePaymentDetail,
  paymentMethodParts,
  paymentTermsLines,
} from '@/lib/order';
import { getBaseUrl, SITE } from '@/lib/site';
import { waPaymentDetailsMessage } from '@/lib/whatsapp';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import CopyField from '@/components/CopyField';
import StatusBadge from '@/components/admin/StatusBadge';
import WhatsAppSendPanel from '@/components/admin/WhatsAppSendPanel';

const FORMAT_SCAFFOLDS: Array<{ id: string; label: string; template: string }> = [
  {
    id: 'link',
    label: 'Credit Card Link',
    template: 'Payment Link: https://\nExpires: 24 hours from issuance',
  },
  {
    id: 'bank',
    label: 'Bank / Wire',
    template: 'Bank Name: \nAccount Holder: \nRouting Number: \nAccount Number: ',
  },
  {
    id: 'crypto',
    label: 'Crypto Wallet',
    template: 'Network / Asset: \nWallet Address: ',
  },
  {
    id: 'applepay-chime',
    label: 'Apple Pay / Chime',
    template: 'Handle / Tag: \nAccount Name: ',
  },
];

function SendPaymentComposerInner() {
  const sp = useSearchParams();
  const { adminFetch } = useAdminPasscode();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState(sp.get('order') || '');
  const [rawDetail, setRawDetail] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [previewTab, setPreviewTab] = useState<'email' | 'copy' | 'whatsapp'>('email');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showOrderPicker, setShowOrderPicker] = useState(false);
  const [sentResult, setSentResult] = useState<{
    emailSent: boolean;
    mailReason?: string;
    waLink: string;
    waMessage: string;
    paymentPageUrl: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    adminFetch('/api/admin/orders/')
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.ok) return;
        const list: OrderRecord[] = data.orders || [];
        setOrders(list);
        const initialId = selectedOrderId || list[0]?.id || '';
        if (!selectedOrderId && initialId) setSelectedOrderId(initialId);
        const target = list.find((o) => o.id === initialId);
        if (target?.paymentDetails?.rawDetail) {
          setRawDetail(target.paymentDetails.rawDetail);
          setCustomNote(target.paymentDetails.customNote || '');
        }
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminFetch]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const selectedMethod = useMemo(
    () => (selectedOrder ? paymentMethodParts(selectedOrder.paymentMethod) : null),
    [selectedOrder]
  );

  const due = useMemo(
    () =>
      selectedOrder
        ? dueTodayAmount(selectedOrder.total, selectedOrder.paymentMethod)
        : null,
    [selectedOrder]
  );

  const parsedPreview = useMemo(() => parsePaymentDetail(rawDetail), [rawDetail]);
  const termsPreview = useMemo(
    () =>
      selectedOrder
        ? paymentTermsLines(selectedOrder.id, selectedOrder.paymentMethod)
        : [],
    [selectedOrder]
  );

  const liveWaPreview = useMemo(() => {
    if (!selectedOrder) return '';
    const baseUrl = getBaseUrl();
    return waPaymentDetailsMessage({
      orderId: selectedOrder.id,
      customerName: selectedOrder.customer.name,
      amount: selectedOrder.total,
      paymentMethod: selectedOrder.paymentMethod,
      rawDetail: rawDetail.trim() || '[Paste payment details on the left]',
      customNote: customNote.trim() || undefined,
      paymentPageUrl: `${baseUrl}/order/payment-details/?order=${encodeURIComponent(selectedOrder.id)}`,
      confirmPageUrl: `${baseUrl}/order/confirm-payment/?order=${encodeURIComponent(selectedOrder.id)}`,
    });
  }, [selectedOrder, rawDetail, customNote]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSentResult(null);

    if (!selectedOrder) {
      setErrorMsg('Please select an order first.');
      return;
    }
    if (parsedPreview.length === 0) {
      setErrorMsg(
        'Paste the real payment instructions (bank, Zelle, Cash App, crypto wallet, or link).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminFetch('/api/admin/send-payment-email/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          rawDetail,
          customNote: customNote.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Could not send payment details.');
        setSubmitting(false);
        return;
      }

      if (data.order) {
        setOrders((prev) =>
          prev.map((o) => (o.id === data.order.id ? data.order : o))
        );
      }

      setSentResult({
        emailSent: Boolean(data.emailSent),
        mailReason: data.mailReason,
        waLink: data.waLink,
        waMessage: data.waMessage,
        paymentPageUrl: data.paymentPageUrl,
      });
      setSubmitting(false);
    } catch {
      setErrorMsg('Network error sending payment details.');
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/" className="text-xs font-medium text-[#1B4332] hover:underline">
            ← Reply Portal
          </Link>
          <h1 className="mt-2 font-display text-2xl font-semibold text-[#161B18]">
            Send Payment Details
          </h1>
          <p className="mt-1 text-xs text-[#525C55]">
            Paste payment details once — auto-split into tap-to-copy fields for the customer email, payment page, and WhatsApp.
          </p>
        </div>
        {selectedOrder && (
          <Link
            href={`/admin/orders/${selectedOrder.id}/`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D5D2C8] bg-white px-3 py-2 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
          >
            <span>View Full Order</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        )}
      </div>

      {/* Order Selector */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setShowOrderPicker(!showOrderPicker)}
          className="flex w-full items-center justify-between rounded-xl border border-[#E5E3DB] bg-white px-5 py-4 text-left hover:border-[#1B4332] cursor-pointer"
        >
          {selectedOrder ? (
            <div className="flex flex-wrap items-center gap-4">
              <div className="font-mono text-lg font-semibold text-[#161B18]">{selectedOrder.id}</div>
              <div className="text-xs text-[#525C55]">
                {selectedOrder.customer.name} · {selectedMethod?.shortLabel} · {money(selectedOrder.total)}
              </div>
              <StatusBadge status={selectedOrder.status} />
            </div>
          ) : (
            <span className="text-sm text-[#525C55]">Select an order…</span>
          )}
          <ChevronDown className={`h-4 w-4 text-[#525C55] transition-transform ${showOrderPicker ? 'rotate-180' : ''}`} />
        </button>

        {showOrderPicker && (
          <div className="absolute left-0 top-full z-10 mt-1 max-h-72 w-full overflow-y-auto rounded-xl border border-[#E5E3DB] bg-white shadow-lg">
            {orders.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  setSelectedOrderId(o.id);
                  setRawDetail(o.paymentDetails?.rawDetail || '');
                  setCustomNote(o.paymentDetails?.customNote || '');
                  setSentResult(null);
                  setErrorMsg(null);
                  setShowOrderPicker(false);
                }}
                className={`flex w-full items-center justify-between gap-4 border-b border-[#ECEAE3] px-5 py-3.5 text-left text-xs hover:bg-[#FAFAF7] cursor-pointer last:border-0 ${o.id === selectedOrderId ? 'bg-[#F2F6F3]' : ''}`}
              >
                <div>
                  <span className="font-mono font-semibold text-[#161B18]">{o.id}</span>
                  <span className="ml-2 text-[#525C55]">{o.customer.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold text-[#161B18]">{money(o.total)}</span>
                  <span className="text-[#525C55]">{paymentMethodParts(o.paymentMethod).shortLabel}</span>
                  <StatusBadge status={o.status} />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedOrder && selectedMethod && due && (
        <div className="grid gap-6 xl:grid-cols-12">
          {/* LEFT COLUMN: Order Details + Composer */}
          <div className="space-y-5 xl:col-span-5">
            {/* Full Order Summary Card */}
            <div className="rounded-xl border border-[#E5E3DB] bg-white">
              <div className="border-b border-[#ECEAE3] px-5 py-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#161B18]">
                  <Package className="h-4 w-4 text-[#1B4332]" />
                  Order Details
                </h2>
              </div>

              {/* Customer Info */}
              <div className="border-b border-[#ECEAE3] px-5 py-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F6F3]">
                    <User className="h-4 w-4 text-[#1B4332]" />
                  </div>
                  <div className="min-w-0 text-xs">
                    <div className="font-semibold text-[#161B18]">{selectedOrder.customer.name}</div>
                    <div className="mt-0.5 text-[#525C55]">{selectedOrder.customer.email}</div>
                    <div className="text-[#525C55]">{selectedOrder.customer.phone}</div>
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="border-b border-[#ECEAE3] px-5 py-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F6F3]">
                    <MapPin className="h-4 w-4 text-[#1B4332]" />
                  </div>
                  <div className="text-xs">
                    <div className="font-medium text-[#161B18]">
                      {selectedOrder.customer.address}
                    </div>
                    <div className="text-[#525C55]">
                      {selectedOrder.customer.city}, {selectedOrder.customer.state} {selectedOrder.customer.zip}
                    </div>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="border-b border-[#ECEAE3] px-5 py-4">
                <div className="space-y-2.5 text-xs">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between gap-3">
                      <div>
                        <div className="font-medium text-[#161B18]">{item.name}</div>
                        <div className="text-[#525C55]">Qty {item.quantity} × {money(item.unitPrice)}</div>
                      </div>
                      <div className="font-mono font-semibold text-[#161B18] tabular-nums">
                        {money(item.lineTotal)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div className="px-5 py-4">
                <div className="space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between text-[#525C55]">
                    <span>Subtotal</span>
                    <span className="font-mono text-[#161B18]">{money(selectedOrder.subtotal)}</span>
                  </div>
                  {selectedOrder.discount > 0 && (
                    <div className="flex justify-between text-[#1B4332]">
                      <span>Crypto Discount (10%)</span>
                      <span className="font-mono">-{money(selectedOrder.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#525C55]">
                    <span>Shipping ({selectedOrder.shippingCarrier})</span>
                    <span className="font-mono text-[#161B18]">{money(selectedOrder.shipping)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#ECEAE3] pt-2 text-sm font-semibold text-[#161B18]">
                    <span>Total</span>
                    <span className="font-mono">{money(selectedOrder.total)}</span>
                  </div>
                  {due.isInstallment && (
                    <div className="flex justify-between text-xs font-semibold text-[#1B4332]">
                      <span>{due.label}</span>
                      <span className="font-mono">{money(due.amount)}</span>
                    </div>
                  )}
                </div>
                <div className="mt-3 rounded-lg bg-[#F2F6F3] px-3 py-2 text-xs font-medium text-[#1B4332]">
                  Payment: {selectedMethod.label} · Channel: {selectedOrder.channel}
                </div>
                {selectedOrder.customer.notes && (
                  <div className="mt-3 rounded-lg bg-[#FAFAF7] p-3 text-xs text-[#3F4742]">
                    <span className="font-semibold text-[#161B18]">Note:</span> {selectedOrder.customer.notes}
                  </div>
                )}
              </div>
            </div>

            {/* Payment Details Composer */}
            <form onSubmit={handleSend} className="rounded-xl border border-[#E5E3DB] bg-white">
              <div className="border-b border-[#ECEAE3] px-5 py-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#161B18]">
                  <Send className="h-4 w-4 text-[#1B4332]" />
                  Payment Instructions
                </h2>
              </div>

              <div className="space-y-4 px-5 py-5">
                {/* Quick Templates */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-medium text-[#525C55]">
                      Paste Payment Details *
                    </label>
                    <span className="text-[11px] text-[#7A837D]">
                      {parsedPreview.length} field{parsedPreview.length === 1 ? '' : 's'} detected
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {FORMAT_SCAFFOLDS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setRawDetail(item.template)}
                        className="rounded border border-[#E5E3DB] bg-[#FAFAF7] px-2.5 py-1 text-[11px] font-medium text-[#525C55] hover:border-[#1B4332] hover:text-[#161B18] cursor-pointer"
                      >
                        + {item.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    required
                    rows={5}
                    value={rawDetail}
                    onChange={(e) => setRawDetail(e.target.value)}
                    placeholder={`Bank Name: ...\nRouting Number: ...\nAccount Number: ...\nBeneficiary: ...`}
                    className="mt-2 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 font-mono text-xs text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#525C55]">
                    Optional Note to Customer
                  </label>
                  <textarea
                    rows={2}
                    value={customNote}
                    onChange={(e) => setCustomNote(e.target.value)}
                    placeholder="e.g., Your cart is reserved for Thursday carrier loading once cleared."
                    className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || !selectedOrder}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-medium text-white disabled:opacity-60 cursor-pointer"
                  style={{ backgroundColor: SITE.reply.brand.primary }}
                >
                  <Send className="h-4 w-4" />
                  <span>
                    {submitting ? 'Publishing & Sending…' : 'Publish Payment Page & Send Email'}
                  </span>
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT COLUMN: Live Preview + Sent Result */}
          <div className="space-y-5 xl:col-span-7">
            {sentResult && (
              <>
                <div className="flex items-start gap-2.5 rounded-xl border border-[#C6DDD0] bg-[#F2F6F3] p-4 text-xs text-[#161B18]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                  <div>
                    <div className="font-semibold text-[#1B4332]">
                      Payment page published for #{selectedOrder.id}
                    </div>
                    <p className="mt-1 text-[#3F4742]">
                      {sentResult.emailSent
                        ? `Payment email sent to ${selectedOrder.customer.email}.`
                        : `Customer page is live (SMTP: ${sentResult.mailReason || 'configure env vars'}). Send via WhatsApp below.`}
                    </p>
                  </div>
                </div>

                <WhatsAppSendPanel
                  customerPhone={selectedOrder.customer.phone}
                  waLink={sentResult.waLink}
                  waMessage={sentResult.waMessage}
                  paymentPageUrl={sentResult.paymentPageUrl}
                  localPaymentPath={`/order/payment-details/?order=${encodeURIComponent(selectedOrder.id)}`}
                />
              </>
            )}

            {/* Preview Panel */}
            <div className="overflow-hidden rounded-xl border border-[#E5E3DB] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE3] bg-[#FAFAF7] px-4 py-3">
                <div className="text-xs font-semibold text-[#161B18]">Live Preview — What the Client Sees</div>
                <div className="flex items-center gap-1">
                  {(['email', 'copy', 'whatsapp'] as const).map((tab) => {
                    const icons = { email: Mail, copy: Copy, whatsapp: MessageCircle };
                    const labels = { email: 'Email', copy: 'Payment Page', whatsapp: 'WhatsApp' };
                    const Icon = icons[tab];
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setPreviewTab(tab)}
                        style={previewTab === tab ? { backgroundColor: SITE.reply.brand.primary } : undefined}
                        className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                          previewTab === tab
                            ? 'text-white'
                            : 'text-[#525C55] hover:bg-white hover:text-[#161B18]'
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{labels[tab]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* EMAIL PREVIEW */}
              {previewTab === 'email' && (
                <div className="bg-[#f4f4f0] p-4">
                  <div className="mx-auto max-w-[520px] overflow-hidden rounded-lg border border-[#E5E3DB] bg-white shadow-sm">
                    {/* Header band */}
                    <div
                      className="px-6 py-5 text-white"
                      style={{ backgroundColor: SITE.reply.brand.headerDark }}
                    >
                      <div className="text-lg font-bold">{SITE.name}</div>
                      <div className="mt-1 text-[11px] text-[#D6DED9]">{SITE.reply.headerTagline}</div>
                    </div>

                    {/* Body */}
                    <div className="space-y-4 p-6 text-[13px] text-[#161B18]">
                      <div className="text-[11px] text-[#7A837D]">
                        To: {selectedOrder.customer.email} · Subject: Payment Details for Order #{selectedOrder.id}
                      </div>

                      <h3 className="text-lg font-semibold">
                        Payment Details for Order #{selectedOrder.id}
                      </h3>

                      <p>Hi {selectedOrder.customer.name},</p>
                      <p className="text-[#3F4742]">{selectedMethod.opening}</p>

                      {customNote.trim() && (
                        <div className="rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-3.5 text-[13px] whitespace-pre-line">
                          {customNote.trim()}
                        </div>
                      )}

                      {/* Payment Info Box */}
                      <div className="rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-4">
                        <div className="text-[11px] text-[#525C55]">
                          Method: <strong className="text-[#161B18]">{selectedMethod.label}</strong> ·{' '}
                          {due.label}: <strong className="text-[#161B18]">{money(due.amount)}</strong>
                        </div>
                        <div className="mt-3 divide-y divide-[#ECEAE3]">
                          <div className="flex justify-between gap-2 py-2">
                            <span className="text-[#525C55]">Order Reference</span>
                            <span className="font-mono font-semibold">{selectedOrder.id}</span>
                          </div>
                          <div className="flex justify-between gap-2 py-2">
                            <span className="text-[#525C55]">{due.label}</span>
                            <span className="font-mono font-semibold">{money(due.amount)}</span>
                          </div>
                          {parsedPreview.map((f, idx) => (
                            <div key={idx} className="flex justify-between gap-2 py-2">
                              <span className="text-[#525C55]">{f.label}</span>
                              <span className="break-all text-right font-mono font-semibold">{f.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Order summary in email */}
                      <div className="rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-4">
                        <div className="text-[11px] font-semibold text-[#525C55] uppercase tracking-wide">
                          Your Order Summary
                        </div>
                        <div className="mt-2 divide-y divide-[#ECEAE3] text-xs">
                          {selectedOrder.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between py-1.5">
                              <span className="text-[#3F4742]">{item.name} × {item.quantity}</span>
                              <span className="font-mono font-medium text-[#161B18]">{money(item.lineTotal)}</span>
                            </div>
                          ))}
                          {selectedOrder.discount > 0 && (
                            <div className="flex justify-between py-1.5 text-[#1B4332]">
                              <span>Crypto Discount (10%)</span>
                              <span className="font-mono">-{money(selectedOrder.discount)}</span>
                            </div>
                          )}
                          <div className="flex justify-between py-1.5 text-[#525C55]">
                            <span>Shipping</span>
                            <span className="font-mono text-[#161B18]">{money(selectedOrder.shipping)}</span>
                          </div>
                          <div className="flex justify-between pt-2 font-semibold text-[#161B18]">
                            <span>Total</span>
                            <span className="font-mono">{money(selectedOrder.total)}</span>
                          </div>
                        </div>
                        <div className="mt-2 text-[11px] text-[#525C55]">
                          Delivery: {selectedOrder.customer.address}, {selectedOrder.customer.city}, {selectedOrder.customer.state} {selectedOrder.customer.zip}
                        </div>
                      </div>

                      {/* CTA Button */}
                      <div>
                        <span
                          className="inline-block rounded-md px-5 py-2.5 text-xs font-semibold text-white"
                          style={{ backgroundColor: SITE.reply.brand.primary }}
                        >
                          Open Tap-to-Copy Payment Page
                        </span>
                      </div>

                      <p className="text-[#3F4742]">{selectedMethod.closing}</p>

                      {/* Screenshot instruction */}
                      <div className="flex items-start gap-2.5 rounded-lg border border-[#C6DDD0] bg-[#F2F6F3] p-3.5 text-xs text-[#161B18]">
                        <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                        <div>
                          <div className="font-semibold">After Payment</div>
                          <p className="mt-0.5 text-[#3F4742]">
                            Please take a screenshot of your payment confirmation and upload it using the button below so we can verify and process your order promptly.
                          </p>
                        </div>
                      </div>

                      <div>
                        <span
                          className="inline-block rounded-md border-2 px-5 py-2.5 text-xs font-semibold"
                          style={{ borderColor: SITE.reply.brand.primary, color: SITE.reply.brand.primary }}
                        >
                          Upload Payment Confirmation Screenshot →
                        </span>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-[#E5E3DB] bg-[#FAFAF7] px-6 py-4 text-[11px] text-[#525C55]">
                      <div className="font-semibold text-[#161B18]">{SITE.name} · {SITE.contact.location}</div>
                      <div className="mt-1">
                        Phone: {SITE.contact.phoneDisplay} · Email: {SITE.contact.email}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* COPY PAGE PREVIEW */}
              {previewTab === 'copy' && (
                <div className="p-6">
                  <p className="text-xs text-[#525C55]">
                    Fields the customer sees on <code className="font-mono">/order/payment-details/</code>
                  </p>

                  <div className="mt-4 space-y-2.5">
                    <CopyField label="Order Reference" value={selectedOrder.id} />
                    <CopyField label={due.label} value={money(due.amount)} />

                    {parsedPreview.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-[#D5D2C8] p-5 text-center text-xs text-[#525C55]">
                        Paste payment details on the left to preview.
                      </div>
                    ) : (
                      parsedPreview.map((f, idx) => (
                        <CopyField key={`${f.label}-${idx}`} label={f.label} value={f.value} />
                      ))
                    )}
                  </div>

                  {termsPreview.length > 0 && (
                    <div className="mt-5 border-t border-[#ECEAE3] pt-4">
                      <div className="text-xs font-semibold text-[#161B18]">Terms</div>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-[#525C55]">
                        {termsPreview.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* WHATSAPP PREVIEW */}
              {previewTab === 'whatsapp' && (
                <div className="p-6">
                  <p className="text-xs text-[#525C55]">Pre-filled WhatsApp message:</p>
                  <pre className="mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#DCE5DF] bg-[#F2F6F3] p-4 font-mono text-xs leading-relaxed text-[#161B18]">
                    {liveWaPreview || 'Select an order to preview.'}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminSendPaymentPage() {
  return (
    <Suspense
      fallback={<div className="py-12 text-center text-sm text-[#525C55]">Loading composer…</div>}
    >
      <SendPaymentComposerInner />
    </Suspense>
  );
}
