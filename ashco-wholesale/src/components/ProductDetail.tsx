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
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState('');

  const selected = varieties.find((v) => v.id === selectedId) ?? product;
  const isRange = varieties.length > 1;
  const displayImage =
    selected.image_url || varieties.find((v) => v.image_url)?.image_url || null;
  const inBasket = lines.find((l) => l.product_id === selected.id)?.quantity ?? 0;

  // A flavour's image is only useful inside a tile when it is distinct from
  // the other flavours' images. Most flavours share one poster image, so
  // those tiles show name + price only.
  const imageCounts = new Map<string, number>();
  for (const v of varieties) {
    if (v.image_url) imageCounts.set(v.image_url, (imageCounts.get(v.image_url) ?? 0) + 1);
  }
  const hasDistinctImage = (v: Product) =>
    !!v.image_url && (imageCounts.get(v.image_url) ?? 0) === 1;

  function selectFlavour(id: string) {
    setSelectedId(id);
    setQuantity(1);
    setNotice('');
  }

  function handleAdd() {
    if (!selected.in_stock) return;
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;
    addItem(
      { product_id: selected.id, name: selected.name, price_pence: selected.price_pence },
      quantity
    );
    setNotice(`Added ${quantity} × ${selected.name} to your basket.`);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/" className="text-sm font-bold text-signal hover:underline">
        ← Back to all stock
      </Link>

      {/* Large product image at the top */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-panel">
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

      {/* Title */}
      <div className="mt-5">
        <span className="text-xs font-medium uppercase tracking-wide text-ash">
          {product.category || 'Uncategorised'}
          {product.subcategory ? ` · ${product.subcategory}` : ''}
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-paper">
          {isRange ? rangeTitle : product.name}
        </h1>
        {selected.tag !== 'none' && (
          <span className="mt-3 inline-block rounded-full bg-signal px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
            {TAG_LABELS[selected.tag]}
          </span>
        )}
      </div>

      {/* Flavour picker — bordered variant tiles, like the reference phone
          page: name on top, price below; selected tile has a dark prominent
          border. All flavours in a range usually share one poster image, so
          tiles tell flavours apart by name and price, not by picture. */}
      {isRange && (
        <div className="mt-5">
          <p className="text-base font-bold text-paper">
            Selected Flavour:{' '}
            <span className="font-extrabold">{flavourLabel(selected.name)}</span>
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4" role="group" aria-label="Choose a flavour">
            {varieties.map((variety) => {
              const isSelected = variety.id === selectedId;
              const distinctImage = hasDistinctImage(variety);
              return (
                <button
                  key={variety.id}
                  type="button"
                  disabled={!variety.in_stock}
                  onClick={() => selectFlavour(variety.id)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-center justify-center rounded-xl border bg-panel px-2 py-3 text-center transition ${
                    isSelected
                      ? 'border-2 border-paper shadow-sm'
                      : 'border border-line hover:border-paper/60'
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  {distinctImage && variety.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={variety.image_url}
                      alt=""
                      className="mb-2 h-12 w-12 rounded-lg object-cover"
                    />
                  ) : null}
                  <span className="text-sm font-bold leading-tight text-paper">
                    {flavourLabel(variety.name)}
                  </span>
                  <span className="mt-1 text-xs font-bold text-signal">
                    {formatGBP(variety.price_pence)}
                  </span>
                  {!variety.in_stock && (
                    <span className="mt-1 text-xs font-bold text-ash">Out of stock</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected flavour's price */}
      <p className="mt-6 font-display text-3xl font-extrabold text-signal">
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

      {/* Quantity stepper + one Add to basket button */}
      <div className="mt-4 flex items-stretch gap-3">
        <div className="flex items-center rounded-full border border-line bg-panel">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-4 py-3 text-lg font-bold leading-none text-paper disabled:opacity-40"
          >
            −
          </button>
          <input
            type="number"
            name="quantity"
            min="1"
            step="1"
            value={quantity}
            aria-label={`Quantity for ${selected.name}`}
            onChange={(event) => {
              const next = Number(event.target.value);
              if (Number.isSafeInteger(next) && next >= 1) setQuantity(next);
            }}
            className="w-12 bg-transparent text-center text-base font-bold text-paper outline-none"
          />
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => q + 1)}
            className="px-4 py-3 text-lg font-bold leading-none text-paper"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!selected.in_stock}
          className="flex-1 rounded-full bg-signal px-6 py-3 text-sm font-bold text-ink transition hover:bg-signalDim disabled:cursor-not-allowed disabled:opacity-60"
        >
          Add to basket
        </button>
      </div>

      {notice && (
        <p role="status" className="mt-4 text-sm text-paper">
          {notice}{' '}
          <Link href="/cart" className="font-bold text-signal hover:underline">
            View basket →
          </Link>
        </p>
      )}

      <p className="mt-6 leading-relaxed text-ash">
        {selected.description || product.description || 'No description yet.'}
      </p>
    </div>
  );
}
