'use client';

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, MessageCircle, Reply, Trash2 } from 'lucide-react';
import type { EnquiryRecord, EnquiryStatus } from '@/lib/enquiryStore';
import { SITE } from '@/lib/site';
import { waEnquiryReplyLink } from '@/lib/whatsapp';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import StatusBadge from '@/components/admin/StatusBadge';

export default function AdminEnquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { adminFetch } = useAdminPasscode();
  const [enquiry, setEnquiry] = useState<EnquiryRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    adminFetch(`/api/admin/enquiries/${encodeURIComponent(id)}/`)
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (data?.ok) setEnquiry(data.enquiry);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, adminFetch]);

  async function handleStatusChange(nextStatus: EnquiryStatus) {
    setUpdating(true);
    setStatusError(null);
    try {
      const res = await adminFetch(`/api/admin/enquiries/${encodeURIComponent(id)}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (res.ok && data?.ok) {
        setEnquiry(data.enquiry);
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
      const res = await adminFetch(`/api/admin/enquiries/${encodeURIComponent(id)}/`, {
        method: 'DELETE',
      });
      if (res.ok) {
        router.push('/admin/enquiries/');
      }
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-sm text-[#525C55]">Loading enquiry…</div>;
  }

  if (!enquiry) {
    return (
      <div className="rounded-xl border border-[#E5E3DB] bg-white p-8 text-center">
        <p className="text-sm font-semibold text-[#161B18]">Enquiry not found.</p>
        <Link href="/admin/enquiries/" className="mt-3 inline-block text-xs text-[#1B4332] hover:underline">
          ← Back to Enquiries
        </Link>
      </div>
    );
  }

  const directWaUrl = enquiry.phone
    ? waEnquiryReplyLink(enquiry.phone, {
        enquiryId: enquiry.id,
        customerName: enquiry.name,
        subject: enquiry.subject,
        body: `Thanks for reaching out about "${enquiry.subject}". How can our dispatch team assist you today?`,
      })
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/enquiries/" className="text-xs font-medium text-[#1B4332] hover:underline">
            ← All Enquiries
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="font-display text-2xl font-semibold text-[#161B18]">
              {enquiry.subject}
            </h1>
            <StatusBadge status={enquiry.status} />
          </div>
          <div className="mt-1 font-mono text-xs text-[#525C55]">
            {enquiry.id} · {enquiry.type}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {directWaUrl && (
            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#C6DDD0] bg-[#F2F6F3] px-3.5 py-2 text-xs font-medium text-[#1B4332] hover:border-[#1B4332]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp Customer</span>
            </a>
          )}
          <Link
            href={`/admin/reply-enquiry/?id=${encodeURIComponent(enquiry.id)}`}
            className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium text-white"
            style={{ backgroundColor: SITE.reply.brand.primary }}
          >
            <Reply className="h-3.5 w-3.5" />
            <span>Compose Reply</span>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-xl border border-[#E5E3DB] bg-white p-6">
            <div className="grid gap-3 border-b border-[#ECEAE3] pb-4 text-xs sm:grid-cols-2">
              <div>
                <span className="text-[#525C55]">From:</span>{' '}
                <strong className="text-[#161B18]">{enquiry.name}</strong> ({enquiry.email})
              </div>
              {enquiry.phone && (
                <div>
                  <span className="text-[#525C55]">Phone:</span>{' '}
                  <strong className="text-[#161B18]">{enquiry.phone}</strong>
                </div>
              )}
              {enquiry.company && (
                <div>
                  <span className="text-[#525C55]">Company / Club:</span>{' '}
                  <strong className="text-[#161B18]">{enquiry.company}</strong>
                </div>
              )}
              <div>
                <span className="text-[#525C55]">Received:</span>{' '}
                <span className="text-[#161B18]">{new Date(enquiry.createdAt).toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#161B18]">
              {enquiry.message}
            </div>
          </div>

          {enquiry.replies && enquiry.replies.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-[#161B18]">
                Sent Replies ({enquiry.replies.length})
              </h2>
              {enquiry.replies.map((rep, idx) => (
                <div key={idx} className="rounded-xl border border-[#DCE5DF] bg-[#F2F6F3] p-5 text-xs">
                  <div className="flex flex-wrap justify-between gap-2 font-semibold text-[#1B4332]">
                    <span>{rep.subject}</span>
                    <span className="font-normal text-[#525C55]">
                      {new Date(rep.sentAt).toLocaleString()} ·{' '}
                      {rep.emailSent ? 'Email delivered' : 'Saved locally'}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-[#161B18]">{rep.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <div className="rounded-xl border border-[#E5E3DB] bg-white p-6 space-y-4">
            <div>
              <label htmlFor="enq-status" className="block text-xs font-semibold text-[#161B18]">
                Update Enquiry Status
              </label>
              <select
                id="enq-status"
                disabled={updating}
                value={enquiry.status}
                onChange={(e) => handleStatusChange(e.target.value as EnquiryStatus)}
                className="mt-2 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2 text-sm text-[#161B18]"
              >
                <option value="new">New</option>
                <option value="replied">Replied</option>
                <option value="closed">Closed</option>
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
                <div className="space-y-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs">
                  <div className="font-medium text-red-800">Delete this enquiry permanently?</div>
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
                  <span>Delete Enquiry Record</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
