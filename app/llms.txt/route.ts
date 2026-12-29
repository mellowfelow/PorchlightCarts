import { getBaseUrl } from '@/lib/site';
import { SITE } from '@/config/site';

export function GET() {
  const base = getBaseUrl();

  const body = `# ${SITE.name}

> Street-legal Low-Speed Vehicles (LSVs), lifted electric golf carts, EFI gas golf carts, lithium upfit kits, and golf caddies & push carts delivered nationwide across the United States.

${SITE.name} is a United States-based golf cart and golf caddy dealer specializing in street-legal electric LSVs, lifted lithium golf carts, EFI gas carts, upfit kits, and golf push carts & electric caddies from top brands. We ship nationwide across all 50 states, DC, and Puerto Rico with freight rates auto-calculated from your ZIP code.

## Primary Pages

- [Home](${base}/): Main storefront and featured inventory
- [Shop All Inventory](${base}/shop/): Full golf cart catalog with filters
- [New Golf Carts](${base}/shop/new/): Brand-new electric and gas golf carts
- [Electric Golf Carts](${base}/shop/electric/): Lithium and lead-acid electric models
- [Street-Legal LSVs](${base}/shop/street-legal/): DOT-compliant low-speed vehicles
- [Gas Golf Carts](${base}/shop/gas/): EFI gas-powered golf carts
- [Used Golf Carts](${base}/shop/used/): Pre-owned certified inventory
- [Golf Caddies](${base}/shop/golf-caddies/): Push carts, electric caddies, and remote-control trolleys
- [Push Carts](${base}/shop/golf-caddies/push-carts/): 3-wheel and 4-wheel golf push carts
- [Electric Caddies](${base}/shop/golf-caddies/electric/): Motorized electric golf caddies
- [Remote Control Caddies](${base}/shop/golf-caddies/remote-control/): GPS and remote-controlled golf trolleys
- [Parts and Accessories](${base}/parts-and-accessories/): Batteries, chargers, enclosures, and more
- [Brands](${base}/brands/): All stocked golf cart brands
- [Compare Tool](${base}/compare/): Side-by-side golf cart comparison
- [Blog](${base}/blog/): Educational content and buying guides
- [About Us](${base}/about/): Company information
- [FAQ](${base}/faq/): Shipping, payment, and LSV compliance answers
- [Search](${base}/search/): Search the full catalog
- [Contact](${base}/contact/): Sales and freight desk

## Ordering & Logistics
- Country: United States (USD)
- Minimum Order: $${SITE.orderRules.minOrder} USD
- Shipping: Auto-calculated at checkout from exact 5-digit US ZIP code, state corridor, vehicle wheelbase, and weight
- Payment Methods: Credit/Debit Card (secure payment link emailed after order review), Bank Transfer (ACH/Wire), Cryptocurrency (${SITE.orderRules.cryptoDiscountPercent}% discount). Apple Pay and Chime for orders under $1,000.
- Direct Phone / WhatsApp: ${SITE.contact.phoneDisplay}
- Email: ${SITE.contact.email}

## Optional

- [API Catalog](${base}/.well-known/api-catalog): RFC 9727 API discovery
- [Agent Skills](${base}/.well-known/agent-skills/index.json): Cloudflare Agent Skills Discovery
- [MCP Server Card](${base}/.well-known/mcp/server-card.json): MCP server metadata
- [Auth](${base}/auth.md): Authentication documentation
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=0, max-age=300',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
