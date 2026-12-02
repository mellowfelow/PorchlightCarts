'use client';

import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Link2, MessageCircle } from 'lucide-react';
import { SITE } from '@/lib/site';

interface WhatsAppSendPanelProps {
  customerPhone?: string;
  waLink: string | null;
  waMessage: string;
  paymentPageUrl?: string;
  localPaymentPath?: string;
  title?: string;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Admin-to-customer WhatsApp handoff panel:
 * Pre-filled message opens with `*Porchlight Carts*`, includes direct wa.me launch link
 * plus a one-click Copy Message fallback and optional Customer Copy Page link.
 */
export default function WhatsAppSendPanel({
  customerPhone,
  waLink,
  waMessage,
  paymentPageUrl,
  localPaymentPath,
  title,
}: WhatsAppSendPanelProps) {
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  async function handleCopyMessage() {
    if (await copyText(waMessage)) {
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
    }
  }

  async function handleCopyLink() {
    if (!paymentPageUrl) return;
    if (await copyText(paymentPageUrl)) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  }

  const openHref = localPaymentPath || paymentPageUrl;

  return (
    <div className="rounded-xl border border-[#C6DDD0] bg-[#F2F6F3] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1B4332]">
          <MessageCircle className="h-4 w-4" />
          <span>
            {title || `WhatsApp Reply Ready${customerPhone ? ` (${customerPhone})` : ''}`}
          </span>
        </div>
        {openHref && (
          <a
            href={openHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4332] hover:underline"
          >
            <span>Open Customer Copy Page</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      <pre className="mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#DCE5DF] bg-white p-3.5 font-mono text-xs leading-relaxed text-[#161B18]">
        {waMessage}
      </pre>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        {waLink && (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-95"
            style={{ backgroundColor: SITE.reply.brand.primary }}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Send via WhatsApp</span>
          </a>
        )}

        <button
          type="button"
          onClick={handleCopyMessage}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#C6DDD0] bg-white px-4 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332] cursor-pointer"
        >
          {copiedMsg ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#1B4332]" />
              <span>Copied Message</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Message</span>
            </>
          )}
        </button>

        {paymentPageUrl && (
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#C6DDD0] bg-white px-3.5 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332] cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1B4332]" />
                <span>Copied Link</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                <span>Copy Payment URL</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
