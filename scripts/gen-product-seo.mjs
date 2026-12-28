#!/usr/bin/env node
/**
 * Generate SEO descriptions and target keywords for every product in data/products.json.
 * Run: node scripts/gen-product-seo.mjs
 * Writes results back into data/products.json (adds `description` and `keywords` fields).
 */

import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PRODUCTS_PATH = join(__dirname, '..', 'data', 'products.json');

const products = JSON.parse(readFileSync(PRODUCTS_PATH, 'utf-8'));

// --- Vehicle description generators ---

const POWER_LABELS = {
  'electric': 'electric',
  'electric-lithium': 'lithium-powered electric',
  'electric-agm': 'AGM-powered electric',
  'gas': 'gas-powered',
};

const USE_LABELS = {
  'personal': 'personal and neighborhood',
  'commercial-shuttle': 'commercial shuttle and fleet',
  'utility': 'utility and work-site',
};

function vehicleDescription(p) {
  const power = POWER_LABELS[p.power] || p.power || 'electric';
  const use = USE_LABELS[p.use] || p.use?.replace('-', ' ') || 'personal';
  const seats = p.seats ? `${p.seats}-passenger` : '';
  const condition = p.condition === 'used' ? 'pre-owned' : 'brand-new';
  const lsv = p.street_legal_lsv === true;
  const price = p.price?.research_price_usd;

  const lsvPhrase = lsv
    ? ' This street-legal LSV meets federal FMVSS 500 standards for use on public roads with posted speed limits up to 35 mph.'
    : '';

  const pricePhrase = price
    ? ` Starting at ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price)}.`
    : '';

  const paras = [];

  // Para 1: Product intro
  paras.push(
    `The ${p.name} by ${p.brand} is a ${condition} ${seats} ${power} golf cart built for ${use} use.${lsvPhrase} Engineered for reliability, comfort, and low maintenance, this model delivers a smooth, quiet ride whether you're cruising the neighborhood, navigating a resort, or tackling daily property tasks.${pricePhrase}`
  );

  // Para 2: Features & benefits
  if (p.power === 'electric' || p.power === 'electric-lithium' || p.power === 'electric-agm') {
    paras.push(
      `Powered by a high-efficiency ${power} drivetrain, the ${p.name.split(' ')[0]} series delivers instant torque with zero emissions and minimal noise. Regenerative braking extends range, while the onboard charger keeps downtime short. The chassis is built from rust-resistant aluminum and high-strength steel, designed to handle both paved streets and turf without damage.`
    );
  } else {
    paras.push(
      `Equipped with a fuel-efficient EFI gas engine, the ${p.name.split(' ')[0]} series delivers reliable power with easy cold-start ignition and low fuel consumption. The durable chassis handles paved streets, cart paths, and light off-road terrain with ease, while the quiet exhaust system keeps noise levels comfortable for residential areas.`
    );
  }

  // Para 3: Ordering & shipping
  paras.push(
    `Order the ${p.name} online at Porchlight Carts with nationwide delivery across all 50 US states. We accept credit card, bank transfer, cryptocurrency (with an automatic 10% discount), Apple Pay, and Chime. Flexible Pay-in-4 financing is available — 25% due today with the remaining balance spread over three payments every four weeks. Every order is backed by our consultation team at +1 (626) 686-4650.`
  );

  return paras.join('\n\n');
}

function vehicleKeywords(p) {
  const kw = [];
  const nameLower = p.name.toLowerCase();
  const brandLower = p.brand.toLowerCase();

  // Primary keyword
  kw.push(`${p.name} for sale`);
  kw.push(`buy ${p.name}`);
  kw.push(`${p.brand} ${p.name.replace(p.brand, '').trim()} price`);

  // Brand + type combinations
  kw.push(`${brandLower} golf cart`);
  if (p.seats) kw.push(`${brandLower} ${p.seats} seater golf cart`);
  if (p.seats) kw.push(`${p.seats} passenger golf cart for sale`);
  if (p.power) kw.push(`${p.power.replace('-', ' ')} golf cart`);
  if (p.power) kw.push(`${brandLower} ${p.power.replace('-', ' ')} golf cart`);

  // Use-based
  if (p.use === 'personal') kw.push('neighborhood golf cart', 'personal golf cart');
  if (p.use === 'commercial-shuttle') kw.push('commercial golf cart', 'shuttle golf cart', 'fleet golf cart');
  if (p.use === 'utility') kw.push('utility golf cart', 'work golf cart');

  // LSV
  if (p.street_legal_lsv === true) {
    kw.push('street legal golf cart', `street legal ${brandLower} golf cart`, 'LSV golf cart for sale');
  }

  // Condition
  if (p.condition === 'new') kw.push(`new ${brandLower} golf cart`);
  if (p.condition === 'used') kw.push(`used ${brandLower} golf cart`, 'used golf cart for sale');

  // Long-tail
  kw.push('golf cart free shipping USA', 'buy golf cart online');

  return [...new Set(kw)].slice(0, 15);
}

// --- Accessory description generators ---

const ACCESSORY_CATEGORY_LABELS = {
  'batteries/lithium': 'lithium battery',
  'chargers': 'battery charger',
  'wheels-tires': 'wheel and tire',
  'lift-kits': 'lift kit',
  'seats': 'rear seat kit',
  'covers-enclosures': 'enclosure and cover',
  'windshields-mirrors': 'windshield and mirror',
  'comfort': 'comfort accessory',
  'light-kits': 'light kit',
  'interior-audio': 'audio and interior accessory',
};

function getAccessoryCategory(p) {
  const cat = (p.categories || []).find(c => c.startsWith('/parts-and-accessories/'));
  if (!cat) return 'accessory';
  const slug = cat.replace('/parts-and-accessories/', '').replace(/\/$/, '');
  return ACCESSORY_CATEGORY_LABELS[slug] || slug.replace(/-/g, ' ');
}

function accessoryDescription(p) {
  const catLabel = getAccessoryCategory(p);
  const specs = p.specs || {};
  const specEntries = Object.entries(specs);
  const brands = p.compatible_brands || [];
  const price = p.price?.research_price_usd || p.price?.your_price_usd;

  const specLine = specEntries.length > 0
    ? ` Key specifications: ${specEntries.map(([k, v]) => `${k}: ${v}`).join(', ')}.`
    : '';

  const brandCount = brands.length;
  const universalFit = brandCount >= 10;
  const fitLine = universalFit
    ? ' Universal fit — compatible with Club Car, E-Z-GO, Yamaha, and all major golf cart brands we carry.'
    : brandCount > 0
      ? ` Compatible with ${brands.slice(0, 5).map(b => b.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())).join(', ')}${brandCount > 5 ? ` and ${brandCount - 5} more brands` : ''}.`
      : '';

  const pricePhrase = price
    ? ` Priced at ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(price)}.`
    : '';

  const paras = [];

  paras.push(
    `The ${p.name} is a premium ${catLabel} designed for golf cart owners who demand quality and reliability.${specLine}${fitLine}${pricePhrase}`
  );

  paras.push(
    `Upgrade your golf cart with this ${p.brand} ${catLabel} — engineered for a direct, bolt-on installation with no permanent modifications required. Built from durable, weather-resistant materials for years of dependable service in all conditions.`
  );

  paras.push(
    `Shop golf cart parts and accessories at Porchlight Carts with fast nationwide shipping across all 50 US states. Pay by credit card, bank transfer, or cryptocurrency (automatic 10% discount). Need fitment help? Call our parts desk at +1 (626) 686-4650 or message us on WhatsApp.`
  );

  return paras.join('\n\n');
}

function accessoryKeywords(p) {
  const kw = [];
  const catLabel = getAccessoryCategory(p);
  const brandLower = p.brand.toLowerCase();

  kw.push(`${p.name}`);
  kw.push(`${brandLower} golf cart ${catLabel}`);
  kw.push(`golf cart ${catLabel}`);
  kw.push(`buy golf cart ${catLabel}`);
  kw.push(`${catLabel} for golf cart`);

  const brands = p.compatible_brands || [];
  for (const b of brands.slice(0, 3)) {
    const bn = b.replace(/-/g, ' ');
    kw.push(`${bn} golf cart ${catLabel}`);
  }

  if (p.specs) {
    const voltage = p.specs['Voltage'];
    if (voltage) kw.push(`${voltage} golf cart ${catLabel}`);
  }

  kw.push('golf cart parts', 'golf cart accessories');

  return [...new Set(kw)].slice(0, 15);
}

// --- Process all products ---

let updated = 0;
for (const p of products) {
  const isAccessory = p.product_type === 'accessory';

  if (!p.description) {
    p.description = isAccessory ? accessoryDescription(p) : vehicleDescription(p);
    updated++;
  }

  if (!p.keywords) {
    p.keywords = isAccessory ? accessoryKeywords(p) : vehicleKeywords(p);
  }
}

writeFileSync(PRODUCTS_PATH, JSON.stringify(products, null, 2) + '\n', 'utf-8');
console.log(`Updated ${updated} products with descriptions and keywords.`);
console.log(`Sample vehicle description (${products[0].name}):`);
console.log(products[0].description.slice(0, 200) + '...');
console.log(`\nSample keywords:`, products[0].keywords.slice(0, 5));
