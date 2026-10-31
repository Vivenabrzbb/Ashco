'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ProductCard } from './ProductCard';
import { useCart } from './CartProvider';
import { formatGBP, TAG_LABELS, type Product, type ProductTag } from '@/lib/types';

function groupProducts(products: Product[]) {
  const groups = new Map<string, { title: string; varieties: Product[] }>();
  for (const product of products) {
    // In the product editor, use "Range - Flavour" for related items.
    const match = product.name.trim().match(/^(.+?)\s+[-–—]\s+(\S.*)$/);
    const title = match?.[1].trim() || (/\bmonster\b/i.test(product.name) ? 'Monster' : '');
    const key = title
      ? JSON.stringify([(product.category || '').trim().toLowerCase(), title.toLowerCase()])
      : product.id;
    const group = groups.get(key);
    if (group) group.varieties.push(product);
    else groups.set(key, { title, varieties: [product] });
  }
  return Array.from(groups.entries());
}

function VarietyListing({ title, varieties }: { title: string; varieties: Product[] }) {
  const { addItem } = useCart();
  const [notice, setNotice] = useState('');
  const cover = varieties.find((product) => product.image_url);

  return (
    <details className="self-start overflow-hidden rounded-2xl border border-line bg-panel">
      <summary className="cursor-pointer list-none focus-visible:outline-signal">
        {cover?.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover.image_url} alt="" className="aspect-square w-full object-cover" />
        )}
        <span className="block p-3 font-display font-bold text-paper sm:p-5">
          {title}
          <span className="mt-1 block text-sm text-signal">Choose varieties ({varieties.length}) ▾</span>
        </span>
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {varieties.map((product) => (
          <li key={product.id} className="space-y-2 p-3">
            <p className="font-bold text-paper">{product.name}</p>
            <p className="text-sm text-signal">{formatGBP(product.price_pence)}</p>
            {product.in_stock ? (
              <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
                event.preventDefault();
                const quantity = Number(new FormData(event.currentTarget).get('quantity'));
                if (!Number.isSafeInteger(quantity) || quantity < 1) return;
                addItem({ product_id: product.id, name: product.name, price_pence: product.price_pence }, quantity);
                setNotice(`Added ${quantity} × ${product.name} to your basket.`);
              }}>
                <label className="text-xs text-ash">
                  Quantity
                  <input type="number" name="quantity" min="1" step="1" defaultValue="1" required
                    aria-label={`Quantity for ${product.name}`}
                    className="mt-1 block w-16 rounded border border-line bg-panel p-2 text-sm text-paper" />
                </label>
                <button className="rounded-full bg-signal px-3 py-2 text-xs font-bold text-ink">
                  Add to basket
                </button>
              </form>
            ) : <p className="text-sm text-ash">Out of stock</p>}
          </li>
        ))}
      </ul>
      <p role="status" className="px-3 text-sm text-paper">{notice}</p>
    </details>
  );
}

export function StoreFront({ products }: { products: Product[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [subcategory, setSubcategory] = useState<string>('All');
  const [tag, setTag] = useState<string>('All');

  // Sync filter state from the URL (set by the sidebar menu, or a shared link)
  useEffect(() => {
    setCategory(searchParams.get('category') || 'All');
    setSubcategory(searchParams.get('subcategory') || 'All');
    setTag(searchParams.get('tag') || 'All');
  }, [searchParams]);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category || 'Uncategorised'));
    return ['All', ...Array.from(set).sort()];
  }, [products]);

  const subcategories = useMemo(() => {
    if (category === 'All') return [];
    const set = new Set(
      products
        .filter((p) => (p.category || 'Uncategorised') === category && p.subcategory)
        .map((p) => p.subcategory as string)
    );
    return Array.from(set).sort();
  }, [products, category]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);

      if (tag !== 'All') {
        return p.tag === tag && matchesQuery;
      }

      const matchesCategory = category === 'All' || (p.category || 'Uncategorised') === category;
      const matchesSubcategory =
        subcategory === 'All' || !subcategory || p.subcategory === subcategory;
      return matchesCategory && matchesSubcategory && matchesQuery;
    });
  }, [products, query, category, subcategory, tag]);

  const listings = useMemo(() => groupProducts(filtered), [filtered]);

  function clearTag() {
    setTag('All');
    router.push('/', { scroll: false });
  }

  function selectCategory(cat: string) {
    setCategory(cat);
    setSubcategory('All');
    setTag('All');
    router.push(cat === 'All' ? '/' : `/?category=${encodeURIComponent(cat)}`, { scroll: false });
  }

  function selectSubcategory(sub: string) {
    setSubcategory(sub);
    if (sub === 'All') {
      router.push(`/?category=${encodeURIComponent(category)}`, { scroll: false });
    } else {
      router.push(
        `/?category=${encodeURIComponent(category)}&subcategory=${encodeURIComponent(sub)}`,
        { scroll: false }
      );
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-bold text-paper">Available stock</h2>
        <div className="relative w-full max-w-xs">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="w-full rounded-full border border-line bg-panel px-4 py-2 text-sm text-paper placeholder:text-ash focus:border-signal focus:outline-none"
          />
        </div>
      </div>

      {tag !== 'All' && (
        <div className="mb-6 flex items-center gap-2">
          <span className="rounded-full bg-signal px-4 py-1.5 text-sm font-bold text-ink">
            {TAG_LABELS[tag as Exclude<ProductTag, 'none'>] || tag}
          </span>
          <button onClick={clearTag} className="text-sm text-ash hover:text-signal">
            Clear ×
          </button>
        </div>
      )}

      {tag === 'All' && categories.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => selectCategory(cat)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                category === cat
                  ? 'border-signal bg-signal text-ink'
                  : 'border-line text-ash hover:border-signal hover:text-signal'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {tag === 'All' && subcategories.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <button
            onClick={() => selectSubcategory('All')}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              subcategory === 'All'
                ? 'border-signal text-signal'
                : 'border-line text-ash hover:border-signal hover:text-signal'
            }`}
          >
            All {category}
          </button>
          {subcategories.map((sub) => (
            <button
              key={sub}
              onClick={() => selectSubcategory(sub)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                subcategory === sub
                  ? 'border-signal text-signal'
                  : 'border-line text-ash hover:border-signal hover:text-signal'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line py-20 text-center text-ash">
          {products.length === 0
            ? 'No products listed yet. Check back shortly.'
            : `No products match your filters.`}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {listings.map(([key, { title, varieties }]) => varieties.length > 1 ? (
            <VarietyListing key={key} title={title} varieties={varieties} />
          ) : (
            <ProductCard key={key} product={varieties[0]} />
          ))}
        </div>
      )}
    </div>
  );
}
