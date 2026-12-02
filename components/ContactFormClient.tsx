'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Send } from 'lucide-react';

export default function ContactFormClient() {
  const router = useRouter();
  const [formName, setFormName] = useState<'contact' | 'wholesale'>('contact');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formName,
          honeypot,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          company: company.trim() || undefined,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Could not send message. Please check your details.');
        setSubmitting(false);
        return;
      }

      router.push(`/thank-you-contact/?id=${encodeURIComponent(data.enquiryId || '')}`);
    } catch {
      setErrorMsg('Network error. Please try again or reach us on WhatsApp.');
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-[#E5E3DB] bg-white p-6 sm:p-8"
    >
      <div className="flex items-center gap-2 border-b border-[#ECEAE3] pb-4">
        <button
          type="button"
          onClick={() => setFormName('contact')}
          className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
            formName === 'contact'
              ? 'bg-[#1B4332] text-white'
              : 'bg-[#F2F1EC] text-[#525C55] hover:text-[#161B18]'
          }`}
        >
          General / Sales Question
        </button>
        <button
          type="button"
          onClick={() => setFormName('wholesale')}
          className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
            formName === 'wholesale'
              ? 'bg-[#1B4332] text-white'
              : 'bg-[#F2F1EC] text-[#525C55] hover:text-[#161B18]'
          }`}
        >
          Fleet / Resort / Multi-Cart Quote
        </button>
      </div>

      {/* Honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#525C55]">Full Name *</label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525C55]">Email Address *</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.com"
            className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#525C55]">Phone / WhatsApp</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (555) 234-5678"
            className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
          />
        </div>
        {formName === 'wholesale' && (
          <div>
            <label className="block text-xs font-medium text-[#525C55]">
              Resort / HOA / Business Name
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Pine Ridge Club"
              className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
            />
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#525C55]">Subject *</label>
        <input
          required
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={
            formName === 'wholesale'
              ? 'Fleet quote for 4 electric carts'
              : 'Question about street-legal LSV delivery to my ZIP'
          }
          className="mt-1 w-full rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2.5 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#525C55]">Message *</label>
        <textarea
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us the model you're considering, seating count, and your 5-digit US delivery ZIP code..."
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
        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1B4332] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#143326] disabled:opacity-60 cursor-pointer"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? 'Sending…' : 'Send Enquiry'}</span>
      </button>
    </form>
  );
}
