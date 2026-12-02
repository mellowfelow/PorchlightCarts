import { NextResponse } from 'next/server';
import { SITE, getBaseUrl } from '@/lib/site';

export async function GET() {
  const baseUrl = getBaseUrl();
  return NextResponse.json({
    ucp: '1.0',
    provider: SITE.name,
    location: SITE.contact.location,
    services: [
      {
        id: 'catalog-browse',
        name: 'Golf Carts & Accessories Catalog',
        endpoint: `${baseUrl}/api/products/`,
      },
      {
        id: 'catalog-search',
        name: 'Catalog Search',
        endpoint: `${baseUrl}/api/search/`,
      },
      {
        id: 'shipping-quote',
        name: 'US ZIP & Weight Freight Calculator',
        endpoint: `${baseUrl}/api/mcp/`,
      },
      {
        id: 'order-submission',
        name: 'Order & Enquiry Desk',
        endpoint: `${baseUrl}/api/contact/`,
      },
    ],
  });
}
