'use client';

import React, { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { isSafeHttpUrl } from '@/lib/order';
import { SITE } from '@/lib/site';

interface CopyFieldProps {
  label: string;
  value: string;
  mono?: boolean;
}

/**
 * Customer-facing tap-to-copy payment detail row with 2-second "Copied" confirmation state.
 * Renders an optional safe external link button when value is a verified http/https URL.
 */
export default function CopyField({ label, value, mono = true }: CopyFieldProps) {
  const [copied, setCopied] = useState(false);
  const safeUrl = isSafeHttpUrl(value);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement('textarea');
      el.value = value;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-[#E5E3DB] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="text-xs font-medium text-[#525C55]">{label}</div>
        <div
          className={`mt-1 break-all text-sm font-semibold text-[#161B18] ${
            mono ? 'font-mono' : ''
          }`}
        >
          {value}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {safeUrl && (
          <a
            href={value.trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-3 py-2 text-xs font-medium text-[#161B18] transition-colors hover:border-[#1B4332] hover:text-[#1B4332] whitespace-nowrap"
          >
            <span>Open</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
        <button
          type="button"
          onClick={handleCopy}
          style={
            copied
              ? {
                  backgroundColor: SITE.reply.brand.primary,
                  borderColor: SITE.reply.brand.primary,
                }
              : undefined
          }
          className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
            copied
              ? 'text-white'
              : 'border-[#D5D2C8] bg-[#FAFAF7] text-[#161B18] hover:border-[#1B4332] hover:text-[#1B4332]'
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>
    </div>
  );
}
