import { NextRequest, NextResponse } from 'next/server';
import { filterProducts } from '@/lib/catalog';
import { SITE } from '@/lib/site';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const brand = sp.get('brand')?.trim().toLowerCase();
  const seats = sp.get('seats');
  const power = sp.get('power')?.trim().toLowerCase();
  const use = sp.get('use')?.trim().toLowerCase();
  const lsv = sp.get('lsv')?.trim().toLowerCase();

  const items = filterProducts({
    brandSlug: brand || undefined,
    seats: seats ? Number(seats) : undefined,
    power: power || undefined,
    use: use || undefined,
    streetLegalLsv: lsv === 'true' ? true : undefined,
  });

  return NextResponse.json({
    store: SITE.name,
    currency: SITE.reply.currency.code,
    count: items.length,
    products: items,
  });
}
