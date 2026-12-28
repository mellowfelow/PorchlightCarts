'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Headset, Mail, MessageCircle, Phone, Scale, X } from 'lucide-react';
import { SITE } from '@/lib/site';
import { waGeneralChatLink } from '@/lib/whatsapp';
import { useStore } from './StoreProvider';

declare global {
  interface Window {
    Tawk_API?: { toggle?: () => void; maximize?: () => void };
  }
}

export default function ChatHub() {
  const [open, setOpen] = useState(false);
  const [tawkReady, setTawkReady] = useState(false);
  const { compareIds, toastMessage } = useStore();

  useEffect(() => {
    const propId = SITE.chat.tawkPropertyId;
    const widgetId = SITE.chat.tawkWidgetId;
    if (!propId || !widgetId) return;
    if (document.getElementById('tawk-to-script')) return;

    const script = document.createElement('script');
    script.id = 'tawk-to-script';
    script.async = true;
    script.src = `https://embed.tawk.to/${encodeURIComponent(propId)}/${encodeURIComponent(widgetId)}`;
    script.charset = 'UTF-8';
    script.setAttribute('crossorigin', '*');
    document.body.appendChild(script);

    const check = setInterval(() => {
      if (window.Tawk_API?.maximize) {
        setTawkReady(true);
        clearInterval(check);
      }
    }, 500);
    return () => clearInterval(check);
  }, []);

  const openTawk = useCallback(() => {
    if (window.Tawk_API?.maximize) {
      window.Tawk_API.maximize();
      setOpen(false);
    }
  }, []);

  return (
    <>
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-md border border-[#14261E] bg-[#14261E] px-4 py-2.5 text-xs font-medium text-white shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}

      {compareIds.length > 0 && (
        <Link
          href="/compare/"
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-md border border-[#1B4332] bg-white px-4 py-2.5 text-xs font-semibold text-[#1B4332] shadow-md transition-colors hover:bg-[#1B4332] hover:text-white whitespace-nowrap"
        >
          <Scale className="h-3.5 w-3.5" />
          <span>Compare ({compareIds.length}/3)</span>
        </Link>
      )}

      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
        {open && (
          <div className="w-72 rounded-lg border border-[#E5E3DB] bg-white p-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#ECEAE3] pb-3">
              <div>
                <div className="text-sm font-semibold text-[#161B18]">Contact Us</div>
                <div className="text-xs text-[#525C55]">{SITE.contact.hours}</div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close contact panel"
                className="rounded p-1 text-[#525C55] hover:bg-[#F2F1EC] hover:text-[#161B18] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {/* 1. Live Chat (Tawk.to) */}
              <button
                type="button"
                onClick={openTawk}
                disabled={!tawkReady}
                className="flex w-full items-center gap-3 rounded-md bg-[#1B4332] px-3.5 py-2.5 text-xs font-medium text-white hover:bg-[#143326] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Headset className="h-4 w-4 shrink-0" />
                <span>{tawkReady ? 'Live Chat' : 'Live Chat (connecting…)'}</span>
              </button>

              {/* 2. WhatsApp */}
              <a
                href={waGeneralChatLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-md border border-[#25D366] bg-[#F0FFF4] px-3.5 py-2.5 text-xs font-medium text-[#161B18] hover:bg-[#25D366] hover:text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>

              {/* 3. Call */}
              <a
                href={SITE.contact.phoneHref}
                className="flex items-center gap-3 rounded-md border border-[#E5E3DB] bg-[#FAFAF7] px-3.5 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332] transition-colors"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#1B4332]" />
                <span>Call {SITE.contact.phoneDisplay}</span>
              </a>

              {/* 4. Email */}
              <a
                href={`mailto:${SITE.contact.email}`}
                className="flex items-center gap-3 rounded-md border border-[#E5E3DB] bg-[#FAFAF7] px-3.5 py-2.5 text-xs font-medium text-[#161B18] hover:border-[#1B4332] transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#1B4332]" />
                <span className="truncate">{SITE.contact.email}</span>
              </a>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Open live chat and contact channels"
          className="inline-flex h-12 items-center gap-2 rounded-md border border-[#14261E] bg-[#14261E] px-4 text-xs font-medium text-white shadow-lg transition-colors hover:bg-[#1B4332] cursor-pointer whitespace-nowrap"
        >
          <MessageCircle className="h-4 w-4" />
          <span>{open ? 'Close' : 'Live Chat'}</span>
        </button>
      </div>
    </>
  );
}
