'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ImageOff } from 'lucide-react';
import type { Product } from '@/lib/catalog';

interface ProductVisualProps {
  product: Product;
  priority?: boolean;
  sizes?: string;
}

/** Renders the sourced product photo, or an honest "photo coming soon" placeholder when none exists yet. */
export default function ProductVisual({
  product,
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);
  const image = product.images[0];

  if (image && !imgError) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F3EE]">
        <Image
          src={image}
          alt={`${product.name} — ${product.brand}`}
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

  return (
    <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 overflow-hidden bg-[#F4F3EE] text-[#8A938C]">
      <ImageOff className="h-7 w-7" strokeWidth={1.6} />
      <p className="text-xs font-medium">Photo coming soon</p>
    </div>
  );
}
