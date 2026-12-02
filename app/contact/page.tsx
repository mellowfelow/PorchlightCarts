import React from 'react';
import type { Metadata } from 'next';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SITE, getBaseUrl } from '@/lib/site';
import { waGeneralChatLink } from '@/lib/whatsapp';
import ContactFormClient from '@/components/ContactFormClient';
import JsonLd from '@/components/JsonLd';

export const metadata: Metadata = {
  title: 'Contact Sales & Freight Desk',
  description:
    'Contact Porchlight Carts for golf cart availability, street-legal LSV questions, US ZIP freight quotes, or fleet orders via phone, email, or WhatsApp.',
  alternates: { canonical: '/contact/' },
  openGraph: {
    title: `Contact Sales & Freight Desk | ${SITE.name}`,
    description:
      'Contact Porchlight Carts for golf cart availability, street-legal LSV questions, US ZIP freight quotes, or fleet orders via phone, email, or WhatsApp.',
    url: '/contact/',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Contact Sales & Freight Desk | ${SITE.name}`,
    description:
      'Reach Porchlight Carts for US golf cart inventory, LSV questions, or carrier freight quotes.',
  },
};

export default function ContactPage() {
  const baseUrl = getBaseUrl();

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Contact', item: `${baseUrl}/contact/` },
    ],
  };

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Contact ${SITE.name}`,
    url: `${baseUrl}/contact/`,
    mainEntity: {
      '@type': 'AutoDealer',
      name: SITE.name,
      telephone: SITE.contact.phoneDisplay,
      email: SITE.contact.email,
      areaServed: { '@type': 'Country', name: 'United States' },
    },
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={contactSchema} />

      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium text-[#1B4332]">Direct Sales &amp; Dispatch</p>
        <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
          Contact Porchlight Carts
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525C55]">
          Questions about model availability, street-legal LSV equipment, or carrier scheduling to
          your ZIP code? Send us a note or message our desk directly on WhatsApp.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactFormClient />
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-[#E5E3DB] bg-white p-6">
            <h2 className="text-base font-semibold text-[#161B18]">Direct Channels</h2>
            <div className="mt-5 space-y-4 text-sm">
              <a
                href={waGeneralChatLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 rounded-lg border border-[#1B4332] bg-[#F2F6F3] p-4 hover:bg-[#E8F0EB] transition-colors"
              >
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
                <div>
                  <div className="font-semibold text-[#1B4332]">WhatsApp Sales Desk</div>
                  <div className="mt-0.5 text-xs text-[#3F4742]">{SITE.contact.phoneDisplay}</div>
                </div>
              </a>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                <div>
                  <div className="text-xs text-[#525C55]">Phone</div>
                  <a href={SITE.contact.phoneHref} className="font-medium text-[#161B18] hover:text-[#1B4332]">
                    {SITE.contact.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                <div>
                  <div className="text-xs text-[#525C55]">Email</div>
                  <a href={`mailto:${SITE.contact.email}`} className="font-medium text-[#161B18] hover:text-[#1B4332]">
                    {SITE.contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1B4332]" />
                <div>
                  <div className="text-xs text-[#525C55]">Service Area</div>
                  <div className="font-medium text-[#161B18]">Nationwide United States Freight</div>
                  <div className="text-xs text-[#525C55]">{SITE.contact.hours}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E3DB] bg-[#F2F1EC] p-6 text-xs leading-relaxed text-[#525C55]">
            <div className="font-semibold text-[#161B18]">Payment Methods Accepted</div>
            <p className="mt-2">
              Bank Transfer (ACH/Wire), Apple Pay, Chime, Zelle, Cash App, Pay in 4 Financing, and
              Cryptocurrency (automatic 10% discount). Credit/debit card processing is currently
              under scheduled maintenance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
