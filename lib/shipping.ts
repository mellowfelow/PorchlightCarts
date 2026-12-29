import { getAllProducts } from './catalog';

export interface ShippingCartItem {
  productId: string;
  quantity: number;
}

export interface ShippingLineBreakdown {
  productId: string;
  name: string;
  quantity: number;
  weightLbs: number;
  carrierTier: string;
  cost: number;
}

export interface UsZipLocation {
  stateCode: string;
  stateName: string;
  corridorLabel: string;
  zone: number;
  standardCartBase: number;
  extendedCartBase: number;
  ltlBase: number;
  parcelMultiplier: number;
  transitCart: string;
  transitParcel: string;
  isNonContiguous: boolean;
  oceanSurchargeCart: number;
  oceanSurchargeLtl: number;
  oceanSurchargeParcel: number;
}

export interface ShippingQuote {
  validZip: boolean;
  zip: string;
  stateCode: string;
  stateName: string;
  regionLabel: string;
  zone: number;
  isNonContiguous: boolean;
  totalWeightLbs: number;
  totalShipping: number;
  bundleSavings: number;
  multiCartSavings: number;
  estimatedTransit: string;
  carrierSummary: string;
  breakdown: ShippingLineBreakdown[];
}

interface ZipPrefixRule {
  min: number;
  max: number;
  stateCode: string;
  stateName: string;
  corridorLabel: string;
  zone: number;
  standardCartBase: number;
  extendedCartBase: number;
  ltlBase: number;
  parcelMultiplier: number;
  transitCart: string;
  transitParcel: string;
  isNonContiguous?: boolean;
  oceanSurchargeCart?: number;
  oceanSurchargeLtl?: number;
  oceanSurchargeParcel?: number;
}

/**
 * Published US 3-digit ZIP prefix (005-999) freight & parcel rate schedule.
 * Dispatched via insured national auto-carrier corridors from Porchlight's
 * Southern California prep hub and regional US consolidation terminals.
 * Covers all 50 US states, Washington DC, and Puerto Rico with distinct
 * location-specific rates per state and metro corridor.
 */
const ZIP_PREFIX_RULES: ZipPrefixRule[] = [
  // Puerto Rico & USVI (006-009)
  { min: 6, max: 9, stateCode: 'PR', stateName: 'Puerto Rico', corridorLabel: 'Puerto Rico Port-to-Door Ocean Freight', zone: 9, standardCartBase: 645, extendedCartBase: 765, ltlBase: 145, parcelMultiplier: 1.35, transitCart: '10–15 business days', transitParcel: '5–8 business days', isNonContiguous: true, oceanSurchargeCart: 780, oceanSurchargeLtl: 165, oceanSurchargeParcel: 45 },

  // New England (010-069)
  { min: 10, max: 27, stateCode: 'MA', stateName: 'Massachusetts', corridorLabel: 'Greater Boston & Massachusetts Corridor', zone: 8, standardCartBase: 715, extendedCartBase: 845, ltlBase: 148, parcelMultiplier: 1.26, transitCart: '6–9 business days', transitParcel: '4–5 business days' },
  { min: 28, max: 29, stateCode: 'RI', stateName: 'Rhode Island', corridorLabel: 'Rhode Island Coastal Corridor', zone: 8, standardCartBase: 710, extendedCartBase: 840, ltlBase: 146, parcelMultiplier: 1.25, transitCart: '6–9 business days', transitParcel: '4–5 business days' },
  { min: 30, max: 38, stateCode: 'NH', stateName: 'New Hampshire', corridorLabel: 'New Hampshire & Seacoast Corridor', zone: 8, standardCartBase: 725, extendedCartBase: 855, ltlBase: 150, parcelMultiplier: 1.28, transitCart: '6–9 business days', transitParcel: '4–5 business days' },
  { min: 39, max: 49, stateCode: 'ME', stateName: 'Maine', corridorLabel: 'Maine & Northern New England Corridor', zone: 8, standardCartBase: 755, extendedCartBase: 885, ltlBase: 158, parcelMultiplier: 1.30, transitCart: '7–10 business days', transitParcel: '4–6 business days' },
  { min: 50, max: 59, stateCode: 'VT', stateName: 'Vermont', corridorLabel: 'Vermont Green Mountain Corridor', zone: 8, standardCartBase: 735, extendedCartBase: 865, ltlBase: 152, parcelMultiplier: 1.28, transitCart: '6–9 business days', transitParcel: '4–6 business days' },
  { min: 60, max: 69, stateCode: 'CT', stateName: 'Connecticut', corridorLabel: 'Connecticut & I-95 Corridor', zone: 8, standardCartBase: 695, extendedCartBase: 825, ltlBase: 144, parcelMultiplier: 1.24, transitCart: '6–8 business days', transitParcel: '4–5 business days' },

  // Mid-Atlantic (070-199)
  { min: 70, max: 89, stateCode: 'NJ', stateName: 'New Jersey', corridorLabel: 'New Jersey & Garden State Corridor', zone: 7, standardCartBase: 675, extendedCartBase: 795, ltlBase: 138, parcelMultiplier: 1.22, transitCart: '5–8 business days', transitParcel: '3–5 business days' },
  { min: 5, max: 5, stateCode: 'NY', stateName: 'New York', corridorLabel: 'Long Island & New York Metro', zone: 7, standardCartBase: 685, extendedCartBase: 805, ltlBase: 140, parcelMultiplier: 1.22, transitCart: '5–8 business days', transitParcel: '3–5 business days' },
  { min: 100, max: 119, stateCode: 'NY', stateName: 'New York', corridorLabel: 'New York City & Long Island Metro', zone: 7, standardCartBase: 685, extendedCartBase: 805, ltlBase: 142, parcelMultiplier: 1.22, transitCart: '5–8 business days', transitParcel: '3–5 business days' },
  { min: 120, max: 149, stateCode: 'NY', stateName: 'New York', corridorLabel: 'Upstate & Western New York', zone: 7, standardCartBase: 665, extendedCartBase: 785, ltlBase: 138, parcelMultiplier: 1.20, transitCart: '5–8 business days', transitParcel: '3–5 business days' },
  { min: 150, max: 196, stateCode: 'PA', stateName: 'Pennsylvania', corridorLabel: 'Pennsylvania Turnpike Corridor', zone: 7, standardCartBase: 640, extendedCartBase: 760, ltlBase: 134, parcelMultiplier: 1.18, transitCart: '5–7 business days', transitParcel: '3–5 business days' },
  { min: 197, max: 199, stateCode: 'DE', stateName: 'Delaware', corridorLabel: 'Delaware & Delmarva Corridor', zone: 7, standardCartBase: 650, extendedCartBase: 770, ltlBase: 136, parcelMultiplier: 1.19, transitCart: '5–8 business days', transitParcel: '3–5 business days' },

  // Mid-Atlantic South & Southeast Atlantic (200-299)
  { min: 200, max: 205, stateCode: 'DC', stateName: 'District of Columbia', corridorLabel: 'Washington DC Metro Corridor', zone: 7, standardCartBase: 645, extendedCartBase: 765, ltlBase: 135, parcelMultiplier: 1.18, transitCart: '5–7 business days', transitParcel: '3–5 business days' },
  { min: 206, max: 219, stateCode: 'MD', stateName: 'Maryland', corridorLabel: 'Maryland & Chesapeake Corridor', zone: 7, standardCartBase: 640, extendedCartBase: 760, ltlBase: 134, parcelMultiplier: 1.18, transitCart: '5–7 business days', transitParcel: '3–5 business days' },
  { min: 220, max: 246, stateCode: 'VA', stateName: 'Virginia', corridorLabel: 'Virginia & Piedmont Corridor', zone: 6, standardCartBase: 615, extendedCartBase: 725, ltlBase: 128, parcelMultiplier: 1.16, transitCart: '5–7 business days', transitParcel: '3–4 business days' },
  { min: 247, max: 268, stateCode: 'WV', stateName: 'West Virginia', corridorLabel: 'West Virginia Mountain Corridor', zone: 6, standardCartBase: 625, extendedCartBase: 735, ltlBase: 130, parcelMultiplier: 1.17, transitCart: '5–8 business days', transitParcel: '3–5 business days' },
  { min: 270, max: 289, stateCode: 'NC', stateName: 'North Carolina', corridorLabel: 'North Carolina & Coastal Carolinas', zone: 6, standardCartBase: 595, extendedCartBase: 705, ltlBase: 124, parcelMultiplier: 1.14, transitCart: '4–7 business days', transitParcel: '3–4 business days' },
  { min: 290, max: 299, stateCode: 'SC', stateName: 'South Carolina', corridorLabel: 'South Carolina Lowcountry & Midlands', zone: 6, standardCartBase: 585, extendedCartBase: 695, ltlBase: 122, parcelMultiplier: 1.14, transitCart: '4–7 business days', transitParcel: '3–4 business days' },

  // Deep South & Florida (300-399)
  { min: 300, max: 319, stateCode: 'GA', stateName: 'Georgia', corridorLabel: 'Georgia & Metro Atlanta Hub', zone: 5, standardCartBase: 565, extendedCartBase: 665, ltlBase: 118, parcelMultiplier: 1.12, transitCart: '4–6 business days', transitParcel: '3–4 business days' },
  { min: 398, max: 399, stateCode: 'GA', stateName: 'Georgia', corridorLabel: 'South Georgia Corridor', zone: 5, standardCartBase: 575, extendedCartBase: 675, ltlBase: 120, parcelMultiplier: 1.12, transitCart: '4–6 business days', transitParcel: '3–4 business days' },
  { min: 320, max: 329, stateCode: 'FL', stateName: 'Florida', corridorLabel: 'North & Central Florida Corridor', zone: 6, standardCartBase: 585, extendedCartBase: 690, ltlBase: 122, parcelMultiplier: 1.14, transitCart: '4–7 business days', transitParcel: '3–4 business days' },
  { min: 330, max: 334, stateCode: 'FL', stateName: 'Florida', corridorLabel: 'South Florida & Miami-Dade Corridor', zone: 6, standardCartBase: 625, extendedCartBase: 735, ltlBase: 130, parcelMultiplier: 1.16, transitCart: '5–7 business days', transitParcel: '3–5 business days' },
  { min: 335, max: 349, stateCode: 'FL', stateName: 'Florida', corridorLabel: 'Gulf Coast, Tampa & Naples Florida', zone: 6, standardCartBase: 605, extendedCartBase: 715, ltlBase: 126, parcelMultiplier: 1.15, transitCart: '4–7 business days', transitParcel: '3–4 business days' },
  { min: 350, max: 369, stateCode: 'AL', stateName: 'Alabama', corridorLabel: 'Alabama & Gulf Corridor', zone: 5, standardCartBase: 555, extendedCartBase: 655, ltlBase: 116, parcelMultiplier: 1.10, transitCart: '4–6 business days', transitParcel: '3–4 business days' },
  { min: 370, max: 385, stateCode: 'TN', stateName: 'Tennessee', corridorLabel: 'Tennessee & Nashville I-40 Corridor', zone: 5, standardCartBase: 560, extendedCartBase: 660, ltlBase: 118, parcelMultiplier: 1.11, transitCart: '4–6 business days', transitParcel: '3–4 business days' },
  { min: 386, max: 397, stateCode: 'MS', stateName: 'Mississippi', corridorLabel: 'Mississippi Delta & Coast', zone: 5, standardCartBase: 545, extendedCartBase: 645, ltlBase: 114, parcelMultiplier: 1.09, transitCart: '4–6 business days', transitParcel: '3–4 business days' },

  // Great Lakes & Ohio Valley (400-499)
  { min: 400, max: 427, stateCode: 'KY', stateName: 'Kentucky', corridorLabel: 'Kentucky Bluegrass Corridor', zone: 6, standardCartBase: 585, extendedCartBase: 695, ltlBase: 122, parcelMultiplier: 1.13, transitCart: '4–7 business days', transitParcel: '3–4 business days' },
  { min: 430, max: 459, stateCode: 'OH', stateName: 'Ohio', corridorLabel: 'Ohio & Lake Erie Corridor', zone: 6, standardCartBase: 605, extendedCartBase: 715, ltlBase: 126, parcelMultiplier: 1.15, transitCart: '5–7 business days', transitParcel: '3–5 business days' },
  { min: 460, max: 479, stateCode: 'IN', stateName: 'Indiana', corridorLabel: 'Indiana & Indianapolis Hub', zone: 6, standardCartBase: 585, extendedCartBase: 695, ltlBase: 122, parcelMultiplier: 1.13, transitCart: '4–7 business days', transitParcel: '3–4 business days' },
  { min: 480, max: 499, stateCode: 'MI', stateName: 'Michigan', corridorLabel: 'Michigan & Great Lakes Corridor', zone: 6, standardCartBase: 625, extendedCartBase: 740, ltlBase: 130, parcelMultiplier: 1.16, transitCart: '5–8 business days', transitParcel: '3–5 business days' },

  // Upper Midwest & Northern Plains (500-599)
  { min: 500, max: 528, stateCode: 'IA', stateName: 'Iowa', corridorLabel: 'Iowa & I-80 Corridor', zone: 5, standardCartBase: 565, extendedCartBase: 675, ltlBase: 118, parcelMultiplier: 1.11, transitCart: '4–6 business days', transitParcel: '3–4 business days' },
  { min: 530, max: 549, stateCode: 'WI', stateName: 'Wisconsin', corridorLabel: 'Wisconsin & Lake Michigan Corridor', zone: 6, standardCartBase: 605, extendedCartBase: 715, ltlBase: 126, parcelMultiplier: 1.15, transitCart: '5–7 business days', transitParcel: '3–5 business days' },
  { min: 550, max: 567, stateCode: 'MN', stateName: 'Minnesota', corridorLabel: 'Minnesota & Twin Cities Corridor', zone: 6, standardCartBase: 615, extendedCartBase: 725, ltlBase: 128, parcelMultiplier: 1.16, transitCart: '5–7 business days', transitParcel: '3–5 business days' },
  { min: 570, max: 577, stateCode: 'SD', stateName: 'South Dakota', corridorLabel: 'South Dakota Plains Corridor', zone: 5, standardCartBase: 575, extendedCartBase: 685, ltlBase: 122, parcelMultiplier: 1.13, transitCart: '4–7 business days', transitParcel: '3–5 business days' },
  { min: 580, max: 588, stateCode: 'ND', stateName: 'North Dakota', corridorLabel: 'North Dakota Northern Plains', zone: 6, standardCartBase: 620, extendedCartBase: 735, ltlBase: 132, parcelMultiplier: 1.17, transitCart: '5–8 business days', transitParcel: '4–5 business days' },
  { min: 590, max: 599, stateCode: 'MT', stateName: 'Montana', corridorLabel: 'Montana Big Sky Freight Corridor', zone: 5, standardCartBase: 565, extendedCartBase: 675, ltlBase: 124, parcelMultiplier: 1.14, transitCart: '4–7 business days', transitParcel: '3–5 business days' },

  // Central Plains (600-699)
  { min: 600, max: 629, stateCode: 'IL', stateName: 'Illinois', corridorLabel: 'Illinois & Chicagoland Corridor', zone: 6, standardCartBase: 580, extendedCartBase: 690, ltlBase: 120, parcelMultiplier: 1.12, transitCart: '4–7 business days', transitParcel: '3–4 business days' },
  { min: 630, max: 658, stateCode: 'MO', stateName: 'Missouri', corridorLabel: 'Missouri & Ozarks Corridor', zone: 5, standardCartBase: 550, extendedCartBase: 655, ltlBase: 116, parcelMultiplier: 1.10, transitCart: '4–6 business days', transitParcel: '3–4 business days' },
  { min: 660, max: 679, stateCode: 'KS', stateName: 'Kansas', corridorLabel: 'Kansas & Heartland I-70 Corridor', zone: 5, standardCartBase: 535, extendedCartBase: 635, ltlBase: 112, parcelMultiplier: 1.08, transitCart: '4–6 business days', transitParcel: '2–4 business days' },
  { min: 680, max: 693, stateCode: 'NE', stateName: 'Nebraska', corridorLabel: 'Nebraska & Omaha Corridor', zone: 5, standardCartBase: 545, extendedCartBase: 645, ltlBase: 115, parcelMultiplier: 1.09, transitCart: '4–6 business days', transitParcel: '3–4 business days' },

  // South Central (700-799)
  { min: 700, max: 714, stateCode: 'LA', stateName: 'Louisiana', corridorLabel: 'Louisiana & Gulf Coast Corridor', zone: 5, standardCartBase: 535, extendedCartBase: 635, ltlBase: 112, parcelMultiplier: 1.08, transitCart: '4–6 business days', transitParcel: '3–4 business days' },
  { min: 716, max: 729, stateCode: 'AR', stateName: 'Arkansas', corridorLabel: 'Arkansas & Mid-South Corridor', zone: 5, standardCartBase: 530, extendedCartBase: 630, ltlBase: 112, parcelMultiplier: 1.08, transitCart: '4–6 business days', transitParcel: '3–4 business days' },
  { min: 730, max: 749, stateCode: 'OK', stateName: 'Oklahoma', corridorLabel: 'Oklahoma & I-40 Corridor', zone: 4, standardCartBase: 510, extendedCartBase: 610, ltlBase: 108, parcelMultiplier: 1.06, transitCart: '3–6 business days', transitParcel: '2–4 business days' },
  { min: 750, max: 769, stateCode: 'TX', stateName: 'Texas', corridorLabel: 'North Texas & Dallas-Fort Worth Hub', zone: 4, standardCartBase: 505, extendedCartBase: 605, ltlBase: 108, parcelMultiplier: 1.05, transitCart: '3–5 business days', transitParcel: '2–4 business days' },
  { min: 770, max: 779, stateCode: 'TX', stateName: 'Texas', corridorLabel: 'Houston & Texas Gulf Coast', zone: 4, standardCartBase: 520, extendedCartBase: 620, ltlBase: 110, parcelMultiplier: 1.06, transitCart: '3–6 business days', transitParcel: '2–4 business days' },
  { min: 780, max: 789, stateCode: 'TX', stateName: 'Texas', corridorLabel: 'Austin, San Antonio & Hill Country', zone: 4, standardCartBase: 500, extendedCartBase: 595, ltlBase: 106, parcelMultiplier: 1.05, transitCart: '3–5 business days', transitParcel: '2–4 business days' },
  { min: 790, max: 799, stateCode: 'TX', stateName: 'Texas', corridorLabel: 'West Texas & El Paso Corridor', zone: 3, standardCartBase: 465, extendedCartBase: 555, ltlBase: 100, parcelMultiplier: 1.02, transitCart: '2–5 business days', transitParcel: '2–3 business days' },
  { min: 885, max: 885, stateCode: 'TX', stateName: 'Texas', corridorLabel: 'El Paso West Texas Corridor', zone: 3, standardCartBase: 465, extendedCartBase: 555, ltlBase: 100, parcelMultiplier: 1.02, transitCart: '2–5 business days', transitParcel: '2–3 business days' },

  // Mountain West (800-898)
  { min: 800, max: 816, stateCode: 'CO', stateName: 'Colorado', corridorLabel: 'Colorado Front Range & Rockies', zone: 4, standardCartBase: 475, extendedCartBase: 565, ltlBase: 102, parcelMultiplier: 1.03, transitCart: '3–5 business days', transitParcel: '2–3 business days' },
  { min: 820, max: 831, stateCode: 'WY', stateName: 'Wyoming', corridorLabel: 'Wyoming Mountain Corridor', zone: 4, standardCartBase: 495, extendedCartBase: 590, ltlBase: 108, parcelMultiplier: 1.05, transitCart: '3–6 business days', transitParcel: '3–4 business days' },
  { min: 832, max: 838, stateCode: 'ID', stateName: 'Idaho', corridorLabel: 'Idaho & Boise Treasure Valley', zone: 4, standardCartBase: 475, extendedCartBase: 565, ltlBase: 104, parcelMultiplier: 1.03, transitCart: '3–5 business days', transitParcel: '2–4 business days' },
  { min: 840, max: 847, stateCode: 'UT', stateName: 'Utah', corridorLabel: 'Utah & Salt Lake Corridor', zone: 3, standardCartBase: 435, extendedCartBase: 520, ltlBase: 96, parcelMultiplier: 0.99, transitCart: '2–4 business days', transitParcel: '2–3 business days' },
  { min: 850, max: 865, stateCode: 'AZ', stateName: 'Arizona', corridorLabel: 'Arizona & Scottsdale / Phoenix Corridor', zone: 2, standardCartBase: 395, extendedCartBase: 475, ltlBase: 90, parcelMultiplier: 0.96, transitCart: '2–4 business days', transitParcel: '1–3 business days' },
  { min: 870, max: 884, stateCode: 'NM', stateName: 'New Mexico', corridorLabel: 'New Mexico & Albuquerque I-40 Corridor', zone: 3, standardCartBase: 445, extendedCartBase: 530, ltlBase: 98, parcelMultiplier: 1.00, transitCart: '2–5 business days', transitParcel: '2–3 business days' },
  { min: 889, max: 898, stateCode: 'NV', stateName: 'Nevada', corridorLabel: 'Nevada & Las Vegas / Reno Corridor', zone: 2, standardCartBase: 385, extendedCartBase: 465, ltlBase: 88, parcelMultiplier: 0.95, transitCart: '1–3 business days', transitParcel: '1–3 business days' },

  // West Coast, Hawaii & Alaska (900-999)
  { min: 900, max: 928, stateCode: 'CA', stateName: 'California', corridorLabel: 'Southern California Local Hub', zone: 1, standardCartBase: 345, extendedCartBase: 415, ltlBase: 82, parcelMultiplier: 0.90, transitCart: '1–3 business days', transitParcel: '1–2 business days' },
  { min: 930, max: 938, stateCode: 'CA', stateName: 'California', corridorLabel: 'Central Coast & Central Valley CA', zone: 2, standardCartBase: 385, extendedCartBase: 460, ltlBase: 86, parcelMultiplier: 0.94, transitCart: '2–3 business days', transitParcel: '1–3 business days' },
  { min: 939, max: 961, stateCode: 'CA', stateName: 'California', corridorLabel: 'Northern California & Bay Area Corridor', zone: 2, standardCartBase: 415, extendedCartBase: 495, ltlBase: 92, parcelMultiplier: 0.96, transitCart: '2–4 business days', transitParcel: '2–3 business days' },
  { min: 967, max: 968, stateCode: 'HI', stateName: 'Hawaii', corridorLabel: 'Hawaii Port-to-Door Ocean Freight', zone: 9, standardCartBase: 415, extendedCartBase: 495, ltlBase: 110, parcelMultiplier: 1.32, transitCart: '10–15 business days', transitParcel: '5–8 business days', isNonContiguous: true, oceanSurchargeCart: 830, oceanSurchargeLtl: 155, oceanSurchargeParcel: 40 },
  { min: 970, max: 979, stateCode: 'OR', stateName: 'Oregon', corridorLabel: 'Oregon & Willamette I-5 Corridor', zone: 3, standardCartBase: 475, extendedCartBase: 565, ltlBase: 102, parcelMultiplier: 1.02, transitCart: '3–5 business days', transitParcel: '2–4 business days' },
  { min: 980, max: 994, stateCode: 'WA', stateName: 'Washington', corridorLabel: 'Washington & Puget Sound I-5 Corridor', zone: 4, standardCartBase: 515, extendedCartBase: 615, ltlBase: 108, parcelMultiplier: 1.05, transitCart: '3–5 business days', transitParcel: '2–4 business days' },
  { min: 995, max: 999, stateCode: 'AK', stateName: 'Alaska', corridorLabel: 'Alaska Port-to-Door Ocean Freight', zone: 9, standardCartBase: 515, extendedCartBase: 615, ltlBase: 120, parcelMultiplier: 1.38, transitCart: '11–16 business days', transitParcel: '5–9 business days', isNonContiguous: true, oceanSurchargeCart: 880, oceanSurchargeLtl: 175, oceanSurchargeParcel: 45 },
];

const DEFAULT_FALLBACK_LOCATION: UsZipLocation = {
  stateCode: 'TX',
  stateName: 'United States',
  corridorLabel: 'Continental US Standard Freight Zone',
  zone: 5,
  standardCartBase: 545,
  extendedCartBase: 645,
  ltlBase: 115,
  parcelMultiplier: 1.1,
  transitCart: '4–7 business days',
  transitParcel: '3–4 business days',
  isNonContiguous: false,
  oceanSurchargeCart: 0,
  oceanSurchargeLtl: 0,
  oceanSurchargeParcel: 0,
};

export function normalizeUsZip(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 5);
}

export function isValidUsZip(raw: string): boolean {
  const zip = normalizeUsZip(raw);
  if (!/^\d{5}$/.test(zip)) return false;
  const prefix = Number(zip.slice(0, 3));
  return prefix >= 5 && prefix <= 999;
}

export function lookupUsZipLocation(rawZip: string): UsZipLocation | null {
  const zip = normalizeUsZip(rawZip);
  if (!isValidUsZip(zip)) return null;

  const prefix = Number(zip.slice(0, 3));
  const match = ZIP_PREFIX_RULES.find((r) => prefix >= r.min && prefix <= r.max);
  if (!match) {
    return DEFAULT_FALLBACK_LOCATION;
  }

  return {
    stateCode: match.stateCode,
    stateName: match.stateName,
    corridorLabel: match.corridorLabel,
    zone: match.zone,
    standardCartBase: match.standardCartBase,
    extendedCartBase: match.extendedCartBase,
    ltlBase: match.ltlBase,
    parcelMultiplier: match.parcelMultiplier,
    transitCart: match.transitCart,
    transitParcel: match.transitParcel,
    isNonContiguous: Boolean(match.isNonContiguous),
    oceanSurchargeCart: match.oceanSurchargeCart || 0,
    oceanSurchargeLtl: match.oceanSurchargeLtl || 0,
    oceanSurchargeParcel: match.oceanSurchargeParcel || 0,
  };
}

function estimateProductWeight(product: { seats: number | null; power: string | null; productType: 'vehicle' | 'accessory' | 'caddy'; specs: Record<string, string> | null; caddyType: string | null }): number {
  if (product.specs?.Weight) {
    const parsed = parseInt(product.specs.Weight, 10);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  if (product.productType === 'accessory') return 15;
  if (product.productType === 'caddy') {
    switch (product.caddyType) {
      case 'push': return 18;
      case 'electric': return 28;
      case 'remote': return 35;
      case 'converter': return 15;
      case 'autonomous': return 55;
      default: return 25;
    }
  }
  const seatCount = product.seats ?? 4;
  const baseWeight = product.power === 'Gas' ? 950 : 850;
  if (seatCount <= 2) return baseWeight - 150;
  if (seatCount <= 4) return baseWeight;
  if (seatCount <= 6) return baseWeight + 200;
  return baseWeight + 400;
}

function selectCarrierTier(weightLbs: number, isVehicle: boolean): { tier: string; label: string } {
  if (isVehicle) {
    if (weightLbs > 1000) return { tier: 'extended', label: 'Enclosed Auto Carrier (Oversized)' };
    return { tier: 'standard', label: 'Enclosed Auto Carrier' };
  }
  if (weightLbs > 150) return { tier: 'ltl', label: 'LTL Freight Pallet' };
  return { tier: 'parcel', label: 'Ground Parcel (FedEx/UPS)' };
}

function calculateLineCost(
  weightLbs: number,
  tier: string,
  quantity: number,
  loc: UsZipLocation
): number {
  switch (tier) {
    case 'standard':
      return loc.standardCartBase * quantity;
    case 'extended':
      return loc.extendedCartBase * quantity;
    case 'ltl':
      return loc.ltlBase * quantity;
    case 'parcel': {
      const perLb = 0.65 * loc.parcelMultiplier;
      const base = 8.95;
      return Math.round((base + weightLbs * perLb) * quantity * 100) / 100;
    }
    default:
      return 0;
  }
}

function getOceanSurcharge(tier: string, quantity: number, loc: UsZipLocation): number {
  if (!loc.isNonContiguous) return 0;
  switch (tier) {
    case 'standard':
    case 'extended':
      return loc.oceanSurchargeCart * quantity;
    case 'ltl':
      return loc.oceanSurchargeLtl * quantity;
    case 'parcel':
      return loc.oceanSurchargeParcel * quantity;
    default:
      return 0;
  }
}

export function calculateShipping(items: ShippingCartItem[], rawZip: string): ShippingQuote {
  const zip = normalizeUsZip(rawZip);
  const location = lookupUsZipLocation(zip);
  const validZip = location !== null;
  const loc = location || DEFAULT_FALLBACK_LOCATION;

  const products = getAllProducts();
  const breakdown: ShippingLineBreakdown[] = [];
  let totalWeightLbs = 0;
  let rawTotal = 0;
  let vehicleCount = 0;
  let hasParcel = false;
  let hasFreight = false;

  for (const entry of items) {
    const product = products.find((p) => p.id === entry.productId);
    if (!product || entry.quantity <= 0) continue;

    const isVehicle = product.productType === 'vehicle';
    const weightLbs = estimateProductWeight(product);
    const lineWeight = weightLbs * entry.quantity;
    const { tier, label } = selectCarrierTier(weightLbs, isVehicle);

    let lineCost = calculateLineCost(weightLbs, tier, entry.quantity, loc);
    lineCost += getOceanSurcharge(tier, entry.quantity, loc);

    if (isVehicle) vehicleCount += entry.quantity;
    if (tier === 'parcel') hasParcel = true;
    else hasFreight = true;

    totalWeightLbs += lineWeight;
    rawTotal += lineCost;

    breakdown.push({
      productId: product.id,
      name: product.name,
      quantity: entry.quantity,
      weightLbs: lineWeight,
      carrierTier: label,
      cost: Math.round(lineCost),
    });
  }

  let bundleSavings = 0;
  if (hasParcel && hasFreight) {
    bundleSavings = Math.round(rawTotal * 0.05);
  }

  let multiCartSavings = 0;
  if (vehicleCount >= 2) {
    multiCartSavings = Math.round(rawTotal * 0.08 * Math.min(vehicleCount - 1, 3));
  }

  const totalShipping = Math.max(0, Math.round(rawTotal - bundleSavings - multiCartSavings));

  const transitLabel = hasFreight ? loc.transitCart : loc.transitParcel;
  let carrierSummary = '';
  if (hasFreight && hasParcel) carrierSummary = 'Enclosed auto carrier + ground parcel';
  else if (hasFreight) carrierSummary = 'Insured enclosed auto carrier freight';
  else carrierSummary = 'Ground parcel (FedEx/UPS)';
  if (loc.isNonContiguous) carrierSummary += ' + ocean freight';

  return {
    validZip,
    zip,
    stateCode: validZip ? loc.stateCode : '',
    stateName: validZip ? loc.stateName : '',
    regionLabel: validZip ? `${loc.stateName} · ${loc.corridorLabel}` : loc.corridorLabel,
    zone: loc.zone,
    isNonContiguous: loc.isNonContiguous,
    totalWeightLbs,
    totalShipping,
    bundleSavings,
    multiCartSavings,
    estimatedTransit: transitLabel,
    carrierSummary,
    breakdown,
  };
}
