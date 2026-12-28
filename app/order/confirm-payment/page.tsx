'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, MessageCircle, Upload } from 'lucide-react';

function ConfirmPaymentInner() {
  const sp = useSearchParams();
  const [orderId, setOrderId] = useState(sp.get('order') || '');
  const [referenceNote, setReferenceNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<{ orderId: string; waUrl: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (!orderId.trim()) {
      setErrorMsg('Please enter your Order Reference (e.g. PLC-...).');
      return;
    }
    if (!file && !referenceNote.trim()) {
      setErrorMsg('Please attach a receipt screenshot or enter a transaction reference.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('orderId', orderId.trim());
      if (referenceNote.trim()) fd.append('referenceNote', referenceNote.trim());
      if (file) fd.append('receipt', file);

      const res = await fetch('/api/order/confirm-payment/', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Could not submit payment confirmation.');
        setSubmitting(false);
        return;
      }

      setResult({ orderId: data.orderId, waUrl: data.waUrl });
      setSubmitting(false);
    } catch {
      setErrorMsg('Network error submitting your receipt. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[660px] px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-[#E5E3DB] bg-white p-6 sm:p-8">
        <p className="text-xs font-medium text-[#1B4332]">Payment Verification</p>
        <h1 className="font-display mt-1.5 text-2xl font-semibold text-[#161B18] sm:text-3xl">
          Confirm Your Payment
        </h1>
        <p className="mt-2 text-sm text-[#525C55]">
          Upload your transfer screenshot or transaction hash so our dispatch desk can match your
          payment and schedule carrier pickup.
        </p>

        {result ? (
          <div className="mt-6 space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-[#C6DDD0] bg-[#F2F6F3] p-5 text-sm text-[#161B18]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
              <div>
                <div className="font-semibold">Confirmation Logged for #{result.orderId}</div>
                <p className="mt-1 text-xs leading-relaxed text-[#3F4742]">
                  Thank you! Our team has received your confirmation and will follow up with your
                  pre-delivery inspection and carrier schedule.
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-[#E5E3DB] bg-[#FAFAF7] p-5">
              <div className="text-xs font-semibold text-[#161B18]">
                Want faster desk verification?
              </div>
              <p className="mt-1 text-xs text-[#525C55]">
                Tap below to send a quick WhatsApp heads-up with your order number.
              </p>
              <a
                href={result.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 rounded-md bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#143326]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Notify Desk on WhatsApp</span>
              </a>
            </div>

            <Link
              href="/shop/"
              className="inline-block text-xs font-semibold text-[#1B4332] hover:underline"
            >
              ← Return to Porchlight Carts
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#525C55]">Order Number *</label>
              <input
                required
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="PLC-261201-4821"
                className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 font-mono text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525C55]">
                Payment Receipt Screenshot or PDF (max 6 MB)
              </label>
              <label className="mt-1 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#C7C4B8] bg-[#FAFAF7] px-4 py-7 text-center hover:border-[#1B4332]">
                <Upload className="h-6 w-6 text-[#1B4332]" />
                <span className="mt-2 text-xs font-medium text-[#161B18]">
                  {file ? file.name : 'Choose screenshot (PNG, JPG, WebP, or PDF)'}
                </span>
                <span className="mt-1 text-[11px] text-[#525C55]">
                  {file ? `${Math.round(file.size / 1024)} KB` : 'Click or tap to upload'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/heic,application/pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#525C55]">
                Transaction ID / Reference Note (optional)
              </label>
              <textarea
                rows={3}
                value={referenceNote}
                onChange={(e) => setReferenceNote(e.target.value)}
                placeholder="Wire reference, Apple Pay/Chime confirmation, or blockchain transaction hash..."
                className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-[#1B4332] px-5 py-3 text-sm font-medium text-white hover:bg-[#143326] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting Confirmation…' : 'Submit Payment Confirmation'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ConfirmPaymentPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-[#525C55]">Loading…</div>}>
      <ConfirmPaymentInner />
    </Suspense>
  );
}
