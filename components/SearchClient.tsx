'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { searchProducts } from '@/lib/products';
import ProductCard from './ProductCard';

export default function SearchClient() {
  const sp = useSearchParams();
  const [query, setQuery] = useState(sp.get('q') || '');

  const results = useMemo(() => searchProducts(query), [query]);

  return (
    <div>
      <div className="relative max-w-xl">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A837D]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by model, brand, LSV, lithium, 6-passenger, or SKU..."
          className="w-full rounded-lg border border-[#D5D2C8] bg-white py-3 pl-10 pr-4 text-sm text-[#161B18] focus:border-[#1B4332] focus:outline-none"
        />
      </div>

      <p className="mt-4 text-xs text-[#525C55] tabular-nums">
        {results.length} result{results.length === 1 ? '' : 's'}
        {query.trim() ? ` for “${query.trim()}”` : ' across full catalog'}
      </p>

      {results.length === 0 ? (
        <div className="mt-8 rounded-lg border border-[#E5E3DB] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#161B18]">No products matched that search.</p>
          <p className="mt-1 text-xs text-[#525C55]">
            Try searching for &quot;LSV&quot;, &quot;lifted&quot;, &quot;6-passenger&quot;, &quot;lithium&quot;, or &quot;Yamaha&quot;.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
