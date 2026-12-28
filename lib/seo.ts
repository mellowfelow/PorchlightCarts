// Shared product-page SEO derivation (WebForge seo.md formulas) — never hand-written per product.
// Everything here is computed from data already in the catalog; nothing is fabricated.

import type { Product } from './catalog';
import { formatUsd } from './catalog';
import { SITE } from './site';

const TITLE_MAX = 60;
const DESC_MIN = 100;
const DESC_MAX = 158;

/**
 * Just the product name, truncated at a word boundary if it alone exceeds 60 chars.
 * The root layout's title template (`%s | ${SITE.name}`) appends the site name —
 * never add it here too, or every product title doubles it.
 */
export function productMetaTitle(product: Product): string {
  if (product.name.length <= TITLE_MAX) return product.name;
  return `${product.name.slice(0, TITLE_MAX - 3).replace(/\s+\S*$/, '')}...`;
}

function keySpec(product: Product): string | null {
  if (product.productType === 'accessory' || product.productType === 'caddy') {
    const vals = Object.values(product.specs ?? {});
    return vals[0] ?? null;
  }
  const bits: string[] = [];
  if (product.seats) bits.push(`${product.seats}-passenger`);
  if (product.power) bits.push(product.power.replace('-', ' '));
  return bits.length ? bits.join(', ') : null;
}

/** Uses the first paragraph of the product description when available, otherwise auto-generates. */
export function productMetaDescription(product: Product): string {
  if (product.description) {
    const firstPara = product.description.split('\n\n')[0];
    if (firstPara.length >= DESC_MIN && firstPara.length <= DESC_MAX) return firstPara;
    if (firstPara.length > DESC_MAX) {
      return `${firstPara.slice(0, DESC_MAX - 3).replace(/\s+\S*$/, '')}...`;
    }
  }

  const price = product.displayPriceUsd;
  const priceStr = price !== null ? ` — ${formatUsd(price)}` : '';
  const spec = keySpec(product);
  const specStr = spec ? ` (${spec})` : '';
  const typeSuffix = product.productType === 'vehicle' ? ' golf cart' : product.productType === 'caddy' ? ' golf caddy' : '';

  const candidates = [
    `Buy the ${product.name}${specStr} from ${product.brand}${priceStr}. Ships fast across the USA — order online at ${SITE.name} today.`,
    `Buy the ${product.name} from ${product.brand}${priceStr}. Ships fast across the USA — order online at ${SITE.name} today.`,
    `${product.name} from ${product.brand}${priceStr}. Fast US shipping — order online at ${SITE.name}.`,
    `${product.name}${priceStr} — ${product.brand}${typeSuffix} with fast US shipping. Order online today at ${SITE.name}.`,
  ];

  const fit = candidates.find((c) => c.length >= DESC_MIN && c.length <= DESC_MAX);
  if (fit) return fit;

  const fallback = candidates[candidates.length - 1];
  if (fallback.length > DESC_MAX) {
    return `${fallback.slice(0, DESC_MAX - 3).replace(/\s+\S*$/, '')}...`;
  }
  return fallback;
}

export function productKeywords(product: Product): string {
  return product.keywords.join(', ');
}

/** og:image / twitter:image source for a product page — its own sourced photo, falling back to the site default. */
export function productOgImage(product: Product): string {
  return product.images[0] ?? '/images/hero-homepage.webp';
}
