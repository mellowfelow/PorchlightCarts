'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, Scale, ShoppingBag, MessageSquare } from 'lucide-react';
import type { Product } from '@/lib/catalog';
import { formatUsd, priceStatusLabel } from '@/lib/catalog';
import { SITE } from '@/lib/site';
import { useStore } from './StoreProvider';
import ProductVisual from './ProductVisual';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addToCart, setCartOpen, compareIds, toggleCompare } = useStore();
  const isCompared = compareIds.includes(product.id);
  const href = product.url;
  const orderable = product.displayPriceUsd !== null;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#E5E3DB] bg-white transition-shadow duration-300 hover:border-[#CBC8BC] hover:shadow-[0_18px_40px_-20px_rgba(16,36,27,0.22)]"
    >
      <div>
        <Link href={href} className="relative block overflow-hidden focus-visible:outline-none">
          <ProductVisual product={product} priority={priority} />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between bg-gradient-to-t from-[#0E2119]/85 via-[#0E2119]/50 to-transparent px-4 pb-3 pt-10 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
            <span className="font-mono text-[11px] font-medium text-[#F3D79B] tabular-nums">
              {[product.seats ? `${product.seats}-seat` : null, product.power].filter(Boolean).join(' · ')}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white">
              Inspect
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>

        <div className="p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-[#525C55]">
            <span className="font-semibold text-[#1B4332] whitespace-nowrap">{product.brand}</span>
            {product.condition === 'used' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#9A651D]">Used</span>
              </>
            )}
          </div>

          <h3 className="font-display mt-1.5 text-[16px] font-semibold leading-snug text-[#161B18]">
            <Link href={href} className="transition-colors hover:text-[#1B4332]">
              {product.name}
            </Link>
          </h3>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-[#525C55] tabular-nums">
            {product.seats && <span>{product.seats}-Passenger</span>}
            {product.power && (
              <>
                {product.seats && <span aria-hidden="true">·</span>}
                <span className="capitalize">{product.power.replace('-', ' ')}</span>
              </>
            )}
            {product.streetLegalLsv === true && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#1B4332]">Street-Legal LSV</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-[#ECEAE3] bg-[#FCFCF9] px-4 py-3.5">
        <div className="flex items-baseline justify-between gap-2">
          {orderable ? (
            <div>
              <span className="text-base font-semibold text-[#161B18] tabular-nums">
                {formatUsd(product.displayPriceUsd as number)}
              </span>
              <span className="ml-2 text-[11px] font-medium text-[#1B4332]">
                or {formatUsd(Math.round((product.displayPriceUsd as number) * (1 - SITE.orderRules.cryptoDiscountPercent / 100)))} with Crypto
              </span>
            </div>
          ) : (
            <span className="text-sm font-medium text-[#9A651D]">{priceStatusLabel(product.priceStatus)}</span>
          )}
        </div>
        {!orderable && product.researchPriceUsd !== null && (
          <p className="mt-1 text-[11px] text-[#7A8178]">
            Market reference: ~{formatUsd(product.researchPriceUsd)}
          </p>
        )}

        <div className="mt-3 flex items-center gap-2">
          {orderable ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                addToCart(product.id, 1);
                setCartOpen(true);
              }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#1B4332] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#143326] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Add to Cart</span>
            </motion.button>
          ) : (
            <Link
              href={`/contact/?product=${encodeURIComponent(product.name)}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#1B4332] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#143326] whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Request Pricing</span>
            </Link>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => toggleCompare(product.id)}
            aria-label={isCompared ? `Remove ${product.name} from comparison` : `Compare ${product.name}`}
            title={isCompared ? 'In comparison' : 'Add to compare'}
            className={`inline-flex items-center justify-center gap-1 rounded-md border px-2.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCompared
                ? 'border-[#1B4332] bg-[#F2F6F3] text-[#1B4332]'
                : 'border-[#E5E3DB] bg-white text-[#525C55] hover:border-[#161B18] hover:text-[#161B18]'
            }`}
          >
            {isCompared ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
            <span className="hidden xl:inline">{isCompared ? 'Added' : 'Compare'}</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
