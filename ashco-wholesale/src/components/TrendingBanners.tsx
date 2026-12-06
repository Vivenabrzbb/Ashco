import Link from 'next/link';
import { formatGBP, type Product } from '@/lib/types';

// "Trending now" banner — automatic, never a hardcoded list of names.
// A product shows here when the owner flags it as Trending in /admin
// (the is_trending column on the product) and it is in stock, sorted by
// name. Prices and images always come from the live product data.
// If nothing is flagged, the section renders nothing.
//
// Layout is horizontal: the picture sits on the LEFT of the card and the
// name, description and price on the RIGHT — never the picture on top.
// The whole card is a link to the product page; there is no Add to basket
// button on a banner card. Flavour and quantity are chosen on the
// product page, not from the banner.
export function TrendingBanners({ products }: { products: Product[] }) {
  const trending = products
    .filter((p) => p.is_trending && p.in_stock)
    .sort((a, b) => a.name.localeCompare(b.name));

  if (trending.length === 0) return null;

  return (
    <section className="border-b border-line px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-5 font-display text-2xl font-bold text-paper">Trending now</h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {trending.map((product) => (
            <Link
              key={product.id}
              href={`/product/${product.id}`}
              className="group flex overflow-hidden rounded-2xl border border-line bg-panel transition hover:border-signal/50"
            >
              <div className="w-32 flex-shrink-0 self-stretch overflow-hidden bg-line sm:w-40">
                {product.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="font-display text-xs uppercase tracking-widest text-ash">
                      No image
                    </span>
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-4 sm:p-5">
                <h3 className="font-display text-base font-bold leading-snug text-paper group-hover:text-signal sm:text-lg">
                  {product.name}
                </h3>
                {product.description && (
                  <p className="text-sm leading-relaxed text-ash">{product.description}</p>
                )}
                <p className="mt-1 font-display text-lg font-extrabold text-signal">
                  {formatGBP(product.price_pence)}
                </p>
                <span className="text-sm font-medium text-ash group-hover:text-signal">
                  View product →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
