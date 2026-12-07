import { NextResponse } from 'next/server';
import { getAllProducts } from '@/lib/catalog';
import { SITE, getBaseUrl } from '@/lib/site';

export async function GET() {
  const baseUrl = getBaseUrl();
  return NextResponse.json({
    acp_version: '1.0',
    merchant: {
      name: SITE.name,
      domain: SITE.domain,
      country: SITE.contact.countryCode,
      currency: SITE.reply.currency.code,
      min_order: SITE.orderRules.minOrder,
    },
    items: getAllProducts().map((p) => ({
      id: p.id,
      title: p.name,
      brand: p.brand,
      price: p.displayPriceUsd !== null ? { amount: p.displayPriceUsd, currency: 'USD' } : null,
      availability: p.displayPriceUsd !== null ? 'in_stock' : 'contact_for_price',
      url: `${baseUrl}${p.url}`,
      image_url: p.images[0] ? `${baseUrl}${p.images[0]}` : null,
      street_legal_lsv: p.streetLegalLsv,
    })),
  });
}
