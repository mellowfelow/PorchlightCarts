'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Scale,
  Search,
} from 'lucide-react';

interface HeroSlide {
  id: number;
  code: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 0,
    code: '01',
    title: 'Coastal Driveway',
    caption: 'Street-legal 4- & 6-passenger lithium carts rolled straight off insured carriers',
    image: '/images/hero-porchlight-cart.jpg',
    alt: 'Matte forest-green street-legal electric golf cart parked on a travertine driveway at golden hour',
  },
  {
    id: 1,
    code: '02',
    title: 'Six-Seat Resort LSV',
    caption: 'FMVSS 500 DOT lighting, 25 mph top speed & forward-facing family cabins',
    image: '/images/editorial-resort-six.jpg',
    alt: 'Pearl-white 6-passenger street-legal electric golf cart parked beside a coastal cedar clubhouse',
  },
  {
    id: 2,
    code: '03',
    title: 'Lifted Estate & Trail',
    caption: 'Factory suspension lifts, all-terrain tires & high-torque brushless AC motors',
    image: '/images/editorial-lifted-trail.jpg',
    alt: 'Custom lifted matte-bronze electric golf cart on a sunlit cypress-lined estate gravel driveway',
  },
  {
    id: 3,
    code: '04',
    title: 'Marine Cabin Craft',
    caption: 'Diamond-stitched seats, flush digital dash displays & brushed metallic trim',
    image: '/images/craftsmanship-detail.jpg',
    alt: 'Saddle-tan diamond-stitched golf cart interior with touchscreen dashboard and brushed brass switches',
  },
];

const SLIDE_DURATION_MS = 6500;
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Full-bleed architectural hero showcase using crisp, rock-steady Next.js <Image>
 * photography with silky opacity crossfades (zero jitter, zero zoom-shake, zero wobble).
 */
export default function HeroVideoShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);

  // Clean auto-advance timer with calm 6.5s viewing cadence
  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [isPlaying, prefersReducedMotion, activeIndex]);

  function goToSlide(index: number) {
    setActiveIndex((index + SLIDES.length) % SLIDES.length);
  }

  const currentSlide = SLIDES[activeIndex];

  return (
    <section className="relative overflow-hidden bg-[#0D1F17] text-white">
      {/* Full-bleed rock-steady high-resolution photography stack (pure crossfade, zero dancing/zooming) */}
      <div className="absolute inset-0">
        {SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isCurrent ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                priority={idx === 0}
                quality={90}
                sizes="100vw"
                referrerPolicy="no-referrer"
                className="object-cover object-center"
              />
            </div>
          );
        })}

        {/* Directional contrast scrims — crisp text legibility on left, clean natural photography across full frame */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] bg-gradient-to-r from-[#091811]/86 via-[#0B1D15]/44 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] bg-gradient-to-t from-[#091811]/88 via-transparent to-[#091811]/20"
        />
      </div>

      {/* Foreground Hero Content + Clean Slide Controls */}
      <div className="relative z-10 mx-auto flex min-h-[82svh] max-w-[1200px] flex-col justify-between px-4 pb-8 pt-14 sm:px-6 lg:min-h-[740px] lg:pb-10 lg:pt-24">
        <div className="max-w-2xl">
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="text-xs font-medium tracking-wide text-[#E8C27A] sm:text-sm"
          >
            Nationwide US Delivery · Street-Legal LSV, Lifted Lithium &amp; EFI Gas
          </motion.p>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT_EXPO }}
            className="font-display text-balance mt-4 text-[clamp(2.4rem,4.5vw,4rem)] font-semibold leading-[1.05] tracking-tight text-white"
          >
            Golf Carts For Sale, Built for Your Driveway
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: EASE_OUT_EXPO }}
            className="mt-5 max-w-xl text-base leading-relaxed text-[#D8E2DC] sm:text-[17px]"
          >
            Street-legal Low-Speed Vehicles, factory-lifted lithium cruisers, and quiet EFI gas
            carts — bench-inspected across 24 checkpoints and rolled off insured carriers at your
            US ZIP code.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: EASE_OUT_EXPO }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              href="/shop/"
              className="inline-flex items-center gap-2 rounded-md bg-[#E0B35C] px-6 py-3.5 text-sm font-semibold text-[#102119] shadow-sm transition-colors hover:bg-[#ECC578] whitespace-nowrap shrink-0"
            >
              <span>Shop Golf Carts</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/compare/"
              className="inline-flex items-center gap-2 rounded-md border border-white/28 bg-white/10 px-5 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-colors hover:border-[#E8C27A]/70 hover:bg-white/16 whitespace-nowrap shrink-0"
            >
              <Scale className="h-4 w-4 text-[#E8C27A]" />
              <span>Compare Models</span>
            </Link>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.28 }}
            className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#C6D4CD]"
          >
            <Link
              href="/financing/"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#E8C27A]"
            >
              <Calculator className="h-3.5 w-3.5 text-[#E8C27A]" />
              <span>Pay in 4 Financing</span>
            </Link>
            <span aria-hidden="true" className="text-white/35">
              ·
            </span>
            <Link
              href="/search/"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#E8C27A]"
            >
              <Search className="h-3.5 w-3.5 text-[#E8C27A]" />
              <span>Search Inventory</span>
            </Link>
          </motion.div>
        </div>

        {/* Bottom 4-Scene Gallery Navigation Bar */}
        <div className="mt-12 border-t border-white/15 pt-5">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="font-mono text-[11px] tracking-wide text-[#E8C27A] tabular-nums">
                {currentSlide.code} / 04 · {currentSlide.title}
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentSlide.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-1 line-clamp-1 text-xs font-medium text-white/90 sm:text-sm"
                >
                  {currentSlide.caption}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => goToSlide(activeIndex - 1)}
                aria-label="Previous hero photo"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/25 bg-black/35 text-white backdrop-blur-md transition-colors hover:border-[#E8C27A]/70 hover:bg-black/55 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goToSlide(activeIndex + 1)}
                aria-label="Next hero photo"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/25 bg-black/35 text-white backdrop-blur-md transition-colors hover:border-[#E8C27A]/70 hover:bg-black/55 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={isPlaying ? 'Pause hero slideshow' : 'Play hero slideshow'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/25 bg-black/35 text-white backdrop-blur-md transition-colors hover:border-[#E8C27A]/70 hover:bg-black/55 cursor-pointer"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {/* 4-Scene Interactive Tabs with Smooth Progress Bar */}
          <div
            className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"
            role="tablist"
            aria-label="Hero showcase scenes"
          >
            {SLIDES.map((slide) => {
              const active = slide.id === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => goToSlide(slide.id)}
                  className="group flex flex-col gap-2 text-left cursor-pointer focus-visible:outline-none"
                >
                  <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-white/20">
                    {active ? (
                      <motion.div
                        key={`prog-${activeIndex}-${isPlaying ? 'play' : 'pause'}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={
                          isPlaying && !prefersReducedMotion
                            ? { duration: SLIDE_DURATION_MS / 1000, ease: 'linear' }
                            : { duration: 0.25 }
                        }
                        className="h-full w-full origin-left rounded-full bg-[#E8C27A]"
                      />
                    ) : (
                      <div className="h-full w-0 rounded-full bg-white/60 transition-all duration-300 group-hover:w-1/2" />
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`truncate font-medium transition-colors ${
                        active ? 'text-white' : 'text-white/65 group-hover:text-white/95'
                      }`}
                    >
                      {slide.code}. {slide.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
