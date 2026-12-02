import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Enquiry Received',
  robots: { index: false, follow: true },
};

export default async function ThankYouContactPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-[640px] px-4 py-16 sm:px-6">
      <div className="rounded-xl border border-[#E5E3DB] bg-white p-8">
        <div className="flex items-center gap-2.5 text-[#1B4332]">
          <CheckCircle2 className="h-6 w-6" />
          <span className="text-xs font-semibold">Message Received</span>
        </div>
        <h1 className="font-display mt-3 text-3xl font-semibold text-[#161B18]">
          Thank You for Reaching Out
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525C55]">
          Your message has been logged with the {SITE.name} desk
          {sp.id ? ` (Reference ${sp.id})` : ''}. We will reply to your email shortly, or you can
          call/WhatsApp us at {SITE.contact.phoneDisplay}.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/shop/"
            className="rounded-md bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#143326]"
          >
            Browse Golf Carts
          </Link>
          <Link
            href="/"
            className="rounded-md border border-[#D5D2C8] bg-white px-5 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
