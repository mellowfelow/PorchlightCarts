'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Trash2 } from 'lucide-react';
import type { EnquiryRecord } from '@/lib/enquiryStore';
import { SITE } from '@/lib/site';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import StatusBadge from '@/components/admin/StatusBadge';

export default function AdminEnquiriesPage() {
  const { adminFetch } = useAdminPasscode();
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [filter, setFilter] = useState<'all' | 'contact' | 'wholesale' | 'new' | 'replied' | 'closed'>('all');
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminFetch('/api/admin/enquiries/')
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data?.ok) setEnquiries(data.enquiries || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adminFetch]);

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await adminFetch(`/api/admin/enquiries/${encodeURIComponent(id)}/`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setEnquiries((prev) => prev.filter((e) => e.id !== id));
      }
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (filter === 'contact' || filter === 'wholesale') {
        if (e.type !== filter) return false;
      } else if (filter !== 'all') {
        if (e.status !== filter) return false;
      }
      if (!q) return true;
      return (
        e.id.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        (e.phone || '').toLowerCase().includes(q) ||
        (e.company || '').toLowerCase().includes(q) ||
        e.subject.toLowerCase().includes(q) ||
        e.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, filter, query]);

  const filters: Array<{ id: typeof filter; label: string; count: number }> = [
    { id: 'all', label: 'All', count: enquiries.length },
    { id: 'contact', label: 'Contact', count: enquiries.filter((e) => e.type === 'contact').length },
    {
      id: 'wholesale',
      label: 'Wholesale / Fleet',
      count: enquiries.filter((e) => e.type === 'wholesale').length,
    },
    { id: 'new', label: 'New', count: enquiries.filter((e) => e.status === 'new').length },
    { id: 'replied', label: 'Replied', count: enquiries.filter((e) => e.status === 'replied').length },
    { id: 'closed', label: 'Closed', count: enquiries.filter((e) => e.status === 'closed').length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-semibold text-[#161B18]">Enquiries</h1>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A837D]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, subject..."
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

      <div className="divide-y divide-[#ECEAE3] rounded-xl border border-[#E5E3DB] bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#525C55]">Loading enquiries…</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#525C55]">
            No enquiries match this filter or search query.
          </div>
        ) : (
          filtered.map((enq) => (
            <div
              key={enq.id}
              className="flex flex-wrap items-center justify-between gap-4 p-5 text-xs"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/enquiries/${enq.id}/`}
                    className="text-sm font-semibold text-[#161B18] hover:text-[#1B4332]"
                  >
                    {enq.subject}
                  </Link>
                  <StatusBadge status={enq.status} />
                  <span className="text-[11px] uppercase tracking-wide text-[#525C55]">
                    {enq.type}
                  </span>
                </div>
                <div className="mt-1 text-[#525C55]">
                  {enq.name} · {enq.email}
                  {enq.phone ? ` · ${enq.phone}` : ''}
                  {enq.company ? ` · ${enq.company}` : ''}
                </div>
                <p className="mt-1.5 line-clamp-2 text-[#3F4742]">{enq.message}</p>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href={`/admin/reply-enquiry/?id=${encodeURIComponent(enq.id)}`}
                  className="font-semibold text-[#1B4332] hover:underline whitespace-nowrap"
                >
                  Reply →
                </Link>
                {confirmDeleteId === enq.id ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={deletingId === enq.id}
                      onClick={() => handleDelete(enq.id)}
                      className="rounded bg-red-700 px-2 py-1 text-[11px] font-medium text-white hover:bg-red-800 cursor-pointer"
                    >
                      {deletingId === enq.id ? '…' : 'Confirm'}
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
                    onClick={() => setConfirmDeleteId(enq.id)}
                    aria-label={`Delete enquiry ${enq.id}`}
                    className="rounded p-1.5 text-[#7A837D] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
