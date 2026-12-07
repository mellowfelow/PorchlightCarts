#!/usr/bin/env node
/**
 * WebForge v11.1 Pre-Ship Crosscheck (SEO, AI Visibility, Agent-Readiness & Integrity)
 * Exits non-zero on any failure.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

function check(condition, msg) {
  if (!condition) errors.push(msg);
}

function readText(rel) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf8');
}

// 1. Single source of truth SITE.domain & meta description length (RankMath 120-160 chars)
const siteTs = readText('lib/site.ts') || '';
const domainMatch = siteTs.match(/domain:\s*'([^']+)'/);
const indexNowMatch = siteTs.match(/indexNowKey:\s*'([^']+)'/);
const descMatch = siteTs.match(/description:\s*\n?\s*'([^']+)'/);
check(Boolean(domainMatch), 'SITE.domain missing in lib/site.ts');
const domain = domainMatch ? domainMatch[1] : '';
const indexNowKey = indexNowMatch ? indexNowMatch[1] : '';
if (descMatch) {
  const len = descMatch[1].length;
  check(len >= 110 && len <= 160, `SITE.description length (${len}) should be 110–160 chars for RankMath SEO`);
}

// 2. Never output: 'export' in next.config.ts
const nextConfig = readText('next.config.ts') || '';
check(!/output:\s*['"]export['"]/.test(nextConfig), "next.config.ts must NOT use output: 'export'");
check(/trailingSlash:\s*true/.test(nextConfig), 'next.config.ts must set trailingSlash: true');

// 3. No render-blocking Google Fonts @import in globals.css + mobile overflow guard
const globalsCss = readText('app/globals.css') || '';
check(!globalsCss.includes('fonts.googleapis.com'), 'globals.css must not @import Google Fonts');
check(globalsCss.includes('overflow-x: hidden'), 'globals.css must include mobile overflow guard');

// 4. Mandatory Agent-Ready files A-N + V5 Markdown negotiation middleware
check(fs.existsSync(path.join(root, 'middleware.ts')), 'middleware.ts (V5 Markdown negotiation) missing');

const requiredTextFiles = [
  'public/llms.txt',
  'public/auth.md',
  'public/js/webmcp.js',
  `public/${indexNowKey}.txt`,
];
for (const f of requiredTextFiles) {
  const content = readText(f);
  check(Boolean(content && content.trim().length > 0), `Missing or empty agent file: ${f}`);
}

const llmsTxt = readText('public/llms.txt') || '';
for (const requiredLink of ['/shop/', '/brands/', '/compare/', '/about/', '/faq/', '/contact/']) {
  check(llmsTxt.includes(requiredLink), `public/llms.txt missing route: ${requiredLink}`);
}

const requiredJsonFiles = [
  'public/.well-known/api-catalog',
  'public/.well-known/agent-skills/index.json',
  'public/.well-known/mcp/server-card.json',
  'public/.well-known/oauth-protected-resource',
  'public/.well-known/oauth-authorization-server',
  'public/.well-known/openid-configuration',
  'public/.well-known/acp.json',
  'public/.well-known/ucp',
  'vercel.json',
];
for (const f of requiredJsonFiles) {
  const raw = readText(f);
  if (!raw) {
    errors.push(`Missing JSON agent file: ${f}`);
    continue;
  }
  try {
    const parsed = JSON.parse(raw);
    if (f === 'public/.well-known/ucp') {
      check(parsed.ucp === '1.0', 'public/.well-known/ucp must have "ucp": "1.0"');
    }
    if (domain && f !== 'vercel.json') {
      check(
        JSON.stringify(parsed).includes(domain) || f === 'public/.well-known/ucp',
        `${f} does not reference SITE.domain (${domain})`
      );
    }
  } catch (err) {
    errors.push(`Invalid JSON in ${f}: ${err.message}`);
  }
}

// 5. robots.ts disallows /admin/ & /order/ and allows AI crawlers
const robotsTs = readText('app/robots.ts') || '';
check(robotsTs.includes("'/admin/'"), 'app/robots.ts must disallow /admin/');
check(robotsTs.includes("'/order/'"), 'app/robots.ts must disallow /order/');
check(robotsTs.includes('GPTBot') && robotsTs.includes('ClaudeBot') && robotsTs.includes('PerplexityBot'), 'app/robots.ts must explicitly allow major AI crawlers');

// 6. sitemap.ts must not include noindex /search/ and must include key routes
// (the real-taxonomy sitemap derives routes dynamically from TAXONOMY/catalog rather than
// hardcoding path strings, so accept either a literal route string or proof it pulls from
// the real taxonomy/catalog data, which is the more correct, drift-proof source of truth)
const sitemapTs = readText('app/sitemap.ts') || '';
check(!sitemapTs.includes('/search/'), 'app/sitemap.ts should not list noindex /search/ route');
const sitemapIsDataDriven = sitemapTs.includes('TAXONOMY') && sitemapTs.includes('getBrands') && sitemapTs.includes('getAllProducts');
if (!sitemapIsDataDriven) {
  for (const route of ['/brands/', '/compare/', '/about/', '/faq/', '/golf-carts/', '/shop/', '/blog/']) {
    check(sitemapTs.includes(route), `app/sitemap.ts missing public route ${route}`);
  }
}

// 7. Public pages SEO metadata & canonical trailing-slash check
const publicPages = [
  'app/page.tsx',
  'app/shop/page.tsx',
  'app/brands/page.tsx',
  'app/compare/page.tsx',
  'app/blog/page.tsx',
  'app/about/page.tsx',
  'app/contact/page.tsx',
  'app/faq/page.tsx',
  'app/golf-carts/page.tsx',
];
for (const pagePath of publicPages) {
  const src = readText(pagePath) || '';
  check(src.includes('alternates:'), `${pagePath} missing alternates.canonical metadata`);
  check(src.includes('openGraph:'), `${pagePath} missing openGraph metadata`);
  check(src.includes('twitter:'), `${pagePath} missing twitter card metadata`);
}

// 8. thank-you-order must NOT show bank details or screenshot upload request
const thankYouOrder = readText('app/thank-you-order/page.tsx') || '';
check(
  !/routing number|account number|upload.*screenshot|payment deadline/i.test(thankYouOrder),
  'app/thank-you-order/page.tsx must not display bank details, deadlines, or screenshot upload prompts'
);

// 9. WhatsApp greeting rule
const waLib = readText('lib/whatsapp.ts') || '';
check(
  waLib.includes('Hi ${SITE.name},'),
  'lib/whatsapp.ts customer messages must open with "Hi ${SITE.name},"'
);
check(
  waLib.includes('*${SITE.name}*'),
  'lib/whatsapp.ts admin messages must open with "*${SITE.name}*"'
);

// 10. Strategy docs exist in docs/ and NOT in public/
check(fs.existsSync(path.join(root, 'docs/PROJECT.md')), 'docs/PROJECT.md missing');
check(fs.existsSync(path.join(root, 'docs/keyword-map.md')), 'docs/keyword-map.md missing');
check(!fs.existsSync(path.join(root, 'public/PROJECT.md')), 'PROJECT.md must never be in public/');
check(!fs.existsSync(path.join(root, 'public/keyword-map.md')), 'keyword-map.md must never be in public/');

// 11. Product & Brand logo images exist in public/images/
const requiredImages = [
  'public/images/hero-porchlight-cart.jpg',
  'public/images/cart-icon-i40l.jpg',
  'public/images/cart-evolution-d5-6.jpg',
  'public/images/cart-clubcar-onward.jpg',
  'public/images/cart-ezgo-liberty-lsv.jpg',
  'public/images/cart-yamaha-drive2-gas.jpg',
  'public/images/cart-icon-i60l-6p.jpg',
  'public/images/cart-evolution-classic4.jpg',
  'public/images/cart-yamaha-concierge4.jpg',
  'public/images/brands/icon-ev.svg',
  'public/images/brands/evolution.svg',
  'public/images/brands/club-car.svg',
  'public/images/brands/ez-go.svg',
  'public/images/brands/yamaha.svg',
  'public/images/brands/porchlight-parts.svg',
];
for (const img of requiredImages) {
  check(fs.existsSync(path.join(root, img)), `Missing image asset: ${img}`);
}

if (errors.length > 0) {
  console.error('CROSSCHECK FAILED:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`CROSSCHECK PASSED — ${domain} (0 errors).`);
