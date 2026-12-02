import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS } from '@/lib/products';
import { SITE } from '@/lib/site';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get('category')?.trim().toLowerCase();
  const subcategory = sp.get('subcategory')?.trim().toLowerCase();
  const brand = sp.get('brand')?.trim().toLowerCase();
  const lsv = sp.get('lsv')?.trim().toLowerCase();

  let items = [...PRODUCTS];
  if (category) items = items.filter((p) => p.categorySlug === category);
  if (subcategory) items = items.filter((p) => p.subcategorySlug === subcategory);
  if (brand) items = items.filter((p) => p.brandSlug === brand);
  if (lsv === 'true') items = items.filter((p) => p.specs.streetLegalLsv);

  return NextResponse.json({
    store: SITE.name,
    currency: SITE.reply.currency.code,
    count: items.length,
    products: items,
  });
}
