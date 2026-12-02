import { NextResponse } from 'next/server';
import { PRODUCTS } from '@/lib/products';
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
    items: PRODUCTS.map((p) => ({
      id: p.id,
      sku: p.sku,
      title: p.name,
      brand: p.brand,
      category: `${p.categoryName} > ${p.subcategoryName}`,
      price: { amount: p.price, currency: 'USD' },
      availability: p.inStock ? 'in_stock' : 'out_of_stock',
      url: `${baseUrl}/shop/${p.categorySlug}/${p.slug}/`,
      image_url: p.image ? `${baseUrl}${p.image}` : null,
      weight_lbs: p.specs.weightLbs,
      street_legal_lsv: p.specs.streetLegalLsv,
    })),
  });
}
