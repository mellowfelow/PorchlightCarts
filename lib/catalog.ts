// Real-data catalog layer (WebForge Rule 5 — never fabricate; only real researched facts).
// Sources: data/taxonomy.json, data/brands.json, data/products.json, data/pages.json.
// Per project CLAUDE.md: null means unknown — hide the field, never guess or invent it.

import taxonomyRaw from '@/data/taxonomy.json';
import brandsRaw from '@/data/brands.json';
import productsRaw from '@/data/products.json';
import pagesRaw from '@/data/pages.json';

export type PriceStatus = 'researched-maker-price' | 'confirm-with-your-price-sheet' | 'needs-your-price';

export interface RawProductPrice {
  your_price_usd: number | null;
  research_price_usd: number | null;
  research_range_usd: string | null;
  currency: string;
  status: PriceStatus;
  research_price_type: string | null;
  source_url: string | null;
}

export interface RawProduct {
  id: string;
  url: string;
  brand: string;
  brand_slug: string;
  name: string;
  condition: 'new' | 'used';
  seats: number | null;
  power: string | null;
  use: string | null;
  street_legal_lsv: boolean | null;
  price: RawProductPrice;
  categories: string[];
  images: string[];
  internal_note?: string;
  /** 'vehicle' (default, omit for existing golf-cart records) or 'accessory' for Parts & Accessories SKUs. */
  product_type?: 'vehicle' | 'accessory' | 'caddy';
  /** Cart-make brand slugs (from data/taxonomy.json filters.brand) this accessory fits. null = not applicable (vehicles). */
  compatible_brands?: string[] | null;
  /** Free-form key/value spec sheet (voltage, dimensions, weight, fitment note) shown on the detail page. */
  specs?: Record<string, string> | null;
  description?: string;
  keywords?: string[];
  caddy_type?: 'push' | 'electric' | 'remote' | 'converter' | 'autonomous' | null;
}

export interface Product {
  id: string;
  url: string;
  slug: string;
  brand: string;
  brandSlug: string;
  name: string;
  condition: 'new' | 'used';
  seats: number | null;
  power: string | null;
  use: string | null;
  /** true/false only when the maker has certified it; null = unconfirmed, never shown as a claim. */
  streetLegalLsv: boolean | null;
  /** The figure to actually display, or null if nothing is confirmed yet. */
  displayPriceUsd: number | null;
  priceStatus: PriceStatus;
  /** A reference figure found in research — never the owner's price; only shown as "est." context, never as a listed price. */
  researchPriceUsd: number | null;
  researchPriceType: string | null;
  categories: string[];
  images: string[];
  productType: 'vehicle' | 'accessory' | 'caddy';
  compatibleBrands: string[] | null;
  specs: Record<string, string> | null;
  description: string | null;
  keywords: string[];
  caddyType: 'push' | 'electric' | 'remote' | 'converter' | 'autonomous' | null;
}

export interface Brand {
  slug: string;
  name: string;
  url: string;
  rank: number;
  authorized: boolean;
  accessoriesPage: string | null;
  /** Public-safe safety/compliance notice derived from research (e.g. an NHTSA recall) — never the raw internal strategy text. */
  publicNotice: string | null;
  /** When true, street-legal/LSV claims for this brand must never be shown, even if a product record says otherwise. */
  suppressLsvClaims: boolean;
}

export interface PageMeta {
  url: string;
  name: string;
  type: string;
  title: string;
  h1: string;
  metaDescription: string;
  schema: string;
  primaryKeyword: string | null;
}

const rawProducts = productsRaw as RawProduct[];
const rawBrands = brandsRaw as Array<{
  rank_by_search_demand: number;
  name: string;
  slug: string;
  url: string;
  owner_authorized: string;
  accessories_page: string | null;
  products: string[];
  internal_notice: string | null;
}>;
const rawPages = pagesRaw as Array<{
  url: string;
  name: string;
  type: string;
  title?: string;
  h1?: string;
  meta_description?: string;
  schema?: string;
  primary_keyword?: string | null;
}>;

export const TAXONOMY = taxonomyRaw;

/**
 * Brand-level manual review of each `internal_notice` in data/brands.json —
 * decides what (if anything) is safe to surface publicly, worded independently
 * rather than republishing the internal research note verbatim (project rule:
 * "internal_note and internal_notice must never appear on the live site").
 */
const BRAND_NOTICE_OVERRIDES: Record<string, { publicNotice: string | null; suppressLsvClaims: boolean }> = {
  denago: {
    publicNotice:
      'Some Denago Nomad, Rover and Scout units are covered by NHTSA recall 26V-381 (missing pedestrian warning sound). Check your VIN at nhtsa.gov/recalls before taking delivery.',
    suppressLsvClaims: false,
  },
  evolution: {
    // Maker's current LSV lineup is unconfirmed — never claim street-legal for this brand until verified.
    publicNotice: null,
    suppressLsvClaims: true,
  },
  icon: {
    // Unresolved customs matter — not a product safety issue, not for public display.
    publicNotice: null,
    suppressLsvClaims: false,
  },
};

export function getBrands(): Brand[] {
  return rawBrands
    .map((b) => {
      const override = BRAND_NOTICE_OVERRIDES[b.slug];
      return {
        slug: b.slug,
        name: b.name,
        url: b.url,
        rank: b.rank_by_search_demand,
        authorized: true, // confirmed by the owner for all 15 brands
        accessoriesPage: b.accessories_page ?? null,
        publicNotice: override?.publicNotice ?? null,
        suppressLsvClaims: override?.suppressLsvClaims ?? false,
      };
    })
    .sort((a, b) => a.rank - b.rank);
}

export function getBrand(slug: string): Brand | undefined {
  return getBrands().find((b) => b.slug === slug);
}

function slugFromUrl(url: string): string {
  const parts = url.split('/').filter(Boolean);
  return parts[parts.length - 1] ?? url;
}

function toProduct(raw: RawProduct): Product {
  const brand = getBrand(raw.brand_slug);
  const lsvSuppressed = brand?.suppressLsvClaims ?? false;
  const displayPriceUsd =
    raw.price.your_price_usd ??
    (raw.price.status === 'researched-maker-price' ? raw.price.research_price_usd : null);

  return {
    id: raw.id,
    url: raw.url,
    slug: slugFromUrl(raw.url),
    brand: raw.brand,
    brandSlug: raw.brand_slug,
    name: raw.name,
    condition: raw.condition,
    seats: raw.seats ?? null,
    power: raw.power ?? null,
    use: raw.use ?? null,
    streetLegalLsv: lsvSuppressed ? null : raw.street_legal_lsv ?? null,
    displayPriceUsd: displayPriceUsd ?? null,
    priceStatus: raw.price.status,
    researchPriceUsd: raw.price.research_price_usd ?? null,
    researchPriceType: raw.price.research_price_type ?? null,
    categories: raw.categories ?? [],
    images: raw.images ?? [],
    productType: raw.product_type ?? 'vehicle',
    compatibleBrands: raw.compatible_brands ?? null,
    specs: raw.specs ?? null,
    description: raw.description ?? null,
    keywords: raw.keywords ?? [],
    caddyType: raw.caddy_type ?? null,
  };
}

export function getAllProducts(): Product[] {
  return rawProducts.map(toProduct);
}

export function getProductByUrl(url: string): Product | undefined {
  const normalized = url.endsWith('/') ? url : `${url}/`;
  return getAllProducts().find((p) => p.url === normalized);
}

export function getProductBySlug(slug: string): Product | undefined {
  return getAllProducts().find((p) => p.slug === slug);
}

export function getProductsByBrand(brandSlug: string): Product[] {
  return getAllProducts().filter((p) => p.brandSlug === brandSlug);
}

export function getProductsByCategoryUrl(categoryUrl: string): Product[] {
  const normalized = categoryUrl.endsWith('/') ? categoryUrl : `${categoryUrl}/`;
  return getAllProducts().filter((p) => p.categories.includes(normalized));
}

/** Accessory products (product_type: 'accessory') whose compatible_brands includes this cart-make brand slug. */
export function getAccessoriesCompatibleWithBrand(brandSlug: string): Product[] {
  return getAllProducts().filter(
    (p) => p.productType === 'accessory' && (p.compatibleBrands ?? []).includes(brandSlug)
  );
}

/** Same brand first, then same category, excluding the product itself — for a product page's "Related" section. */
export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const all = getAllProducts().filter((p) => p.id !== product.id);
  const sameBrand = all.filter((p) => p.brandSlug === product.brandSlug);
  const seen = new Set(sameBrand.map((p) => p.id));
  const sameCategory = all.filter(
    (p) => !seen.has(p.id) && p.categories.some((c) => product.categories.includes(c))
  );
  return [...sameBrand, ...sameCategory].slice(0, limit);
}

export interface ProductFilters {
  seats?: number;
  power?: string;
  use?: string;
  streetLegalLsv?: boolean;
  brandSlug?: string;
}

export function filterProducts(filters: ProductFilters): Product[] {
  return getAllProducts().filter((p) => {
    if (p.productType !== 'vehicle' || p.condition !== 'new') return false;
    if (filters.seats !== undefined && p.seats !== filters.seats) return false;
    if (filters.power !== undefined && p.power !== filters.power) return false;
    if (filters.use !== undefined && p.use !== filters.use) return false;
    if (filters.streetLegalLsv !== undefined && p.streetLegalLsv !== filters.streetLegalLsv) return false;
    if (filters.brandSlug !== undefined && p.brandSlug !== filters.brandSlug) return false;
    return true;
  });
}

export function searchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return getAllProducts();
  return getAllProducts().filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      (p.power ?? '').toLowerCase().includes(q) ||
      (p.use ?? '').toLowerCase().includes(q) ||
      (p.caddyType ?? '').toLowerCase().includes(q) ||
      p.keywords.some((k) => k.toLowerCase().includes(q))
  );
}

export function getPageMeta(url: string): PageMeta | undefined {
  const normalized = url === '/' ? '/' : url.endsWith('/') ? url : `${url}/`;
  const found = rawPages.find((p) => p.url === normalized);
  if (!found) return undefined;
  return {
    url: found.url,
    name: found.name,
    type: found.type,
    title: found.title ?? found.name,
    h1: found.h1 ?? found.name,
    metaDescription: found.meta_description ?? '',
    schema: found.schema ?? '',
    primaryKeyword: found.primary_keyword ?? null,
  };
}

/** Human-readable label for a price-sheet status, used so the UI never implies a price that isn't confirmed. */
export function priceStatusLabel(status: PriceStatus): string {
  switch (status) {
    case 'researched-maker-price':
      return 'Current price';
    case 'confirm-with-your-price-sheet':
      return 'Contact for price';
    case 'needs-your-price':
      return 'Price on request';
    default:
      return 'Price on request';
  }
}

export function formatUsd(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}
