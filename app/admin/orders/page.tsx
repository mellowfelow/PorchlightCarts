'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Trash2 } from 'lucide-react';
import type { OrderRecord } from '@/lib/orderStore';
import { money, paymentMethodParts } from '@/lib/order';
import { SITE } from '@/lib/site';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import StatusBadge from '@/components/admin/StatusBadge';

export default function AdminOrdersPage() {
  const { adminFetch } = useAdminPasscode();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminFetch('/api/admin/orders/')
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data?.ok) setOrders(data.orders || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adminFetch]);

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await adminFetch(`/api/admin/orders/${encodeURIComponent(id)}/`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== id));
      }
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== 'all' && o.status !== filter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q) ||
        o.customer.zip.toLowerCase().includes(q)
      );
    });
  }, [orders, filter, query]);

  const filters = [
    { id: 'all', label: 'All', count: orders.length },
    { id: 'new', label: 'New', count: orders.filter((o) => o.status === 'new').length },
    {
      id: 'payment_sent',
      label: 'Payment Sent',
      count: orders.filter((o) => o.status === 'payment_sent').length,
    },
    {
      id: 'payment_confirmed',
      label: 'Confirmed',
      count: orders.filter((o) => o.status === 'payment_confirmed').length,
    },
    {
      id: 'dispatched',
      label: 'Dispatched',
      count: orders.filter((o) => o.status === 'dispatched').length,
    },
    {
      id: 'cancelled',
      label: 'Cancelled',
      count: orders.filter((o) => o.status === 'cancelled').length,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold text-[#161B18]">Orders</h1>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A837D]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Order #, name, email, ZIP..."
            className="w-full rounded-md border border-[#D5D2C8] bg-white py-2 pl-9 pr-3 text-xs text-[#161B18] focus:border-[#1B4332] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            style={filter === f.id ? { backgroundColor: SITE.reply.brand.primary } : undefined}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              filter === f.id
                ? 'text-white'
                : 'border border-[#E5E3DB] bg-white text-[#525C55] hover:text-[#161B18]'
            }`}
          >
            {f.label} <span className="ml-1 opacity-75">({f.count})</span>
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E5E3DB] bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#525C55]">Loading orders…</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#525C55]">
            No orders match this filter or search query.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#ECEAE3] bg-[#FAFAF7] text-[#525C55]">
              <tr>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Channel &amp; Method</th>
                <th className="px-5 py-3 font-medium">ZIP / Total</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE3]">
              {filtered.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#FAFAF7]">
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/admin/orders/${ord.id}/`}
                      className="font-mono font-semibold text-[#161B18] hover:text-[#1B4332]"
                    >
                      {ord.id}
                    </Link>
                    <div className="mt-0.5 text-[11px] text-[#525C55]">
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-[#161B18]">{ord.customer.name}</div>
                    <div className="text-[11px] text-[#525C55]">{ord.customer.email}</div>
                  </td>
                  <td className="px-5 py-3.5 text-[#525C55]">
                    <div>{paymentMethodParts(ord.paymentMethod).shortLabel}</div>
                    <div className="text-[11px] capitalize">{ord.channel} checkout</div>
                  </td>
                  <td className="px-5 py-3.5 tabular-nums">
                    <div className="font-mono font-semibold text-[#161B18]">{money(ord.total)}</div>
                    <div className="text-[11px] text-[#525C55]">ZIP {ord.customer.zip}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={ord.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-3">
                      <Link
                        href={`/admin/send-payment-email/?order=${encodeURIComponent(ord.id)}`}
                        className="font-semibold text-[#1B4332] hover:underline whitespace-nowrap"
                      >
                        {ord.paymentDetails ? 'Update Payment' : 'Send Payment'}
                      </Link>
                      {confirmDeleteId === ord.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingId === ord.id}
                            onClick={() => handleDelete(ord.id)}
                            className="rounded bg-red-700 px-2 py-1 text-[11px] font-medium text-white hover:bg-red-800 cursor-pointer"
                          >
                            {deletingId === ord.id ? '…' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border border-[#D5D2C8] bg-white px-2 py-1 text-[11px] text-[#525C55] hover:text-[#161B18] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(ord.id)}
                          aria-label={`Delete order ${ord.id}`}
                          className="rounded p-1.5 text-[#7A837D] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
