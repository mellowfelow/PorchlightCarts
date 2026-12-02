'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Download,
  ExternalLink,
  FileText,
  Send,
  Trash2,
} from 'lucide-react';
import type { OrderRecord, OrderStatus } from '@/lib/orderStore';
import { dueTodayAmount, money, paymentMethodParts } from '@/lib/order';
import { getBaseUrl, SITE } from '@/lib/site';
import { waPaymentDetailsLink, waPaymentDetailsMessage } from '@/lib/whatsapp';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import StatusBadge from '@/components/admin/StatusBadge';
import CopyField from '@/components/CopyField';
import WhatsAppSendPanel from '@/components/admin/WhatsAppSendPanel';

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { adminFetch } = useAdminPasscode();
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch(`/api/admin/orders/${encodeURIComponent(id)}/`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data?.ok) setOrder(data.order);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, adminFetch]);

  async function handleStatusChange(nextStatus: OrderStatus) {
    setUpdating(true);
    setStatusError(null);
    try {
      const res = await adminFetch(`/api/admin/orders/${encodeURIComponent(id)}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (res.ok && data?.ok) {
        setOrder(data.order);
      } else {
        setStatusError(data?.error || 'Could not update status.');
      }
    } catch {
      setStatusError('Network error updating status.');
    } finally {
      setUpdating(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await adminFetch(`/api/admin/orders/${encodeURIComponent(id)}/`, {
        method: 'DELETE',
      });
      if (res.ok) {
        router.push('/admin/orders/');
      }
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-sm text-[#525C55]">Loading order…</div>;
  }

  if (!order) {
    return (
      <div className="rounded-xl border border-[#E5E3DB] bg-white p-8 text-center">
        <p className="text-sm font-semibold text-[#161B18]">Order not found.</p>
        <Link href="/admin/orders/" className="mt-3 inline-block text-xs text-[#1B4332] hover:underline">
          ← Back to Orders
        </Link>
      </div>
    );
  }

  const method = paymentMethodParts(order.paymentMethod);
  const due = dueTodayAmount(order.total, order.paymentMethod);
  const baseUrl = getBaseUrl();
  const paymentPageUrl = `${baseUrl}/order/payment-details/?order=${encodeURIComponent(order.id)}`;
  const confirmPageUrl = `${baseUrl}/order/confirm-payment/?order=${encodeURIComponent(order.id)}`;
  const localPaymentPath = `/order/payment-details/?order=${encodeURIComponent(order.id)}`;

  const waParams = order.paymentDetails
    ? {
        orderId: order.id,
        customerName: order.customer.name,
        amount: order.total,
        paymentMethod: order.paymentMethod,
        rawDetail: order.paymentDetails.rawDetail,
        customNote: order.paymentDetails.customNote,
        paymentPageUrl,
        confirmPageUrl,
      }
    : null;

  const receiptDataUrl = order.paymentConfirmation?.receiptDataUrl;
  const isImageReceipt =
    typeof receiptDataUrl === 'string' &&
    /^data:image\/(png|jpeg|webp);base64,/.test(receiptDataUrl);
  const isPdfReceipt =
    typeof receiptDataUrl === 'string' &&
    /^data:application\/pdf;base64,/.test(receiptDataUrl);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/orders/" className="text-xs font-medium text-[#1B4332] hover:underline">
            ← All Orders
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="font-mono text-2xl font-semibold text-[#161B18]">{order.id}</h1>
            <StatusBadge status={order.status} />
          </div>
          <div className="mt-1 text-xs text-[#525C55]">
            Placed {new Date(order.createdAt).toLocaleString()} via {order.channel} checkout
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={localPaymentPath}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D5D2C8] bg-white px-3.5 py-2 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
          >
            <span>Customer Payment Page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/admin/send-payment-email/?order=${encodeURIComponent(order.id)}`}
            className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium text-white"
            style={{ backgroundColor: SITE.reply.brand.primary }}
          >
            <Send className="h-3.5 w-3.5" />
            <span>{order.paymentDetails ? 'Edit / Re-Send Payment Details' : 'Send Payment Details'}</span>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-[#E5E3DB] bg-white p-6">
            <h2 className="text-sm font-semibold text-[#161B18]">Items &amp; Pricing</h2>
            <div className="mt-4 divide-y divide-[#ECEAE3] text-sm">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between gap-4 py-3">
                  <div>
                    <div className="font-medium text-[#161B18]">{item.name}</div>
                    <div className="text-xs text-[#525C55]">
                      SKU {item.sku} {item.selectedColor ? `· ${item.selectedColor}` : ''} · Qty{' '}
                      {item.quantity}
                    </div>
                  </div>
                  <div className="font-mono font-semibold text-[#161B18] tabular-nums">
                    {money(item.lineTotal)}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-[#ECEAE3] pt-4 text-xs tabular-nums">
              <div className="flex justify-between text-[#525C55]">
                <span>Subtotal</span>
                <span className="font-mono text-[#161B18]">{money(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-[#1B4332]">
                  <span>Crypto Discount (10%)</span>
                  <span className="font-mono">-{money(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#525C55]">
                <span>
                  {order.shippingCarrier} (ZIP {order.customer.zip})
                </span>
                <span className="font-mono text-[#161B18]">{money(order.shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-[#ECEAE3] pt-2 text-sm font-semibold text-[#161B18]">
                <span>Order Total</span>
                <span className="font-mono">{money(order.total)}</span>
              </div>
              {due.isInstallment && (
                <div className="flex justify-between text-xs font-semibold text-[#1B4332]">
                  <span>{due.label}</span>
                  <span className="font-mono">{money(due.amount)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Payment Confirmation & Uploaded Receipt Preview */}
          {order.paymentConfirmation && (
            <div className="rounded-xl border border-[#C6DDD0] bg-[#F2F6F3] p-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-semibold text-[#1B4332]">
                  Customer Payment Confirmation Logged
                </div>
                <div className="text-[11px] text-[#525C55]">
                  {new Date(order.paymentConfirmation.confirmedAt).toLocaleString()}
                </div>
              </div>
              <div className="mt-2 space-y-1 text-[#161B18]">
                {order.paymentConfirmation.amountReported !== undefined && (
                  <div>
                    Reported Amount:{' '}
                    <strong className="font-mono">
                      {money(order.paymentConfirmation.amountReported)}
                    </strong>
                  </div>
                )}
                {order.paymentConfirmation.referenceNote && (
                  <div>
                    Reference: <strong>{order.paymentConfirmation.referenceNote}</strong>
                  </div>
                )}
                {order.paymentConfirmation.receiptFilename && (
                  <div>File: {order.paymentConfirmation.receiptFilename}</div>
                )}
              </div>

              {isImageReceipt && receiptDataUrl && (
                <div className="mt-4 space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={receiptDataUrl}
                    alt={`Payment receipt for order ${order.id}`}
                    className="max-h-96 w-auto rounded-lg border border-[#C6DDD0] bg-white object-contain"
                  />
                  <a
                    href={receiptDataUrl}
                    download={order.paymentConfirmation.receiptFilename || `receipt-${order.id}.png`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#C6DDD0] bg-white px-3 py-1.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Receipt Image</span>
                  </a>
                </div>
              )}

              {isPdfReceipt && receiptDataUrl && (
                <div className="mt-4">
                  <a
                    href={receiptDataUrl}
                    download={order.paymentConfirmation.receiptFilename || `receipt-${order.id}.pdf`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#C6DDD0] bg-white px-3.5 py-2 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#1B4332]" />
                    <span>Download Uploaded PDF Receipt</span>
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Published Payment Details & Quick WhatsApp Handoff */}
          {order.paymentDetails && waParams && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#E5E3DB] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#161B18]">
                    Published Payment Instructions
                  </h2>
                  <span className="text-[11px] text-[#525C55]">
                    Sent {new Date(order.paymentDetails.sentAt).toLocaleString()} ·{' '}
                    {order.paymentDetails.emailSent ? 'Email delivered' : 'WhatsApp / Copy page live'}
                  </span>
                </div>

                {order.paymentDetails.customNote && (
                  <div className="mt-3 rounded-lg bg-[#FAFAF7] p-3 text-xs text-[#3F4742] whitespace-pre-line">
                    {order.paymentDetails.customNote}
                  </div>
                )}

                <div className="mt-4 space-y-2">
                  {order.paymentDetails.parsedFields.map((field, idx) => (
                    <CopyField
                      key={`${field.label}-${idx}`}
                      label={field.label}
                      value={field.value}
                    />
                  ))}
                </div>
              </div>

              <WhatsAppSendPanel
                customerPhone={order.customer.phone}
                waLink={waPaymentDetailsLink(order.customer.phone, waParams)}
                waMessage={waPaymentDetailsMessage(waParams)}
                paymentPageUrl={paymentPageUrl}
                localPaymentPath={localPaymentPath}
              />
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#E5E3DB] bg-white p-6 text-xs space-y-3">
            <h2 className="text-sm font-semibold text-[#161B18]">Customer &amp; Delivery</h2>
            <div>
              <div className="text-[#525C55]">Name</div>
              <div className="font-medium text-[#161B18]">{order.customer.name}</div>
            </div>
            <div>
              <div className="text-[#525C55]">Email</div>
              <div className="font-medium text-[#161B18]">{order.customer.email}</div>
            </div>
            <div>
              <div className="text-[#525C55]">Phone / WhatsApp</div>
              <div className="font-medium text-[#161B18]">{order.customer.phone}</div>
            </div>
            <div>
              <div className="text-[#525C55]">Delivery Address</div>
              <div className="font-medium text-[#161B18]">
                {order.customer.address}, {order.customer.city}, {order.customer.state}{' '}
                {order.customer.zip}
              </div>
            </div>
            <div>
              <div className="text-[#525C55]">Payment Method &amp; Checkout Channel</div>
              <div className="font-medium text-[#161B18]">
                {method.label} ({order.channel})
              </div>
            </div>
            {order.customer.notes && (
              <div>
                <div className="text-[#525C55]">Customer Notes</div>
                <div className="mt-1 rounded bg-[#FAFAF7] p-2.5 text-[#161B18]">
                  {order.customer.notes}
                </div>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#E5E3DB] bg-white p-6 space-y-4">
            <div>
              <label htmlFor="ord-status" className="block text-xs font-semibold text-[#161B18]">
                Update Order Status
              </label>
              <select
                id="ord-status"
                disabled={updating}
                value={order.status}
                onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
                className="mt-2 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2 text-sm text-[#161B18]"
              >
                <option value="new">New</option>
                <option value="payment_sent">Payment Sent</option>
                <option value="payment_confirmed">Payment Confirmed</option>
                <option value="dispatched">Dispatched</option>
                <option value="cancelled">Cancelled</option>
              </select>
              {statusError && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-red-700">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{statusError}</span>
                </div>
              )}
            </div>

            <div className="border-t border-[#ECEAE3] pt-4">
              {confirmDelete ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs">
                  <span className="font-medium text-red-800">Delete this order permanently?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={handleDelete}
                      className="rounded bg-red-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800 cursor-pointer"
                    >
                      {deleting ? 'Deleting…' : 'Confirm Delete'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded border border-[#D5D2C8] bg-white px-3 py-1.5 text-xs text-[#161B18] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A837D] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Order Record</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
