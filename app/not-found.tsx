import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page Not Found',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[640px] px-4 py-20 text-center sm:px-6">
      <p className="font-mono text-xs text-[#1B4332]">404</p>
      <h1 className="font-display mt-2 text-3xl font-semibold text-[#161B18]">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 text-sm text-[#525C55]">
        The golf cart or guide you requested may have moved. Browse our current US inventory below.
      </p>
      <div className="mt-7 flex justify-center gap-3">
        <Link
          href="/shop/"
          className="rounded-md bg-[#1B4332] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#143326]"
        >
          Shop Golf Carts
        </Link>
        <Link
          href="/"
          className="rounded-md border border-[#D5D2C8] bg-white px-5 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332]"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
