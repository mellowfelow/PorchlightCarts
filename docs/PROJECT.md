# Porchlight Carts — Project Architecture & Operations

- **Store Name**: Porchlight Carts
- **Domain Source of Truth**: `SITE.domain` in `lib/site.ts` (update one line + run `npm run gen`)
- **Primary Market**: United States (USD)
- **Top-Level Navigation**: Shop · Blog · Contact · Brands
- **Shop Taxonomy**: Type A (`Category > Subcategory > Product`)
- **Order Rules**:
  - Minimum order: `$200` USD
  - Freight & Parcel Shipping: Calculated live from 5-digit US ZIP zone, vehicle wheelbase/class, and weight (`lib/shipping.ts`)
  - Cryptocurrency Discount: Automatic `10%` off subtotal (`BTC / ETH / USDT / USDC`)
  - Financing: Pay in 4 (`/financing/`, 4 equal bi-weekly installments)
  - Active Payment Methods: Bank Transfer (ACH/Wire), Apple Pay, Chime, Zelle, Cash App, Crypto (10% off), Pay in 4
  - Maintenance Notice: Credit / Debit Card marked "Under maintenance" and disabled at checkout
- **Live Chat**: WhatsApp (`+1 626 686-4650`), Phone, Email + optional Tawk.to widget (`NEXT_PUBLIC_TAWK_PROPERTY_ID` & `NEXT_PUBLIC_TAWK_WIDGET_ID`)
- **Reply Portal (`/admin/`)**:
  - Enabled by default; passcode-gated via server-only `ADMIN_PASSCODE` (with one-time server-hashed first-run setup when unset in preview)
  - Storage: Upstash Redis (`lib/redis.ts` checks 5 standard credential prefix variants, with `/tmp` JSON fallback in local preview)
  - Email Transport: SMTP (`nodemailer`, default) or opt-in `resend`; light-mode HTML templates only (`lib/emailTemplates.ts`)
  - Customer Confirmation Email: Sent unconditionally on both Email and WhatsApp checkouts
