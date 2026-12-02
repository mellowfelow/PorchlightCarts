'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { BatteryCharging, Disc3, Speaker } from 'lucide-react';
import type { Product } from '@/lib/products';

interface ProductVisualProps {
  product: Product;
  priority?: boolean;
  sizes?: string;
}

/**
 * Renders studio product photography via Next.js <Image> with resilient fallback,
 * or bespoke architectural technical visuals for accessory kits beyond the 6-image batch.
 */
export default function ProductVisual({
  product,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  if (product.image && !imgError) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F3EE]">
        <Image
          src={product.image}
          alt={`${product.name} — ${product.brand} ${product.categoryName}`}
          fill
          priority={priority}
          sizes={sizes}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  // Bespoke technical studio graphic for accessory kits & fallback state
  const type = product.illustrationType;
  return (
    <div className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden bg-[#F4F3EE] p-6 text-[#161B18]">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#525C55] tabular-nums">
        <span>{product.sku}</span>
        <span>{product.specs.weightLbs} lbs</span>
      </div>

      <div className="my-auto flex flex-col items-center justify-center gap-3 py-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-[#DEDCD2] bg-white text-[#1B4332]">
          {type === 'lithium-battery' ? (
            <BatteryCharging className="h-8 w-8" strokeWidth={1.6} />
          ) : type === 'lift-wheel-kit' ? (
            <Disc3 className="h-8 w-8" strokeWidth={1.6} />
          ) : (
            <Speaker className="h-8 w-8" strokeWidth={1.6} />
          )}
        </div>
        <div className="text-center">
          <p className="text-xs font-medium text-[#525C55]">{product.subcategoryName}</p>
          <p className="mt-1 font-mono text-[11px] text-[#1B4332]">
            {product.specs.batteryOrEngine}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#E5E3DB] pt-3 text-[11px] text-[#525C55]">
        <span>{product.brand}</span>
        <span>{product.specs.warranty}</span>
      </div>
    </div>
  );
}
