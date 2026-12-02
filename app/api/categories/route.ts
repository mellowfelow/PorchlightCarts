import { NextResponse } from 'next/server';
import { CATEGORIES, PRODUCTS } from '@/lib/products';

export async function GET() {
  const categories = CATEGORIES.map((cat) => ({
    ...cat,
    productCount: PRODUCTS.filter((p) => p.categorySlug === cat.slug).length,
  }));
  return NextResponse.json({ count: categories.length, categories });
}
