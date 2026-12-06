'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from './CartProvider';
import { formatGBP, TAG_LABELS, type Product } from '@/lib/types';

// "Monster - Original" -> "Original". Falls back to the full name.
function flavourLabel(name: string): string {
  const match = name.trim().match(/^(.+?)\s+[-–—]\s+(\S.*)$/);
  return match ? match[2].trim() : name;
}

export function ProductDetail({
  product,
  varieties,
  rangeTitle,
}: {
  product: Product;
  varieties: Product[];
  rangeTitle: string;
}) {
  const { addItem, lines } = useCart();
  const [selectedId, setSelectedId] = useState(product.id);
  const [notice, setNotice] = useState('');

  const selected = varieties.find((v) => v.id === selectedId) ?? product;
  const isRange = varieties.length > 1;
  const displayImage =
    selected.image_url || varieties.find((v) => v.image_url)?.image_url || null;
  const inBasket = lines.find((l) => l.product_id === selected.id)?.quantity ?? 0;

  function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const quantity = Number(new FormData(event.currentTarget).get('quantity'));
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;
    addItem(
      { product_id: selected.id, name: selected.name, price_pence: selected.price_pence },
      quantity
    );
    setNotice(`Added ${quantity} × ${selected.name} to your basket.`);
  }

  return (
    <div>
      <Link href="/" className="text-sm font-bold text-signal hover:underline">
        ← Back to all stock
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-line bg-panel">
          {displayImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayImage}
              alt={selected.name}
              className="aspect-square w-full object-cover"
            />
          ) : (
            <div className="flex aspect-square w-full items-center justify-center bg-line text-ash">
              <span className="font-display text-sm uppercase tracking-widest">No image</span>
            </div>
          )}
        </div>

        <div>
          <span className="text-xs font-medium uppercase tracking-wide text-ash">
            {product.category || 'Uncategorised'}
            {product.subcategory ? ` · ${product.subcategory}` : ''}
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-paper sm:text-4xl">
            {isRange ? rangeTitle : product.name}
          </h1>
          {isRange && (
            <p className="mt-1 font-display text-lg font-bold text-signal">
              {flavourLabel(selected.name)}
            </p>
          )}
          {selected.tag !== 'none' && (
            <span className="mt-3 inline-block rounded-full bg-signal px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
              {TAG_LABELS[selected.tag]}
            </span>
          )}
          <p className="mt-4 leading-relaxed text-ash">
            {selected.description || product.description || 'No description yet.'}
          </p>
          <p className="mt-4 font-display text-3xl font-extrabold text-signal">
            {formatGBP(selected.price_pence)}
          </p>
          {!selected.in_stock && (
            <p className="mt-2 text-sm font-bold text-ash">Out of stock</p>
          )}
          {inBasket > 0 && (
            <p className="mt-2 text-sm text-paper">
              {inBasket} × {selected.name} already in your basket.
            </p>
          )}
        </div>
      </div>

      <div className="mt-10">
        <h2 className="font-display text-xl font-bold text-paper">
          {isRange ? `Choose a flavour (${varieties.length})` : 'Order this product'}
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {varieties.map((variety) => {
            const isSelected = variety.id === selectedId;
            return (
              <li key={variety.id}>
                <button
                  type="button"
                  disabled={!variety.in_stock}
                  onClick={() => {
                    setSelectedId(variety.id);
                    setNotice('');
                  }}
                  aria-pressed={isSelected}
                  className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-signal bg-signal/10'
                      : 'border-line bg-panel hover:border-signal/50'
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                >
                  <span className="font-bold text-paper">
                    {isRange ? flavourLabel(variety.name) : variety.name}
                    {!variety.in_stock && (
                      <span className="ml-2 text-xs font-medium text-ash">Out of stock</span>
                    )}
                  </span>
                  <span className="font-display font-extrabold text-signal">
                    {formatGBP(variety.price_pence)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <form onSubmit={handleAdd} className="mt-6 flex flex-wrap items-end gap-3">
          <label className="text-xs text-ash">
            Quantity
            <input
              type="number"
              name="quantity"
              min="1"
              step="1"
              defaultValue="1"
              required
              aria-label={`Quantity for ${selected.name}`}
              className="mt-1 block w-20 rounded border border-line bg-panel p-2 text-sm text-paper"
            />
          </label>
          <button
            type="submit"
            disabled={!selected.in_stock}
            className="rounded-full bg-signal px-6 py-3 text-sm font-bold text-ink transition hover:bg-signalDim disabled:cursor-not-allowed disabled:opacity-60"
          >
            Add to basket
          </button>
        </form>

        {notice && (
          <p role="status" className="mt-4 text-sm text-paper">
            {notice}{' '}
            <Link href="/cart" className="font-bold text-signal hover:underline">
              View basket →
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
