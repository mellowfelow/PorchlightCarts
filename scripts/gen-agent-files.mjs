#!/usr/bin/env node
/**
 * Generates all WebForge Agent-Ready files (A-N) and vercel.json
 * directly from SITE.domain in lib/site.ts (Single Source of Truth).
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const siteFile = fs.readFileSync(path.join(root, 'lib/site.ts'), 'utf8');

function extractField(pattern, fallback) {
  const m = siteFile.match(pattern);
  return m ? m[1] : fallback;
}

const domain = extractField(/domain:\s*'([^']+)'/, 'porchlightcarts.com');
const siteName = extractField(/name:\s*'([^']+)'/, 'Porchlight Carts');
const indexNowKey = extractField(/indexNowKey:\s*'([^']+)'/, 'plc7e4b2a9d18c4f63a8b90e3d1c5f20a4');
const phone = extractField(/phoneDisplay:\s*'([^']+)'/, '+1 626 686-4650');
const email = extractField(/email:\s*'([^']+)'/, 'sales@porchlightcarts.com');
const description = extractField(
  /description:\s*\n?\s*'([^']+)'/,
  'Shop golf carts for sale across the USA.'
);
const minOrder = extractField(/minOrder:\s*(\d+)/, '200');
const origin = `https://${domain}`;

function writeFile(relPath, content) {
  const full = path.join(root, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

// Section B: llms.txt
writeFile(
  'public/llms.txt',
  `# ${siteName}

> Street-legal Low-Speed Vehicles (LSVs), lifted electric golf carts, EFI gas golf carts, and lithium upfit kits delivered nationwide across the United States.

## Primary Pages
- Home: ${origin}/
- Shop All Inventory: ${origin}/shop/
- Electric Golf Carts: ${origin}/shop/electric-golf-carts/
- Street-Legal LSVs: ${origin}/shop/street-legal-lsv/
- Lifted & All-Terrain Carts: ${origin}/shop/lifted-off-road/
- Gas Golf Carts: ${origin}/shop/gas-golf-carts/
- Parts & Accessories: ${origin}/shop/parts-accessories/
- Brands We Carry: ${origin}/brands/
- Compare Golf Carts & Accessory Compatibility Tool: ${origin}/compare/
- Pay in 4 Financing: ${origin}/financing/
- Buyer Guides & Blog: ${origin}/blog/
- About Us: ${origin}/about/
- Frequently Asked Questions (FAQ): ${origin}/faq/
- Search Catalog: ${origin}/search/
- Contact: ${origin}/contact/

## Ordering & Logistics
- Country: United States (USD)
- Minimum Order: $200 USD
- Shipping: Auto-calculated at checkout from exact 5-digit US ZIP code, state corridor, vehicle wheelbase, and weight (covers all 50 states, DC, and PR)
- Payment Methods: Bank Transfer (ACH/Wire), Apple Pay, Chime, Zelle, Cash App, Pay in 4 Financing, Cryptocurrency (10% discount). Credit/Debit Card currently under maintenance.
- Direct Phone / WhatsApp: ${phone}
- Email: ${email}

## Machine-Readable APIs & Agent Discovery
- Catalog JSON: ${origin}/api/products/
- Categories JSON: ${origin}/api/categories/
- Search JSON: ${origin}/api/search/?q=lithium
- MCP Streamable HTTP Server: ${origin}/api/mcp/
- ACP Catalog: ${origin}/api/acp/catalog/
- UCP Services: ${origin}/api/ucp/services/
- Markdown Content Negotiation: Send Accept: text/markdown to any public storefront route
`
);

// Section C: auth.md
writeFile(
  'public/auth.md',
  `# Authentication & Access Policy — ${siteName}

- Public Storefront, Catalog APIs (\`/api/products/\`, \`/api/categories/\`, \`/api/search/\`, \`/api/mcp/\`, \`/api/acp/catalog/\`, \`/api/ucp/services/\`): No authentication required (read-only).
- Customer Order & Enquiry Submission (\`POST /api/contact/\`): Public form submission with server-side validation and honeypot protection.
- Customer Payment Sheet (\`/order/payment-details/?order=<ORDER_ID>\`): Public read scoped strictly by unique order reference token.
- Staff Reply Portal (\`/admin/*\` and \`/api/admin/*\`): Passcode-gated via server-only \`X-Admin-Passcode\` header. Disallowed in \`robots.txt\`.
`
);

// Section L: webmcp.js
writeFile(
  'public/js/webmcp.js',
  `/* WebMCP browser capability registration for ${siteName} */
(function () {
  if (typeof window === 'undefined') return;
  const manifest = {
    name: '${siteName}',
    mcpEndpoint: '${origin}/api/mcp/',
    tools: ['search_products', 'get_product', 'list_categories', 'estimate_shipping', 'check_compatibility'],
  };
  window.__WEBMCP__ = manifest;
  if (navigator && navigator.modelContext && typeof navigator.modelContext.registerTool === 'function') {
    try {
      navigator.modelContext.registerTool({
        name: 'search_products',
        description: 'Search ${siteName} golf carts and accessories',
        execute: async function (args) {
          const q = encodeURIComponent((args && args.query) || '');
          const r = await fetch('/api/search/?q=' + q);
          return r.json();
        },
      });
    } catch (_) {
      // Ignore unsupported browser implementations
    }
  }
})();
`
);

// IndexNow verification file
writeFile(`public/${indexNowKey}.txt`, `${indexNowKey}\n`);

// Section D: .well-known/api-catalog
writeFile(
  'public/.well-known/api-catalog',
  JSON.stringify(
    {
      linkset: [
        {
          anchor: `${origin}/api/products/`,
          'service-desc': [{ href: `${origin}/api/products/`, type: 'application/json' }],
          status: [{ href: `${origin}/api/products/` }],
        },
        {
          anchor: `${origin}/api/categories/`,
          'service-desc': [{ href: `${origin}/api/categories/`, type: 'application/json' }],
        },
        {
          anchor: `${origin}/api/search/`,
          'service-desc': [{ href: `${origin}/api/search/?q=golf`, type: 'application/json' }],
        },
        {
          anchor: `${origin}/api/mcp/`,
          'service-desc': [{ href: `${origin}/api/mcp/`, type: 'application/json' }],
        },
      ],
    },
    null,
    2
  )
);

// Section E: .well-known/agent-skills/index.json
writeFile(
  'public/.well-known/agent-skills/index.json',
  JSON.stringify(
    {
      version: '1.0',
      provider: siteName,
      domain,
      skills: [
        {
          id: 'browse-golf-carts',
          name: 'Browse & Filter Golf Carts',
          endpoint: `${origin}/api/products/`,
          method: 'GET',
        },
        {
          id: 'estimate-us-freight',
          name: 'Estimate US ZIP & Weight Freight Shipping',
          endpoint: `${origin}/api/mcp/`,
          method: 'POST',
          mcpTool: 'estimate_shipping',
        },
        {
          id: 'check-accessory-compatibility',
          name: 'Check Golf Cart Battery, Lift & Enclosure Compatibility',
          endpoint: `${origin}/api/mcp/`,
          method: 'POST',
          mcpTool: 'check_compatibility',
        },
      ],
    },
    null,
    2
  )
);

// Section F: .well-known/mcp/server-card.json (Vercel live MCP endpoint)
writeFile(
  'public/.well-known/mcp/server-card.json',
  JSON.stringify(
    {
      serverInfo: {
        name: siteName,
        version: '1.0.0',
      },
      transport: {
        type: 'streamable-http',
        endpoint: `${origin}/api/mcp/`,
      },
      capabilities: {
        tools: true,
      },
      tools: [
        'search_products',
        'get_product',
        'list_categories',
        'estimate_shipping',
        'check_compatibility',
      ],
    },
    null,
    2
  )
);

// Section G: .well-known/oauth-protected-resource
writeFile(
  'public/.well-known/oauth-protected-resource',
  JSON.stringify(
    {
      resource: origin,
      authorization_servers: [],
      bearer_methods_supported: [],
      resource_documentation: `${origin}/auth.md`,
    },
    null,
    2
  )
);

// Section H: .well-known/oauth-authorization-server
writeFile(
  'public/.well-known/oauth-authorization-server',
  JSON.stringify(
    {
      issuer: origin,
      service_documentation: `${origin}/auth.md`,
      grant_types_supported: [],
    },
    null,
    2
  )
);

// Section I: .well-known/openid-configuration
writeFile(
  'public/.well-known/openid-configuration',
  JSON.stringify(
    {
      issuer: origin,
      service_documentation: `${origin}/auth.md`,
    },
    null,
    2
  )
);

// Section J: .well-known/acp.json
writeFile(
  'public/.well-known/acp.json',
  JSON.stringify(
    {
      acp_version: '1.0',
      merchant_name: siteName,
      catalog_endpoint: `${origin}/api/acp/catalog/`,
      currency: 'USD',
      country: 'US',
    },
    null,
    2
  )
);

// Section K: .well-known/ucp ("ucp": "1.0" mandatory)
writeFile(
  'public/.well-known/ucp',
  JSON.stringify(
    {
      ucp: '1.0',
      protocol_version: '1.0',
      spec: 'https://ucp.dev/specification/overview/',
      schema: 'https://ucp.dev/schema/v1.json',
      site: origin,
      name: siteName,
      description,
      services: [
        {
          id: 'product-catalog',
          type: 'catalog',
          url: `${origin}/shop/`,
          description: 'Full golf cart and upfit-kit product catalog',
        },
        {
          id: 'order',
          type: 'commerce',
          url: `${origin}/api/ucp/services/`,
          description: 'Human-assisted ordering via web checkout or WhatsApp',
        },
      ],
      capabilities: ['browse', 'inquiry', 'content'],
      endpoints: {
        catalog: `${origin}/shop/`,
        contact: `${origin}/contact/`,
        agent_skills: `${origin}/.well-known/agent-skills/index.json`,
        mcp_server_card: `${origin}/.well-known/mcp/server-card.json`,
        api_catalog: `${origin}/.well-known/api-catalog`,
        llms_txt: `${origin}/llms.txt`,
        services_endpoint: `${origin}/api/ucp/services/`,
      },
      currency: 'USD',
      minimum_order_usd: Number(minOrder),
      payment_methods: ['bank-transfer', 'apple-pay', 'chime', 'zelle', 'cashapp', 'crypto', 'pay-in-4'],
      legal: {
        age_restriction: 'none',
        product_type: 'golf-cart',
        compliance: 'Street-legal LSV units are FMVSS 500 compliant for on-road use where locally permitted.',
      },
    },
    null,
    2
  )
);

// vercel.json (security headers, PageSpeed immutable asset cache headers & www -> apex redirect)
writeFile(
  'vercel.json',
  JSON.stringify(
    {
      redirects: [
        {
          source: '/:path*',
          has: [{ type: 'host', value: `www.${domain}` }],
          destination: `${origin}/:path*`,
          permanent: true,
        },
      ],
      headers: [
        {
          source: '/(.*)',
          headers: [
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
            { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          ],
        },
        {
          source: '/images/(.*)',
          headers: [
            { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
          ],
        },
        {
          source: '/videos/(.*)',
          headers: [
            { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
          ],
        },
        {
          source: '/.well-known/(.*)',
          headers: [
            { key: 'Content-Type', value: 'application/json; charset=utf-8' },
            { key: 'Cache-Control', value: 'public, max-age=3600' },
          ],
        },
      ],
    },
    null,
    2
  )
);

console.log(`Generated all agent-ready files and vercel.json for ${siteName} (${domain}).`);
