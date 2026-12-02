'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import type { EnquiryRecord } from '@/lib/enquiryStore';
import { SITE } from '@/lib/site';
import { useAdminPasscode } from '@/components/admin/AdminPasscodeContext';
import WhatsAppSendPanel from '@/components/admin/WhatsAppSendPanel';

function ReplyEnquiryInner() {
  const sp = useSearchParams();
  const { adminFetch } = useAdminPasscode();

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [selectedId, setSelectedId] = useState(sp.get('id') || '');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentResult, setSentResult] = useState<{
    statusNote: string;
    waLink: string | null;
    waMessage: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    adminFetch('/api/admin/enquiries/')
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.ok) return;
        const list: EnquiryRecord[] = data.enquiries || [];
        setEnquiries(list);
        const initialId = selectedId || list[0]?.id || '';
        if (!selectedId && initialId) setSelectedId(initialId);
        const target = list.find((e) => e.id === initialId);
        if (target) {
          setSubject(`Re: ${target.subject} — ${SITE.name}`);
        }
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminFetch]);

  const selected = useMemo(
    () => enquiries.find((e) => e.id === selectedId) || null,
    [enquiries, selectedId]
  );

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSentResult(null);
    if (!selected) return;

    setSubmitting(true);
    try {
      const res = await adminFetch('/api/admin/reply-enquiry/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryId: selected.id,
          subject: subject.trim(),
          body: body.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Failed to send reply.');
        setSubmitting(false);
        return;
      }

      // Sync updated enquiry into local list so status and reply history reflect immediately
      if (data.enquiry) {
        setEnquiries((prev) =>
          prev.map((item) => (item.id === data.enquiry.id ? data.enquiry : item))
        );
      }

      setSentResult({
        statusNote: data.emailSent
          ? `Reply emailed to ${selected.email} and logged.`
          : `Reply saved to enquiry history (SMTP pending: ${data.mailReason || 'configure SMTP env vars'}).`,
        waLink: data.waLink || null,
        waMessage: data.waMessage || '',
      });
      setBody('');
      setSubmitting(false);
    } catch {
      setErrorMsg('Network error sending reply.');
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-[#161B18]">Reply to Enquiry</h1>
        <p className="mt-1 text-xs text-[#525C55]">
          Send a branded light-mode HTML reply directly to the customer&apos;s inbox and optionally
          follow up on WhatsApp.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSend}
          className="space-y-4 rounded-xl border border-[#E5E3DB] bg-white p-6 lg:col-span-6"
        >
          <div>
            <label className="block text-xs font-medium text-[#525C55]">Select Enquiry</label>
            <select
              value={selectedId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedId(nextId);
                setSentResult(null);
                setErrorMsg(null);
                const nextEnq = enquiries.find((item) => item.id === nextId);
                if (nextEnq) {
                  setSubject(`Re: ${nextEnq.subject} — ${SITE.name}`);
                }
              }}
              className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18]"
            >
              {enquiries.length === 0 && <option value="">No enquiries yet</option>}
              {enquiries.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.id} — {e.name}: {e.subject} ({e.status})
                </option>
              ))}
            </select>
          </div>

          {selected && (
            <div className="rounded-lg border border-[#ECEAE3] bg-[#FAFAF7] p-3.5 text-xs">
              <div className="font-semibold text-[#161B18]">
                Customer Message ({selected.email}
                {selected.phone ? ` · ${selected.phone}` : ''})
              </div>
              <p className="mt-1 whitespace-pre-line text-[#525C55]">{selected.message}</p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#525C55]">Subject *</label>
            <input
              required
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2 text-sm text-[#161B18]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#525C55]">Reply Message *</label>
            <textarea
              required
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your reply regarding model availability, street-legal registration, or carrier quote..."
              className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18]"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {sentResult && (
            <div className="flex items-start gap-2 rounded-md border border-[#C6DDD0] bg-[#F2F6F3] p-3 text-xs text-[#1B4332]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{sentResult.statusNote}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !selected}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-medium text-white disabled:opacity-60 cursor-pointer"
            style={{ backgroundColor: SITE.reply.brand.primary }}
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? 'Sending Reply…' : 'Send Email Reply'}</span>
          </button>
        </form>

        {/* Live Light-Mode Email Preview + WhatsApp Handoff + Reply History */}
        <div className="space-y-5 lg:col-span-6">
          {sentResult?.waMessage && (
            <WhatsAppSendPanel
              customerPhone={selected?.phone}
              waLink={sentResult.waLink}
              waMessage={sentResult.waMessage}
              title={
                selected?.phone
                  ? `Optional WhatsApp Follow-Up (${selected.phone})`
                  : 'Copy Reply Text for Messaging Apps'
              }
            />
          )}

          <div className="overflow-hidden rounded-xl border border-[#E5E3DB] bg-white">
            <div
              className="px-6 py-4 text-white"
              style={{ backgroundColor: SITE.reply.brand.headerDark }}
            >
              <div className="text-base font-bold">{SITE.name}</div>
              <div className="text-[11px] text-[#D6DED9]">{SITE.reply.headerTagline}</div>
            </div>
            <div className="p-6 text-sm text-[#161B18]">
              <div className="text-xs text-[#525C55]">
                To: {selected?.email || 'customer@example.com'}
              </div>
              <h2 className="mt-2 text-lg font-semibold">{subject || 'Email Subject Preview'}</h2>
              <p className="mt-3">Hi {selected?.name || 'there'},</p>
              <div className="mt-3 min-h-[120px] whitespace-pre-line leading-relaxed text-[#3F4742]">
                {body || 'Start typing your reply on the left to preview the light-mode email.'}
              </div>
              {selected && (
                <div className="mt-6 border-t border-[#ECEAE3] pt-3 text-[11px] text-[#525C55]">
                  Regarding your enquiry #{selected.id} (“{selected.subject}”). Reply directly to
                  this email or call/WhatsApp {SITE.contact.phoneDisplay}.
                </div>
              )}
            </div>
          </div>

          {selected && selected.replies && selected.replies.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#525C55]">
                Previous Replies ({selected.replies.length})
              </h3>
              {selected.replies.map((rep, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#DCE5DF] bg-[#F2F6F3] p-4 text-xs"
                >
                  <div className="flex flex-wrap justify-between gap-2 font-semibold text-[#1B4332]">
                    <span>{rep.subject}</span>
                    <span className="font-normal text-[#525C55]">
                      {new Date(rep.sentAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-line text-[#161B18]">{rep.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminReplyEnquiryPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-[#525C55]">Loading…</div>}>
      <ReplyEnquiryInner />
    </Suspense>
  );
}
