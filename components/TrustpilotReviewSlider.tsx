'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CornerDownRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { CUSTOMER_REVIEWS, REVIEW_SUMMARY, type CustomerReview } from '@/lib/reviews';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const AUTOPLAY_MS = 6000;

/**
 * Exact Trustpilot rating palette per star tier:
 * 5★ #00B67A · 4★ #73CF11 · 3★ #FFCE00 · 2★ #FF8622 · 1★ #FF3722 · empty #DCDCE6
 */
function getTrustpilotColor(rating: number): string {
  if (rating >= 4.5) return '#00B67A';
  if (rating >= 3.5) return '#73CF11';
  if (rating >= 2.5) return '#FFCE00';
  if (rating >= 1.5) return '#FF8622';
  return '#FF3722';
}

function TrustpilotStarBox({
  fill = 'full',
  color = '#00B67A',
  size = 'md',
}: {
  fill: 'full' | 'half' | 'empty';
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim =
    size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-4.5 w-4.5' : 'h-5 w-5';
  const starDim =
    size === 'lg' ? 'h-4.5 w-4.5' : size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5';

  const bgStyle =
    fill === 'full'
      ? { backgroundColor: color }
      : fill === 'half'
      ? { background: `linear-gradient(90deg, ${color} 50%, #DCDCE6 50%)` }
      : { backgroundColor: '#DCDCE6' };

  return (
    <span
      style={bgStyle}
      className={`inline-flex ${dim} shrink-0 items-center justify-center rounded-[2px]`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className={`${starDim} fill-white`}>
        <path d="M12 2.4l2.92 6.08 6.68.92-4.86 4.68 1.18 6.62L12 17.52 6.08 20.7l1.18-6.62L2.4 9.4l6.68-.92L12 2.4z" />
      </svg>
    </span>
  );
}

function TrustpilotStars({
  rating,
  size = 'md',
}: {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
}) {
  const activeColor = getTrustpilotColor(rating);
  return (
    <div
      className="inline-flex items-center gap-[3px]"
      aria-label={`Rated ${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const fill: 'full' | 'half' | 'empty' =
          rating >= starIndex
            ? 'full'
            : rating >= starIndex - 0.5
            ? 'half'
            : 'empty';
        return (
          <TrustpilotStarBox
            key={starIndex}
            fill={fill}
            color={activeColor}
            size={size}
          />
        );
      })}
    </div>
  );
}

function TrustpilotEmblem({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const iconCls = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textCls = size === 'sm' ? 'text-xs' : 'text-[15px]';
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold tracking-tight text-[#191919]">
      <svg viewBox="0 0 24 24" className={`${iconCls} fill-[#00B67A]`} aria-hidden="true">
        <path d="M12 1.8l3.15 6.56 7.22.99-5.25 5.06 1.27 7.15L12 18.12l-6.39 3.44 1.27-7.15-5.25-5.06 7.22-.99L12 1.8z" />
      </svg>
      <span className={textCls}>Trustpilot</span>
    </span>
  );
}

function ReviewSlideCard({ review }: { review: CustomerReview }) {
  const initials = review.author
    .replace(/[^a-zA-Z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'PC';

  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-[#E4E4E9] bg-white p-5 shadow-[0_6px_24px_-16px_rgba(25,25,25,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFCFD8] hover:shadow-[0_14px_30px_-18px_rgba(25,25,25,0.2)]">
      <div>
        {/* Top Row: Trustpilot Star Blocks + Verified Tag */}
        <div className="flex items-center justify-between gap-2">
          <TrustpilotStars rating={review.rating} size="sm" />
          {review.verified && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525C55]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#00B67A]" />
              <span>Verified</span>
            </span>
          )}
        </div>

        {/* Review Title & Body */}
        <h3 className="mt-3.5 text-[15px] font-semibold leading-snug text-[#191919]">
          {review.title}
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-[#45484F]">
          {review.body}
        </p>

        {/* Merchant Reply (authentic Trustpilot accountability block on lower-star reviews) */}
        {review.merchantReply && (
          <div className="mt-3.5 rounded-lg border border-[#E6E8EB] bg-[#F7F8FA] p-3 text-xs">
            <div className="flex items-center justify-between gap-2 font-semibold text-[#191919]">
              <span className="inline-flex items-center gap-1.5">
                <CornerDownRight className="h-3.5 w-3.5 text-[#00B67A]" />
                <span>Reply from Porchlight Carts</span>
              </span>
              <span className="font-normal text-[11px] text-[#696A73]">
                {review.merchantReply.dateLabel}
              </span>
            </div>
            <p className="mt-1.5 leading-relaxed text-[#4E5159]">
              {review.merchantReply.message}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Meta: Topic + Author */}
      <div className="mt-5 border-t border-[#EFEFF3] pt-3.5">
        <div className="flex items-center gap-1.5 text-[11px] text-[#696A73]">
          <span className="font-medium text-[#1B4332]">{review.topic}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{review.modelPurchased}</span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF7F3] text-xs font-semibold text-[#1B4332]">
              {initials}
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-[#191919]">
                {review.author}
              </div>
              <div className="truncate text-[11px] text-[#696A73]">
                {review.location}
              </div>
            </div>
          </div>
          <span className="shrink-0 text-[11px] text-[#696A73] tabular-nums">
            {review.dateLabel}
          </span>
        </div>
      </div>
    </article>
  );
}

/**
 * 100% Trustpilot-style Slider Revolution Review Grid:
 * - Authentic Trustpilot rating scale (#00B67A -> #FF3722) & 5-4-3-2-1 interactive histogram
 * - Multi-card animated carousel (3 cards per slide desktop, responsive stack on smaller viewports)
 * - Autoplay with live visual progress bar, pause-on-hover, directional spring transitions, and star filters
 */
export default function TrustpilotReviewSlider() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedStar, setSelectedStar] = useState<number | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const filteredReviews = useMemo(() => {
    if (selectedStar === null) return CUSTOMER_REVIEWS;
    return CUSTOMER_REVIEWS.filter((r) => r.rating === selectedStar);
  }, [selectedStar]);

  const cardsPerPage = 3;
  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / cardsPerPage));
  const safePageIndex = pageIndex % totalPages;

  const visibleSlide = useMemo(() => {
    const start = safePageIndex * cardsPerPage;
    return filteredReviews.slice(start, start + cardsPerPage);
  }, [filteredReviews, safePageIndex]);

  function handleSelectStar(star: number | null) {
    setDirection(1);
    setSelectedStar((prev) => (prev === star ? null : star));
    setPageIndex(0);
  }

  function handleNext() {
    setDirection(1);
    setPageIndex((prev) => (prev + 1) % totalPages);
  }

  function handlePrev() {
    setDirection(-1);
    setPageIndex((prev) => (prev - 1 + totalPages) % totalPages);
  }

  // Smooth Slider Revolution auto-advance
  useEffect(() => {
    if (prefersReducedMotion || isPaused || totalPages <= 1) return;
    const timer = setInterval(() => {
      setDirection(1);
      setPageIndex((prev) => (prev + 1) % totalPages);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [prefersReducedMotion, isPaused, totalPages]);

  return (
    <section
      aria-label="Customer reviews"
      className="border-y border-[#E5E3DB] bg-white"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:py-20">
        {/* Top Trustpilot Summary + 5-4-3-2-1 Distribution Histogram */}
        <div className="grid gap-8 rounded-2xl border border-[#E4E4E9] bg-[#FAFBFD] p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          {/* Left: Trustpilot Score Block */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="flex items-center justify-between gap-3">
              <TrustpilotEmblem size="md" />
              <span className="font-mono text-xs font-medium text-[#007A52] tabular-nums">
                {REVIEW_SUMMARY.displayTotal} verified reviews
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <div className="font-display text-4xl font-semibold tracking-tight text-[#191919] tabular-nums sm:text-5xl">
                {REVIEW_SUMMARY.score.toFixed(1)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-[#191919]">
                    {REVIEW_SUMMARY.verdict}
                  </span>
                  <span className="text-xs text-[#696A73]">out of 5</span>
                </div>
                <div className="mt-1.5">
                  <TrustpilotStars rating={REVIEW_SUMMARY.score} size="lg" />
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#525C55] sm:text-[13px]">
              Across <strong className="font-semibold text-[#191919]">2,400+ verified owners</strong>{' '}
              covering product quality, delivery promptness, customer service, and post-purchase
              follow-up — including candid lower-star feedback from carrier delays and resolved
              misunderstandings.
            </p>
          </div>

          {/* Right: Interactive 5-4-3-2-1 Star Breakdown Bars */}
          <div className="lg:col-span-7 lg:border-l lg:border-[#E6E8EE] lg:pl-8">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#191919]">
                Filter reviews by star rating (5 to 1)
              </span>
              {selectedStar !== null ? (
                <button
                  type="button"
                  onClick={() => handleSelectStar(null)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#007A52] hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Show all ratings</span>
                </button>
              ) : (
                <span className="text-[11px] text-[#696A73]">Click any row to filter slider</span>
              )}
            </div>

            <div className="mt-3.5 space-y-2">
              {REVIEW_SUMMARY.breakdown.map((row) => {
                const isSelected = selectedStar === row.stars;
                const barColor = getTrustpilotColor(row.stars);
                return (
                  <button
                    key={row.stars}
                    type="button"
                    onClick={() => handleSelectStar(row.stars)}
                    aria-pressed={isSelected}
                    className={`group flex w-full items-center gap-3 rounded-md px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EEF8F4] ring-1 ring-[#00B67A]/60'
                        : 'hover:bg-[#F0F2F6]'
                    }`}
                  >
                    <span className="w-12 shrink-0 text-xs font-semibold text-[#191919] tabular-nums">
                      {row.label}
                    </span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-[3px] bg-[#E5E7EE]">
                      <motion.div
                        initial={prefersReducedMotion ? false : { scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true, amount: 0.4 }}
                        transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                        style={{
                          width: `${row.percentage}%`,
                          backgroundColor: barColor,
                        }}
                        className="h-full origin-left rounded-[3px]"
                      />
                    </div>
                    <span className="w-10 shrink-0 text-right font-mono text-xs font-medium text-[#191919] tabular-nums">
                      {row.percentage}%
                    </span>
                    <span className="hidden w-14 shrink-0 text-right font-mono text-[11px] text-[#696A73] tabular-nums sm:inline">
                      ({row.count.toLocaleString()})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Slider Revolution Deck Header + Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#525C55]">
            <span className="font-semibold text-[#191919]">
              {selectedStar === null
                ? 'Showing featured stories across 5, 4, 3, 2 & 1 stars'
                : `Showing ${selectedStar}-star customer reviews`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Slide {safePageIndex + 1} / {totalPages}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {totalPages > 1 && (
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Resume review slider autoplay' : 'Pause review slider autoplay'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFDFE6] bg-white text-[#191919] transition-colors hover:border-[#00B67A] hover:text-[#007A52] cursor-pointer"
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={handlePrev}
              disabled={totalPages <= 1}
              aria-label="Previous reviews slide"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFDFE6] bg-white text-[#191919] transition-colors hover:border-[#00B67A] hover:bg-[#F3FBF8] disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={totalPages <= 1}
              aria-label="Next reviews slide"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#DFDFE6] bg-white text-[#191919] transition-colors hover:border-[#00B67A] hover:bg-[#F3FBF8] disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Slider Revolution Auto-Advance Timeline Bar */}
        {totalPages > 1 && (
          <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-[#ECEEF2]">
            {!isPaused && !prefersReducedMotion ? (
              <motion.div
                key={`${selectedStar ?? 'all'}-${safePageIndex}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: AUTOPLAY_MS / 1000, ease: 'linear' }}
                className="h-full w-full origin-left bg-[#00B67A]"
              />
            ) : (
              <div
                style={{ width: `${((safePageIndex + 1) / totalPages) * 100}%` }}
                className="h-full bg-[#00B67A] transition-all duration-300"
              />
            )}
          </div>
        )}

        {/* Animated Multi-Card Slider Stage */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative mt-6 overflow-hidden"
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={`${selectedStar ?? 'all'}-${safePageIndex}`}
              custom={direction}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction > 0 ? 48 : -48 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction > 0 ? -48 : 48 }
              }
              transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
              className={`grid gap-5 ${
                visibleSlide.length === 1
                  ? 'mx-auto max-w-xl grid-cols-1'
                  : visibleSlide.length === 2
                  ? 'mx-auto max-w-4xl grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {visibleSlide.map((review) => (
                <ReviewSlideCard key={review.id} review={review} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Pagination Dots + Trustpilot Footer Strip */}
        <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-[#EFEFF3] pt-5 sm:flex-row">
          <div className="flex items-center gap-2" role="tablist" aria-label="Review slider pages">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const active = idx === safePageIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Go to review slide ${idx + 1}`}
                  onClick={() => {
                    setDirection(idx >= safePageIndex ? 1 : -1);
                    setPageIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    active ? 'w-7 bg-[#00B67A]' : 'w-2 bg-[#D3D6DF] hover:bg-[#9FA5B4]'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#525C55]">
            <span>Showing verified customer history</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#191919] tabular-nums">
              {REVIEW_SUMMARY.score} / 5 ({REVIEW_SUMMARY.displayTotal} reviews)
            </span>
            <span aria-hidden="true">·</span>
            <TrustpilotEmblem size="sm" />
          </div>
        </div>
      </div>
    </section>
  );
}
