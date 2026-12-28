'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion, AnimatePresence } from 'motion/react';
import { ArrowRight, Fuel, MessageCircle, Phone, RotateCcw, ShieldCheck, Sparkles, Wrench, Zap } from 'lucide-react';
import { getAllProducts, getBrands, getProductsByCategoryUrl } from '@/lib/catalog';
import { BLOG_POSTS } from '@/lib/blog';
import { STORE_FAQS } from '@/lib/faqs';
import { SITE } from '@/lib/site';
import { waGeneralChatLink } from '@/lib/whatsapp';
import ProductCard from './ProductCard';
import HeroVideoShowcase from './HeroVideoShowcase';
import FaqAccordion from './FaqAccordion';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const CATEGORY_CARDS = [
  { label: 'New Golf Carts', href: '/shop/new/', icon: Sparkles, gradient: 'from-emerald-900 via-emerald-800 to-emerald-700', accent: 'bg-emerald-600/30 text-emerald-200', tag: 'text-emerald-300' },
  { label: 'Used Golf Carts', href: '/shop/used/', icon: RotateCcw, gradient: 'from-amber-700 via-amber-600 to-yellow-600', accent: 'bg-amber-500/30 text-amber-100', tag: 'text-amber-200' },
  { label: 'Street-Legal (LSV)', href: '/shop/street-legal/', icon: ShieldCheck, gradient: 'from-slate-800 via-slate-700 to-slate-600', accent: 'bg-slate-500/30 text-slate-200', tag: 'text-slate-300' },
  { label: 'Utility', href: '/shop/utility/', icon: Wrench, gradient: 'from-stone-700 via-stone-600 to-stone-500', accent: 'bg-stone-400/30 text-stone-100', tag: 'text-stone-200' },
  { label: 'Electric', href: '/shop/electric/', icon: Zap, gradient: 'from-teal-800 via-teal-700 to-cyan-700', accent: 'bg-teal-500/30 text-teal-200', tag: 'text-teal-300' },
  { label: 'Gas', href: '/shop/gas/', icon: Fuel, gradient: 'from-orange-800 via-orange-700 to-orange-600', accent: 'bg-orange-500/30 text-orange-200', tag: 'text-orange-300' },
];

export default function HomeShowcaseClient() {
  const prefersReducedMotion = useReducedMotion();
  const products = useMemo(
    () => getAllProducts().filter((p) => p.productType !== 'accessory' && p.condition === 'new'),
    []
  );
  const brands = useMemo(() => getBrands(), []);
  const [visibleCount] = useState(8);

  const featured = products.slice(0, visibleCount);
  const marqueeBrands = useMemo(() => [...brands, ...brands], [brands]);
  const categoryData = useMemo(
    () =>
      CATEGORY_CARDS.map((c) => {
        const matches = getProductsByCategoryUrl(c.href);
        return { count: matches.length, image: matches[0]?.images[0] ?? null };
      }),
    []
  );

  return (
    <>
      <HeroVideoShowcase />

      <section className="bg-white">
        <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:py-16">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          >
            <p className="text-xs font-semibold text-[#1B4332]">Shop By Category</p>
            <h2 className="font-display text-balance mt-1.5 text-3xl font-semibold tracking-tight text-[#161B18] sm:text-4xl">
              Find Your Cart
            </h2>
          </motion.div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4">
            {CATEGORY_CARDS.map((category, i) => {
              const Icon = category.icon;
              const { count } = categoryData[i];
              return (
                <motion.div
                  key={category.href}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, ease: EASE_OUT_EXPO, delay: i * 0.05 }}
                  className="h-full"
                >
                  <Link
                    href={category.href}
                    className={`group relative flex h-full min-h-[140px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br ${category.gradient} p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:min-h-[160px] sm:p-6`}
                  >
                    <div className="flex items-start justify-between">
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${category.accent}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      {count > 0 && (
                        <span className={`rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-sm ${category.tag}`}>
                          {count}
                        </span>
                      )}
                    </div>

                    <div className="mt-auto pt-4">
                      <span className="font-display block text-base font-semibold leading-snug tracking-tight text-white sm:text-lg">
                        {category.label}
                      </span>
                      <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 transition-colors group-hover:text-white">
                        Browse
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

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
                Golf Carts For Sale
              </h2>
            </div>
            <Link
              href="/shop/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline whitespace-nowrap shrink-0"
            >
              <span>View full catalog</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.26, ease: EASE_OUT_EXPO }}
              className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {featured.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.24), ease: EASE_OUT_EXPO }}
                >
                  <ProductCard product={product} priority={index < 4} />
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          <div className="mt-14 overflow-hidden border-y border-[#E5E3DB] py-5">
            <div className="animate-porchlight-marquee items-center gap-10">
              {marqueeBrands.map((brand, idx) => (
                <Link
                  key={`${brand.slug}-${idx}`}
                  href={brand.url}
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
        </div>
      </section>

      <section className="bg-[#F4F2EC]">
        <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#1B4332]">Buyer Guides</p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight text-[#161B18] sm:text-3xl">
                Golf Cart Guides &amp; Insights
              </h2>
            </div>
            <Link
              href="/blog/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Read all guides</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {BLOG_POSTS.slice(0, 3).map((post, idx) => (
              <motion.article
                key={post.slug}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.42, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                className="flex flex-col justify-between rounded-xl border border-[#E2E0D6] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_-18px_rgba(16,36,27,0.2)]"
              >
                <div>
                  <span className="text-xs font-semibold text-[#1B4332]">{post.category}</span>
                  <h3 className="font-display mt-2 text-lg font-semibold leading-snug text-[#161B18]">
                    <Link href={`/blog/${post.slug}/`} className="transition-colors hover:text-[#1B4332]">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#525C55]">{post.excerpt}</p>
                </div>
                <Link
                  href={`/blog/${post.slug}/`}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] transition-colors hover:text-[#102119]"
                >
                  <span>Read guide</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </motion.article>
            ))}
          </div>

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
              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
                <Link href="/faq/" className="inline-flex items-center gap-1.5 font-semibold text-[#1B4332] hover:underline">
                  <span>Full FAQ page</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <span aria-hidden="true" className="text-[#C7C4B8]">
                  ·
                </span>
                <Link href="/contact/" className="font-semibold text-[#161B18] hover:text-[#1B4332] hover:underline">
                  Ask a specialist
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <FaqAccordion items={STORE_FAQS} defaultOpenIndex={0} />
            </div>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="mt-14 flex flex-col gap-6 rounded-xl border border-[#DCDAD0] bg-white p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[#1B4332]">Questions About a Model?</p>
              <h3 className="font-display mt-1 text-2xl font-semibold tracking-tight text-[#161B18]">
                Speak Directly With Our Team
              </h3>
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
