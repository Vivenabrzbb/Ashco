import Link from 'next/link';
import { formatGBP, type Product } from '@/lib/types';

// Trending banner features — edit this list to swap products in and out.
// Each entry is matched against the live catalogue by product name
// (whitespace-insensitive, so "Monster Mango Loco Energy Drink 24X500ML"
// matches the stored name even though it has a double space in it).
// Only products that are live and in stock are shown; anything not found
// is skipped silently, so the section never shows a broken card.
// Prices and images always come from the live product data —
// never hardcode them here. The optional `tag` is a display badge
// shown on that card (e.g. "TikTok Viral").
// To feature the Dubai Chocolate drinks once they have prices, add them
// here by their exact product names once they are listed on the shop.
const TRENDING_FEATURED: { name: string; tag?: string }[] = [
  { name: 'Lion - Sour Raspberry', tag: 'TikTok Viral' },
  { name: 'Monster Mango Loco Energy Drink 24X500ML' },
  { name: 'Fanta Chinese - Green Apple' },
];

function normaliseName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

type FeaturedCard = { name: string; tag?: string; product: Product };

export function TrendingBanners({ products }: { products: Product[] }) {
  const featured: FeaturedCard[] = TRENDING_FEATURED.map((entry) => {
    const product = products.find(
      (p) => p.in_stock && normaliseName(p.name) === normaliseName(entry.name),
    );
    return product ? { ...entry, product } : null;
  }).filter((f): f is FeaturedCard => f !== null);

  if (featured.length === 0) return null;

  return (
    <section className="border-b border-line px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-5 font-display text-2xl font-bold text-paper">Trending now</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {featured.map(({ product, tag }) => (
            <Link
              key={product.id}
              href={`/product/${product.id}`}
              className="group overflow-hidden rounded-2xl border border-line bg-panel transition hover:border-ash"
            >
              <div className="relative aspect-[4/3] bg-line">
                {product.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span className="font-display text-sm uppercase tracking-widest text-ash">
                      No image
                    </span>
                  </div>
                )}
                {tag && (
                  <span className="absolute left-3 top-3 rounded-full bg-signal px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
                    {tag}
                  </span>
                )}
              </div>

              <div className="p-5">
                <h3 className="font-display text-lg font-bold leading-snug text-paper group-hover:underline">
                  {product.name}
                </h3>
                {product.description && (
                  <p className="mt-1 text-sm text-ash">{product.description}</p>
                )}
                <p className="mt-3 font-display text-xl font-extrabold text-signal">
                  {formatGBP(product.price_pence)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
