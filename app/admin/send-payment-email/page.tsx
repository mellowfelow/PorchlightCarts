'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Copy, Mail, MessageCircle, Send } from 'lucide-react';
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
import WhatsAppSendPanel from '@/components/admin/WhatsAppSendPanel';

const FORMAT_SCAFFOLDS: Array<{ id: string; label: string; template: string }> = [
  {
    id: 'bank',
    label: 'Bank / Wire',
    template: 'Bank Name: \nAccount Holder: \nRouting Number: \nAccount Number: ',
  },
  {
    id: 'zelle',
    label: 'Zelle',
    template: 'Zelle Recipient Name: \nZelle Email or Phone: ',
  },
  {
    id: 'cashapp',
    label: 'Cash App / Chime',
    template: 'Handle / Tag: \nAccount Name: ',
  },
  {
    id: 'crypto',
    label: 'Crypto Wallet',
    template: 'Network / Asset: \nWallet Address: ',
  },
  {
    id: 'link',
    label: 'Pay-in-4 Link',
    template: 'Payment Link: https://',
  },
];

function SendPaymentComposerInner() {
  const sp = useSearchParams();
  const { adminFetch } = useAdminPasscode();

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState(sp.get('order') || '');
  const [rawDetail, setRawDetail] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [previewTab, setPreviewTab] = useState<'copy' | 'email' | 'whatsapp'>('copy');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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

      // Sync updated order into local list so switching orders keeps the latest state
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
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#161B18]">
          Send Payment Details
        </h1>
        <p className="mt-1 text-xs text-[#525C55]">
          Paste real payment details once—they auto-split into tap-to-copy fields for the customer&apos;s
          light-mode email, public payment page, and WhatsApp reply.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Composer Form */}
        <form
          onSubmit={handleSend}
          className="space-y-4 rounded-xl border border-[#E5E3DB] bg-white p-6 lg:col-span-6"
        >
          <div>
            <label className="block text-xs font-medium text-[#525C55]">Select Order *</label>
            <select
              value={selectedOrderId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedOrderId(nextId);
                const target = orders.find((o) => o.id === nextId);
                setRawDetail(target?.paymentDetails?.rawDetail || '');
                setCustomNote(target?.paymentDetails?.customNote || '');
                setSentResult(null);
                setErrorMsg(null);
              }}
              className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18]"
            >
              {orders.length === 0 && <option value="">No orders found</option>}
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id} — {o.customer.name} ({money(o.total)} ·{' '}
                  {paymentMethodParts(o.paymentMethod).shortLabel})
                </option>
              ))}
            </select>
          </div>

          {selectedOrder && selectedMethod && due && (
            <div className="rounded-lg border border-[#ECEAE3] bg-[#FAFAF7] p-3.5 text-xs text-[#525C55]">
              <div className="font-semibold text-[#161B18]">
                {selectedOrder.customer.name} · {selectedOrder.customer.email}
              </div>
              <div className="mt-1">
                Phone: {selectedOrder.customer.phone} · Method:{' '}
                <strong className="text-[#161B18]">{selectedMethod.label}</strong>
              </div>
              <div className="mt-1 tabular-nums">
                {due.isInstallment ? (
                  <span>
                    <strong className="text-[#1B4332]">
                      {due.label}: {money(due.amount)}
                    </strong>{' '}
                    (Order Total: {money(selectedOrder.total)})
                  </span>
                ) : (
                  <span>
                    Amount Due: <strong className="text-[#161B18]">{money(selectedOrder.total)}</strong>
                  </span>
                )}
              </div>
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-medium text-[#525C55]">
                Paste Payment Details (auto-parsed line by line) *
              </label>
              <span className="text-[11px] text-[#7A837D]">
                {parsedPreview.length} field{parsedPreview.length === 1 ? '' : 's'} detected
              </span>
            </div>

            {/* Quick empty label templates (no placeholder account numbers) */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {FORMAT_SCAFFOLDS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRawDetail(item.template)}
                  className="rounded border border-[#E5E3DB] bg-[#FAFAF7] px-2.5 py-1 text-[11px] font-medium text-[#525C55] hover:border-[#1B4332] hover:text-[#161B18] cursor-pointer"
                >
                  + {item.label} labels
                </button>
              ))}
            </div>

            <textarea
              required
              rows={6}
              value={rawDetail}
              onChange={(e) => setRawDetail(e.target.value)}
              placeholder={`Paste any real payment format (Label: Value, Label - Value, or raw value):\nBank Name: ...\nRouting Number: ...\nAccount Number: ...\nBeneficiary: ...\n\n— or paste a Zelle email/phone, $Cashtag, wallet address, or https:// payment link.`}
              className="mt-2 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 font-mono text-xs text-[#161B18] focus:border-[#1B4332] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#525C55]">
              Optional Personal Note to Customer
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
        </form>

        {/* Live 3-Mode Preview & WhatsApp Handoff */}
        <div className="space-y-5 lg:col-span-6">
          {sentResult && selectedOrder && (
            <>
              <div className="flex items-start gap-2.5 rounded-xl border border-[#C6DDD0] bg-[#F2F6F3] p-4 text-xs text-[#161B18]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                <div>
                  <div className="font-semibold text-[#1B4332]">
                    Payment page published for #{selectedOrder.id}
                  </div>
                  <p className="mt-1 text-[#3F4742]">
                    {sentResult.emailSent
                      ? `Light-mode payment email sent to ${selectedOrder.customer.email}.`
                      : `Customer tap-to-copy page is live (SMTP email pending: ${sentResult.mailReason || 'configure SMTP env vars'}). Send the WhatsApp message below immediately.`}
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

          <div className="overflow-hidden rounded-xl border border-[#E5E3DB] bg-white">
            {/* Preview mode switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECEAE3] bg-[#FAFAF7] px-4 py-3">
              <div className="text-xs font-semibold text-[#161B18]">Live Preview</div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewTab('copy')}
                  style={
                    previewTab === 'copy'
                      ? { backgroundColor: SITE.reply.brand.primary }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                    previewTab === 'copy'
                      ? 'text-white'
                      : 'text-[#525C55] hover:bg-white hover:text-[#161B18]'
                  }`}
                >
                  <Copy className="h-3 w-3" />
                  <span>Copy Page</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('email')}
                  style={
                    previewTab === 'email'
                      ? { backgroundColor: SITE.reply.brand.primary }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                    previewTab === 'email'
                      ? 'text-white'
                      : 'text-[#525C55] hover:bg-white hover:text-[#161B18]'
                  }`}
                >
                  <Mail className="h-3 w-3" />
                  <span>Light Email</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('whatsapp')}
                  style={
                    previewTab === 'whatsapp'
                      ? { backgroundColor: SITE.reply.brand.primary }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                    previewTab === 'whatsapp'
                      ? 'text-white'
                      : 'text-[#525C55] hover:bg-white hover:text-[#161B18]'
                  }`}
                >
                  <MessageCircle className="h-3 w-3" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>

            {previewTab === 'copy' && (
              <div className="p-6">
                <p className="text-xs text-[#525C55]">
                  Exact fields the customer will tap to copy on{' '}
                  <code className="font-mono">/order/payment-details/</code>
                </p>

                <div className="mt-4 space-y-2.5">
                  {selectedOrder && due && (
                    <>
                      <CopyField label="Order Reference" value={selectedOrder.id} />
                      <CopyField label={due.label} value={money(due.amount)} />
                    </>
                  )}

                  {parsedPreview.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#D5D2C8] p-5 text-center text-xs text-[#525C55]">
                      Paste payment instructions on the left to preview auto-split CopyFields.
                    </div>
                  ) : (
                    parsedPreview.map((f, idx) => (
                      <CopyField key={`${f.label}-${idx}`} label={f.label} value={f.value} />
                    ))
                  )}
                </div>

                {termsPreview.length > 0 && (
                  <div className="mt-5 border-t border-[#ECEAE3] pt-4">
                    <div className="text-xs font-semibold text-[#161B18]">
                      Synced Terms (Email · WhatsApp · Payment Page)
                    </div>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] leading-relaxed text-[#525C55]">
                      {termsPreview.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {previewTab === 'email' && (
              <div>
                <div
                  className="px-6 py-4 text-white"
                  style={{ backgroundColor: SITE.reply.brand.headerDark }}
                >
                  <div className="text-base font-bold">{SITE.name}</div>
                  <div className="text-[11px] text-[#D6DED9]">{SITE.reply.headerTagline}</div>
                </div>
                <div className="space-y-4 bg-white p-6 text-xs text-[#161B18]">
                  <div className="text-[11px] text-[#525C55]">
                    To: {selectedOrder?.customer.email || 'customer@example.com'} · Subject: Payment
                    Details for Order #{selectedOrder?.id || 'PLC-...'} — {SITE.name}
                  </div>
                  <h3 className="text-base font-semibold">
                    Payment Details for Order #{selectedOrder?.id || 'PLC-...'}
                  </h3>
                  <p>Hi {selectedOrder?.customer.name || 'Customer'},</p>
                  <p className="text-[#3F4742]">{selectedMethod?.opening}</p>
                  {customNote.trim() && (
                    <div className="rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-3 whitespace-pre-line">
                      {customNote.trim()}
                    </div>
                  )}
                  <div className="rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-4 space-y-2">
                    <div className="text-[11px] text-[#525C55]">
                      Method: <strong className="text-[#161B18]">{selectedMethod?.label}</strong> ·{' '}
                      {due?.label || 'Amount Due'}:{' '}
                      <strong className="text-[#161B18]">
                        {due ? money(due.amount) : '$0'}
                      </strong>
                    </div>
                    <div className="divide-y divide-[#ECEAE3]">
                      {selectedOrder && (
                        <div className="flex justify-between gap-2 py-1.5">
                          <span className="text-[#525C55]">Order Reference</span>
                          <span className="font-mono font-semibold">{selectedOrder.id}</span>
                        </div>
                      )}
                      {parsedPreview.map((f, idx) => (
                        <div key={idx} className="flex justify-between gap-2 py-1.5">
                          <span className="text-[#525C55]">{f.label}</span>
                          <span className="break-all text-right font-mono font-semibold">
                            {f.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span
                      className="inline-block rounded-md px-4 py-2 text-xs font-semibold text-white"
                      style={{ backgroundColor: SITE.reply.brand.primary }}
                    >
                      Open Tap-to-Copy Payment Page
                    </span>
                  </div>
                  <p className="text-[#3F4742]">{selectedMethod?.closing}</p>
                </div>
              </div>
            )}

            {previewTab === 'whatsapp' && (
              <div className="p-6">
                <p className="text-xs text-[#525C55]">
                  Pre-filled admin message (opens with bold{' '}
                  <code className="font-mono">*{SITE.name}*</code> per WebForge greeting rule):
                </p>
                <pre className="mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#DCE5DF] bg-[#F2F6F3] p-4 font-mono text-xs leading-relaxed text-[#161B18]">
                  {liveWaPreview || 'Select an order to preview the WhatsApp message.'}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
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
