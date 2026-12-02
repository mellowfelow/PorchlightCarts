'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, RefreshCw } from 'lucide-react';
import type { OrderRecord } from '@/lib/orderStore';
import type { EnquiryRecord } from '@/lib/enquiryStore';
import { money, paymentMethodParts } from '@/lib/order';
import { SITE } from '@/lib/site';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import StatusBadge from '@/components/admin/StatusBadge';

export default function AdminDashboardPage() {
  const { adminFetch } = useAdminPasscode();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [meta, setMeta] = useState<{ redisConfigured: boolean; mailerConfigured: boolean } | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    try {
      const [ordRes, enqRes] = await Promise.all([
        adminFetch('/api/admin/orders/'),
        adminFetch('/api/admin/enquiries/'),
      ]);
      const ordData = await ordRes.json();
      const enqData = await enqRes.json();
      if (ordData?.ok) {
        setOrders(ordData.orders || []);
        setMeta(ordData.meta || null);
      }
      if (enqData?.ok) {
        setEnquiries(enqData.enquiries || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([adminFetch('/api/admin/orders/'), adminFetch('/api/admin/enquiries/')])
      .then(async ([ordRes, enqRes]) => {
        const ordData = await ordRes.json();
        const enqData = await enqRes.json();
        if (!active) return;
        if (ordData?.ok) {
          setOrders(ordData.orders || []);
          setMeta(ordData.meta || null);
        }
        if (enqData?.ok) {
          setEnquiries(enqData.enquiries || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adminFetch]);

  const awaitingPaymentDetails = orders.filter((o) => o.status === 'new').length;
  const paymentConfirmed = orders.filter((o) => o.status === 'payment_confirmed').length;
  const openEnquiries = enquiries.filter((e) => e.status === 'new').length;
  const confirmedVolume = orders
    .filter((o) => o.status === 'payment_confirmed' || o.status === 'dispatched')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#161B18] sm:text-3xl">
            Reply Portal Hub
          </h1>
          <p className="mt-1 text-xs text-[#525C55]">
            Manage incoming orders, publish tap-to-copy payment sheets, inspect receipts, and reply to enquiries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/send-payment-email/"
            className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium text-white transition-opacity hover:opacity-95"
            style={{ backgroundColor: SITE.reply.brand.primary }}
          >
            <span>Send Payment Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/admin/reply-enquiry/"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D5D2C8] bg-white px-3.5 py-2 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
          >
            <span>Reply Enquiry</span>
          </Link>
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D5D2C8] bg-white px-3.5 py-2 text-xs font-medium text-[#161B18] hover:border-[#1B4332] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Live Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg border border-[#E5E3DB] bg-white p-5">
          <div className="text-xs text-[#525C55]">Total Orders</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#161B18] tabular-nums">
            {orders.length}
          </div>
        </div>
        <div className="rounded-lg border border-[#E5E3DB] bg-white p-5">
          <div className="text-xs text-[#525C55]">Needs Payment Details</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#9A651D] tabular-nums">
            {awaitingPaymentDetails}
          </div>
        </div>
        <div className="rounded-lg border border-[#E5E3DB] bg-white p-5">
          <div className="text-xs text-[#525C55]">Payment Confirmed</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#1B4332] tabular-nums">
            {paymentConfirmed}
          </div>
        </div>
        <div className="rounded-lg border border-[#E5E3DB] bg-white p-5">
          <div className="text-xs text-[#525C55]">Confirmed Volume</div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#1B4332] tabular-nums">
            {money(confirmedVolume)}
          </div>
        </div>
        <div className="rounded-lg border border-[#E5E3DB] bg-white p-5">
          <div className="text-xs text-[#525C55]">New Enquiries</div>
          <div className="mt-1 font-mono text-2xl font-semibold text-[#161B18] tabular-nums">
            {openEnquiries}
          </div>
        </div>
      </div>

      {/* Deployment config notice if SMTP or Redis pending */}
      {meta && (!meta.redisConfigured || !meta.mailerConfigured) && (
        <div className="rounded-lg border border-[#E5E3DB] bg-[#F2F1EC] p-4 text-xs text-[#3F4742]">
          <strong className="text-[#161B18]">Environment note:</strong>{' '}
          {!meta.redisConfigured &&
            'Upstash Redis env vars are not set yet (using local preview store). '}
          {!meta.mailerConfigured &&
            'SMTP credentials are pending — orders save normally, receipts store inline, and WhatsApp handoff works immediately.'}
        </div>
      )}

      {/* Recent Orders */}
      <section className="rounded-xl border border-[#E5E3DB] bg-white">
        <div className="flex items-center justify-between border-b border-[#ECEAE3] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#161B18]">Recent Orders</h2>
          <Link
            href="/admin/orders/"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline"
          >
            <span>All Orders</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#525C55]">
            No orders yet. Place a test order from the storefront cart to see it appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#ECEAE3] bg-[#FAFAF7] text-[#525C55]">
                <tr>
                  <th className="px-5 py-3 font-medium">Order #</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Method / Channel</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE3]">
                {orders.slice(0, 6).map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#FAFAF7]">
                    <td className="px-5 py-3.5 font-mono font-semibold text-[#161B18]">
                      <Link href={`/admin/orders/${ord.id}/`} className="hover:text-[#1B4332]">
                        {ord.id}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[#161B18]">{ord.customer.name}</div>
                      <div className="text-[11px] text-[#525C55]">{ord.customer.email}</div>
                    </td>
                    <td className="px-5 py-3.5 text-[#525C55]">
                      {paymentMethodParts(ord.paymentMethod).shortLabel} · {ord.channel}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-[#161B18] tabular-nums">
                      {money(ord.total)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={ord.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/admin/send-payment-email/?order=${encodeURIComponent(ord.id)}`}
                        className="font-semibold text-[#1B4332] hover:underline whitespace-nowrap"
                      >
                        Send Payment →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Enquiries */}
      <section className="rounded-xl border border-[#E5E3DB] bg-white">
        <div className="flex items-center justify-between border-b border-[#ECEAE3] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#161B18]">Recent Enquiries</h2>
          <Link
            href="/admin/enquiries/"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline"
          >
            <span>All Enquiries</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {enquiries.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#525C55]">No enquiries received yet.</div>
        ) : (
          <div className="divide-y divide-[#ECEAE3]">
            {enquiries.slice(0, 5).map((enq) => (
              <div
                key={enq.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/enquiries/${enq.id}/`}
                      className="font-semibold text-[#161B18] hover:text-[#1B4332]"
                    >
                      {enq.subject}
                    </Link>
                    <StatusBadge status={enq.status} />
                  </div>
                  <div className="mt-0.5 text-[#525C55]">
                    {enq.name} ({enq.email}) · {enq.type}
                  </div>
                </div>
                <Link
                  href={`/admin/reply-enquiry/?id=${encodeURIComponent(enq.id)}`}
                  className="font-semibold text-[#1B4332] hover:underline whitespace-nowrap"
                >
                  Reply →
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
