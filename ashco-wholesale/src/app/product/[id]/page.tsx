import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Header } from '@/components/Header';
import { ProductDetail } from '@/components/ProductDetail';
import { findProductGroup } from '@/lib/products';
import type { Product } from '@/lib/types';

export const revalidate = 0;

export default async function ProductPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  const list = (products as Product[]) || [];
  const product = list.find((p) => p.id === params.id);
  if (!product) notFound();

  // The flavour group uses the same "Range - Flavour" naming rule as the
  // homepage grid, so the detail page always shows the same flavours.
  const group = findProductGroup(list, product.id);

  return (
    <div className="min-h-screen">
      <Header />
      <section className="px-6 py-10 sm:py-16">
        <div className="mx-auto max-w-6xl">
          <ProductDetail
            product={product}
            varieties={group?.varieties ?? [product]}
            rangeTitle={group?.title || product.name}
          />
        </div>
      </section>
      <footer className="border-t border-line px-6 py-10 text-center text-sm text-ash">
        Ashco Wholesale · ashcowholesale@gmail.com
      </footer>
    </div>
  );
}
