'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Check,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { BRANDS, PRODUCTS } from '@/lib/products';
import { BLOG_POSTS } from '@/lib/blog';
import { STORE_FAQS } from '@/lib/faqs';
import { calculateShipping, normalizeUsZip } from '@/lib/shipping';
import { money } from '@/lib/order';
import { SITE } from '@/lib/site';
import { waGeneralChatLink } from '@/lib/whatsapp';
import ProductCard from './ProductCard';
import HeroVideoShowcase from './HeroVideoShowcase';
import FaqAccordion from './FaqAccordion';
import TrustpilotReviewSlider from './TrustpilotReviewSlider';

const COLLECTION_TABS = [
  { id: 'all', label: 'All Flagships' },
  { id: 'street-legal-lsv', label: 'Street-Legal LSV' },
  { id: 'lifted-off-road', label: 'Lifted & Trail' },
  { id: 'electric-golf-carts', label: 'Electric Cruisers' },
  { id: 'gas-golf-carts', label: 'Gas EFI' },
] as const;

const LIFESTYLE_COLLECTIONS = [
  {
    href: '/shop/street-legal-lsv/',
    kicker: 'FMVSS 500 · 17-Digit VIN',
    title: 'Street-Legal LSVs',
    description: 'DOT windshields, 3-point seatbelts & 25 mph neighborhood road compliance.',
    image: '/images/editorial-resort-six.jpg',
    alt: 'Pearl-white 6-passenger street-legal electric golf cart beside a coastal cedar clubhouse',
  },
  {
    href: '/shop/lifted-off-road/',
    kicker: 'Factory Suspension · All-Terrain',
    title: 'Lifted & Estate Trail',
    description: 'Elevated clearance, brush guards & high-torque brushless AC drivetrains.',
    image: '/images/editorial-lifted-trail.jpg',
    alt: 'Lifted matte-bronze electric golf cart parked on a cypress-lined gravel estate drive',
  },
  {
    href: '/shop/electric-golf-carts/',
    kicker: 'LiFePO4 · 40–50 Mile Range',
    title: 'Electric Lithium Cruisers',
    description: 'Zero-maintenance lithium packs with fast 110V household garage charging.',
    image: '/images/hero-coastal-cruise.jpg',
    alt: 'Electric lithium golf cart cruising along a scenic twilight coastal bluff road',
  },
];

const DELIVERY_STEPS = [
  {
    step: '01',
    title: 'Instant ZIP Freight & Order',
    summary:
      'Enter your 5-digit US postcode at checkout to lock in published carrier zone pricing with zero hidden terminal fees.',
    image: '/images/editorial-delivery-carrier.jpg',
    imageAlt: 'Electric golf cart delivered to a travertine residential driveway at golden hour',
    caption: 'Published US carrier zone pricing calculated before you submit',
    checks: [
      'Auto-calculated freight by wheelbase, weight & US ZIP zone',
      'Choice of Email or WhatsApp checkout with instant order receipt',
      'Bank Transfer, Zelle, Apple Pay, Cash App, Chime, Pay in 4, or Crypto (10% off)',
    ],
  },
  {
    step: '02',
    title: '24-Point Bench Inspection',
    summary:
      'Every vehicle passes mechanical, electrical, and DOT lighting checks in our prep bay before loading.',
    image: '/images/craftsmanship-detail.jpg',
    imageAlt: 'Diamond-stitched saddle-tan cabin and digital touchscreen dashboard during inspection',
    caption: 'Cabin finish, lithium BMS health & DOT lighting verified before dispatch',
    checks: [
      'Hydraulic disc/drum brake balance & parking brake verification',
      'Lithium BMS cell health check and 100% charge verification',
      'DOT windshield, turn signals, mirrors, horn & lug-nut torque audit',
    ],
  },
  {
    step: '03',
    title: 'Insured Carrier Dispatch',
    summary:
      'Loaded onto open or enclosed auto-carrier trailers with direct driver coordination across all contiguous states.',
    image: '/images/hero-coastal-cruise.jpg',
    imageAlt: 'Electric golf cart with illuminated LED lighting on a twilight coastal boulevard',
    caption: 'Full-value transit insurance with 24-hour advance carrier scheduling',
    checks: [
      'Full-value transit insurance across contiguous US routes',
      '24-hour advance delivery window call directly from the carrier',
      'Bundled accessory kits ride alongside your cart at 50% off parcel freight',
    ],
  },
  {
    step: '04',
    title: 'Driveway Roll-Off Ready',
    summary:
      'Your cart arrives detailed, charged, and ready to drive straight into your garage — complete with onboard charger and keys.',
    image: '/images/hero-porchlight-cart.jpg',
    imageAlt: 'Matte forest-green golf cart parked ready to drive on a sunlit home driveway',
    caption: 'Charged, detailed & accompanied by MSO / VIN packet for LSV registration',
    checks: [
      'Walk-around inspection at drop-off with onboard charger & keys',
      '17-digit MSO / VIN documentation packet for LSV-equipped models',
      'Direct post-delivery support via phone or WhatsApp desk',
    ],
  },
];

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function HomeShowcaseClient() {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<(typeof COLLECTION_TABS)[number]['id']>('all');
  const [previewZip, setPreviewZip] = useState('');
  const [activeStep, setActiveStep] = useState(0);

  const vehicles = useMemo(
    () => PRODUCTS.filter((p) => p.specs.drivetrain !== 'Accessory'),
    []
  );

  const visibleCarts = useMemo(() => {
    if (activeTab === 'all') return vehicles.slice(0, 8);
    if (activeTab === 'street-legal-lsv') {
      return vehicles.filter((p) => p.specs.streetLegalLsv);
    }
    return vehicles.filter((p) => p.categorySlug === activeTab);
  }, [activeTab, vehicles]);

  // Live preview of standard 4-seater freight rate for the visitor's US ZIP
  const zipPreviewQuote = useMemo(() => {
    return calculateShipping([{ productId: vehicles[0].id, quantity: 1 }], previewZip);
  }, [previewZip, vehicles]);

  const currentDeliveryStep = DELIVERY_STEPS[activeStep];
  const marqueeBrands = useMemo(() => [...BRANDS, ...BRANDS, ...BRANDS], []);

  return (
    <>
      {/* SECTION 1: Full-Bleed Animated Video Hero + Architectural Logistics Strip */}
      <HeroVideoShowcase />

      <section
        aria-label="Freight estimator and order highlights"
        className="border-b border-[#E5E3DB] bg-white"
      >
        <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Interactive Instant US ZIP Freight Estimator */}
            <div className="rounded-xl border border-[#DFDDD4] bg-[#FAFAF7] p-4 transition-colors hover:border-[#1B4332]/40">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#161B18]">
                  Instant US Freight Check
                </span>
                <Truck className="h-4 w-4 text-[#1B4332]" />
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={previewZip}
                  onChange={(e) => setPreviewZip(normalizeUsZip(e.target.value))}
                  placeholder="Enter 5-digit ZIP"
                  aria-label="Preview US freight rate by ZIP code"
                  className="w-full rounded-md border border-[#D5D2C8] bg-white px-3 py-2 font-mono text-xs text-[#161B18] transition-colors focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div className="mt-2 min-h-[2.2rem] text-[11px] leading-snug text-[#525C55] tabular-nums">
                <AnimatePresence mode="wait">
                  {zipPreviewQuote.validZip ? (
                    <motion.span
                      key={zipPreviewQuote.zone}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="block font-medium text-[#1B4332]"
                    >
                      Zone {zipPreviewQuote.zone}: est. {money(zipPreviewQuote.totalShipping)} (
                      {zipPreviewQuote.estimatedTransit})
                    </motion.span>
                  ) : (
                    <motion.span
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="block"
                    >
                      Published rates auto-calculated by wheelbase, weight &amp; ZIP.
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-transparent p-3 transition-colors hover:border-[#E5E3DB] hover:bg-[#FAFAF7]">
              <div>
                <div className="text-xs font-semibold text-[#161B18]">Pay in 4 Financing</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525C55]">
                  Split eligible golf carts or lithium upgrade kits into 4 equal installments with
                  25% due today.
                </p>
              </div>
              <Link
                href="/financing/"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1B4332] hover:underline"
              >
                <span>Calculate payments</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-transparent p-3 transition-colors hover:border-[#E5E3DB] hover:bg-[#FAFAF7]">
              <div>
                <div className="text-xs font-semibold text-[#161B18]">10% Crypto Discount</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525C55]">
                  Automatic 10% reduction on cart subtotal when settling via BTC, ETH, USDT, or
                  USDC at checkout.
                </p>
              </div>
              <span className="mt-3 font-mono text-[11px] font-medium text-[#9A651D]">
                Applied live at checkout
              </span>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-transparent p-3 transition-colors hover:border-[#E5E3DB] hover:bg-[#FAFAF7]">
              <div>
                <div className="text-xs font-semibold text-[#161B18]">Direct Dispatch Desk</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#525C55]">
                  Order via email or WhatsApp at{' '}
                  <a
                    href={SITE.contact.phoneHref}
                    className="font-medium text-[#161B18] hover:text-[#1B4332]"
                  >
                    {SITE.contact.phoneDisplay}
                  </a>{' '}
                  with verified tap-to-copy payment sheets.
                </p>
              </div>
              <a
                href={waGeneralChatLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1B4332] hover:underline"
              >
                <span>Message on WhatsApp</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Featured Collection (8 Carts · 4/4 Format) + Manufacturer Marquee + Lifestyle Triptych */}
      <section className="bg-[#FAFAF7]">
        <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:py-20">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
          >
            <div>
              <p className="text-xs font-semibold text-[#1B4332]">In-Stock Showroom</p>
              <h2 className="font-display text-balance mt-1.5 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
                Featured Golf Carts For Sale
              </h2>
            </div>

            {/* Spring-animated Segmented Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter featured golf carts"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E0D6] bg-[#F1EFE9] p-1"
            >
              {COLLECTION_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active ? 'text-[#161B18]' : 'text-[#525C55] hover:text-[#161B18]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="home-collection-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-white shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Staggered 4/4 Product Grid (8 Flagship Vehicles) */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
              className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {visibleCarts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(index * 0.04, 0.24),
                    ease: EASE_OUT_EXPO,
                  }}
                >
                  <ProductCard product={product} priority={index < 4} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Smooth Infinite Manufacturer Marquee Ribbon */}
          <div className="mt-14 overflow-hidden border-y border-[#E5E3DB] py-5">
            <div className="animate-porchlight-marquee items-center gap-10">
              {marqueeBrands.map((brand, idx) => (
                <Link
                  key={`${brand.slug}-${idx}`}
                  href={`/shop/?brand=${brand.slug}`}
                  className="inline-flex items-center gap-10 text-sm font-medium text-[#525C55] transition-colors hover:text-[#1B4332] whitespace-nowrap"
                >
                  <span className="font-display text-base font-semibold tracking-tight text-[#161B18] hover:text-[#1B4332]">
                    {brand.name}
                  </span>
                  <span aria-hidden="true" className="text-[#C89446]">
                    ·
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Architectural 3-Panel Lifestyle Category Triptych */}
          <div className="mt-14">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-[#1B4332]">Shop by Driving Style</p>
                <h3 className="font-display mt-1 text-2xl font-semibold tracking-tight text-[#161B18]">
                  Built for Coastal Roads, Estates &amp; Neighborhoods
                </h3>
              </div>
              <Link
                href="/shop/parts-accessories/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Explore Lithium Kits &amp; Accessories</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {LIFESTYLE_COLLECTIONS.map((col, idx) => (
                <motion.div
                  key={col.href}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.07, ease: EASE_OUT_EXPO }}
                >
                  <Link
                    href={col.href}
                    className="group relative block aspect-[4/3] overflow-hidden rounded-xl border border-[#DFDDD4] bg-[#14261E]"
                  >
                    <Image
                      src={col.image}
                      alt={col.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      referrerPolicy="no-referrer"
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0B1C14]/90 via-[#0B1C14]/35 to-transparent transition-opacity duration-300 group-hover:from-[#0B1C14]/95"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <p className="font-mono text-[11px] font-medium text-[#E8C27A]">
                        {col.kicker}
                      </p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <h4 className="font-display text-xl font-semibold tracking-tight text-white">
                          {col.title}
                        </h4>
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/25 bg-white/10 backdrop-blur-xs transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[#E8C27A] group-hover:bg-[#E0B35C] group-hover:text-[#102119]">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#D4E0DA]">
                        {col.description}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2B: Trustpilot-Style Slider Revolution Customer Review Grid */}
      <TrustpilotReviewSlider />

      {/* SECTION 3: Deep Botanical Evergreen Craftsmanship & 4-Stage Delivery Studio */}
      <section className="relative overflow-hidden border-y border-[#1F3A2D] bg-[#0F241B] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#C89446]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-40 h-[380px] w-[380px] rounded-full bg-[#245942]/25 blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-[1200px] px-4 py-18 sm:px-6 lg:py-22">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
            className="max-w-2xl"
          >
            <p className="text-xs font-medium tracking-wide text-[#E8C27A]">
              Craftsmanship &amp; Nationwide Logistics
            </p>
            <h2 className="font-display text-balance mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Inspected Before Dispatch, Delivered Ready to Roll
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C2D1C9] sm:text-base">
              Every cart completes a 24-point mechanical, lithium BMS, and DOT lighting inspection
              before rolling onto an insured carrier bound for your driveway.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
            {/* Left: Dynamic Cross-Fading Photography Stage synced to active delivery stage */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/15 bg-[#0A1912]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentDeliveryStep.step}
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={currentDeliveryStep.image}
                      alt={currentDeliveryStep.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      referrerPolicy="no-referrer"
                      className="object-cover object-center"
                    />
                  </motion.div>
                </AnimatePresence>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#091711]/90 via-[#091711]/40 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="font-mono text-[11px] text-[#E8C27A] tabular-nums">
                    Stage {currentDeliveryStep.step} / 04
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-white/95">
                    {currentDeliveryStep.caption}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/compare/"
                  className="inline-flex items-center gap-2 rounded-md bg-[#E0B35C] px-4 py-2.5 text-xs font-semibold text-[#102119] transition-colors hover:bg-[#ECC578]"
                >
                  <Scale className="h-3.5 w-3.5" />
                  <span>Compare Up to 3 Carts</span>
                </Link>
                <Link
                  href="/financing/"
                  className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/8 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#E8C27A]/60 hover:bg-white/14"
                >
                  <Calculator className="h-3.5 w-3.5 text-[#E8C27A]" />
                  <span>Estimate Pay in 4</span>
                </Link>
              </div>
            </div>

            {/* Right: Interactive 4-Stage Walkthrough with Animated Progress Rail */}
            <div className="flex flex-col justify-between rounded-xl border border-white/12 bg-white/[0.04] p-6 backdrop-blur-xs sm:p-8 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-white">
                    From Order to Driveway — 4 Verified Stages
                  </span>
                  <ShieldCheck className="h-4 w-4 text-[#E8C27A]" />
                </div>

                {/* Animated Progress Rail */}
                <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/12">
                  <motion.div
                    animate={{ scaleX: (activeStep + 1) / DELIVERY_STEPS.length }}
                    transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                    className="h-full w-full origin-left bg-[#E8C27A]"
                  />
                </div>

                {/* Step Selector Grid */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {DELIVERY_STEPS.map((item, idx) => {
                    const active = idx === activeStep;
                    return (
                      <motion.button
                        key={item.step}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setActiveStep(idx)}
                        className={`rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#E8C27A] bg-white/12 text-white'
                            : 'border-white/12 bg-white/[0.03] text-[#C6D4CD] hover:border-white/28 hover:bg-white/[0.07]'
                        }`}
                      >
                        <div
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            active ? 'text-[#E8C27A]' : 'text-white/55'
                          }`}
                        >
                          {item.step}
                        </div>
                        <div className="mt-1 text-xs font-semibold leading-snug text-white">
                          {item.title}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Active Stage Details */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentDeliveryStep.step}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    className="mt-6 rounded-lg border border-white/12 bg-[#0B1B14]/75 p-5 sm:p-6"
                  >
                    <div className="font-mono text-xs font-medium text-[#E8C27A]">
                      Stage {currentDeliveryStep.step} of 04
                    </div>
                    <h3 className="font-display mt-1 text-xl font-semibold text-white">
                      {currentDeliveryStep.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#C6D4CD]">
                      {currentDeliveryStep.summary}
                    </p>

                    <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-xs text-[#E4ECE8] sm:text-sm">
                      {currentDeliveryStep.checks.map((chk, cIdx) => (
                        <motion.li
                          key={chk}
                          initial={prefersReducedMotion ? false : { opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.24, delay: cIdx * 0.05 }}
                          className="flex items-start gap-2.5"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E8C27A]" />
                          <span>{chk}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-5 text-xs text-[#B8C8C0]">
                <span>Questions about gate access, enclosed trailers, or LSV registration?</span>
                <Link
                  href="/contact/"
                  className="font-semibold text-[#E8C27A] hover:underline"
                >
                  Talk to our dispatch desk →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Editorial Buying Guides Journal & Direct Showroom Callout */}
      <section className="bg-[#F4F2EC]">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#1B4332]">Ownership Journal</p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight text-[#161B18] sm:text-3xl">
                LSV Laws, Lithium Math &amp; Freight Guides
              </h2>
            </div>
            <Link
              href="/blog/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Read all buyer guides</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {BLOG_POSTS.map((post, idx) => (
              <motion.article
                key={post.slug}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.42, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E0D6] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_-18px_rgba(16,36,27,0.2)]"
              >
                <div>
                  <Link
                    href={`/blog/${post.slug}/`}
                    className="relative block aspect-[16/10] overflow-hidden bg-[#EAE8E0]"
                  >
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      referrerPolicy="no-referrer"
                      className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                    />
                  </Link>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-[#525C55]">
                      <span className="font-semibold text-[#1B4332]">{post.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.readTime}</span>
                    </div>
                    <h3 className="font-display mt-2 text-lg font-semibold leading-snug text-[#161B18]">
                      <Link
                        href={`/blog/${post.slug}/`}
                        className="transition-colors hover:text-[#1B4332]"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#525C55]">
                      {post.excerpt}
                    </p>
                  </div>
                </div>
                <div className="border-t border-[#ECEAE3] px-5 py-3.5">
                  <Link
                    href={`/blog/${post.slug}/`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] transition-colors hover:text-[#102119]"
                  >
                    <span>Read guide</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Collapsible Frequently Asked Questions Section */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="mt-16 grid gap-8 border-t border-[#E2E0D6] pt-16 lg:grid-cols-12"
          >
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold text-[#1B4332]">Quick Answers</p>
              <h2 className="font-display text-balance mt-1.5 text-2xl font-semibold tracking-tight text-[#161B18] sm:text-3xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525C55]">
                Clear answers on US carrier freight zones, FMVSS 500 street-legal equipment,
                Pay in 4 installments, and our 10% cryptocurrency discount.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
                <Link
                  href="/faq/"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#1B4332] hover:underline"
                >
                  <span>Full FAQ page</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <span aria-hidden="true" className="text-[#C7C4B8]">
                  ·
                </span>
                <Link
                  href="/contact/"
                  className="font-semibold text-[#161B18] hover:text-[#1B4332] hover:underline"
                >
                  Ask a specialist
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={STORE_FAQS} defaultOpenIndex={0} />
            </div>
          </motion.div>

          {/* Grounded Architectural Showroom Concierge Strip */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="mt-14 flex flex-col gap-6 rounded-xl border border-[#DCDAD0] bg-white p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[#1B4332]">Need a Custom Build or Quote?</p>
              <h3 className="font-display mt-1 text-2xl font-semibold tracking-tight text-[#161B18]">
                Speak Directly With Our US Cart Specialists
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#525C55]">
                Confirm HOA gate clearance, compare lithium range specs, or request an enclosed
                carrier quote for your exact ZIP code.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={waGeneralChatLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-[#1B4332] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#143326] whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Sales Desk</span>
              </a>
              <a
                href={SITE.contact.phoneHref}
                className="inline-flex items-center gap-2 rounded-md border border-[#D5D2C8] bg-[#FAFAF7] px-5 py-3 text-xs font-semibold text-[#161B18] transition-colors hover:border-[#1B4332] hover:text-[#1B4332] whitespace-nowrap shrink-0"
              >
                <Phone className="h-4 w-4 text-[#1B4332]" />
                <span>{SITE.contact.phoneDisplay}</span>
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
