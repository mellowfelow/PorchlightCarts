import { NextRequest, NextResponse } from 'next/server';
import { SITE, getBaseUrl } from './lib/site';
import { BRANDS, CATEGORIES, PRODUCTS } from './lib/products';

/**
 * WebForge v11.1 (V5) — AI Agent Markdown Content Negotiation
 * When an AI crawler or agent requests a public storefront page with
 * `Accept: text/markdown` (without requesting `text/html`), return a clean,
 * structured Markdown document of the catalog & logistics metadata.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Never intercept API routes, static assets, Next internals, or private admin/order portals
  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/order') ||
    pathname.startsWith('/.well-known') ||
    /\.[a-z0-9]+$/i.test(pathname)
  ) {
    return NextResponse.next();
  }

  const accept = (req.headers.get('accept') || '').toLowerCase();
  const wantsMarkdown =
    accept.includes('text/markdown') && !accept.includes('text/html');

  if (!wantsMarkdown) {
    const res = NextResponse.next();
    res.headers.set('Vary', 'Accept');
    return res;
  }

  const origin = getBaseUrl();
  const lines: string[] = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.tagline}`,
    '',
    `- **Canonical URL:** ${origin}${pathname}`,
    `- **Country / Currency:** United States (USD)`,
    `- **Direct Phone / WhatsApp:** ${SITE.contact.phoneDisplay}`,
    `- **Email:** ${SITE.contact.email}`,
    `- **Minimum Order:** $${SITE.orderRules.minOrder} USD`,
    `- **Crypto Discount:** ${SITE.orderRules.cryptoDiscountPercent}% automatic discount`,
    `- **Financing:** Pay in 4 equal installments`,
    '',
    '## Categories',
    ...CATEGORIES.map((c) => `- [${c.name}](${origin}/shop/${c.slug}/): ${c.description}`),
    '',
    '## Brands Carried',
    ...BRANDS.map((b) => `- **${b.name}** (${b.origin}): ${b.specialty}`),
    '',
    '## Inventory Highlights',
    ...PRODUCTS.map(
      (p) =>
        `- **${p.name}** (${p.brand}) — $${p.price.toLocaleString('en-US')} USD | ${p.specs.batteryOrEngine} | [View](${origin}/shop/${p.categorySlug}/${p.slug}/)`
    ),
    '',
    '## Machine-Readable Endpoints',
    `- Products JSON: ${origin}/api/products/`,
    `- Categories JSON: ${origin}/api/categories/`,
    `- Search JSON: ${origin}/api/search/?q=lithium`,
    `- MCP Server: ${origin}/api/mcp/`,
    `- ACP Catalog: ${origin}/api/acp/catalog/`,
    `- UCP Services: ${origin}/api/ucp/services/`,
    `- LLMs Directory: ${origin}/llms.txt`,
  ];

  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      Vary: 'Accept',
    },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images/|videos/|js/).*)'],
};
