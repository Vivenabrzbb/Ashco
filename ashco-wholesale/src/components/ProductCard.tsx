'use client';

import Link from 'next/link';
import { formatGBP, TAG_LABELS, type Product } from '@/lib/types';

// Tapping a card goes to the product page — flavour and quantity are
// chosen there, not from the card. (Changed 6 Dec 2026 at the shop
// owner's request: no direct add-to-basket from a card.)
export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group flex flex-col rounded-2xl border border-line bg-panel transition hover:border-signal/50">
      <Link
        href={`/product/${product.id}`}
        aria-label={`View ${product.name}`}
        className="relative block aspect-square w-full overflow-hidden rounded-t-2xl bg-line"
      >
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ash">
            <span className="font-display text-sm uppercase tracking-widest">No image</span>
          </div>
        )}

        {product.tag !== 'none' && (
          <div className="absolute left-3 top-3 rounded-full bg-signal px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
            {TAG_LABELS[product.tag]}
          </div>
        )}

        {!product.in_stock && (
          <div className="absolute right-3 top-3 rounded-full bg-paper/85 px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
            Out of stock
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:gap-2 sm:p-5">
        <span className="text-xs font-medium uppercase tracking-wide text-ash">
          {product.category || 'Uncategorised'}
          {product.subcategory ? ` · ${product.subcategory}` : ''}
        </span>
        <h3 className="-mt-1 font-display text-sm font-bold text-paper sm:text-lg">
          <Link href={`/product/${product.id}`} className="hover:text-signal">
            {product.name}
          </Link>
        </h3>
        <p className="hidden flex-1 text-sm leading-relaxed text-ash sm:block">{product.description}</p>

        <div className="mt-1 flex flex-col gap-1.5 sm:mt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
          <span className="font-display text-base font-extrabold text-signal sm:text-xl">
            {formatGBP(product.price_pence)}
          </span>

          {!product.in_stock ? (
            <span className="w-fit rounded-full bg-line px-3 py-1.5 text-xs font-bold text-ash sm:px-4 sm:py-2 sm:text-sm">
              Unavailable
            </span>
          ) : (
            <Link
              href={`/product/${product.id}`}
              className="w-fit rounded-full bg-signal px-3 py-2 text-xs font-bold text-ink transition hover:bg-signalDim sm:px-4 sm:py-2 sm:text-sm"
            >
              View product →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
