import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const body = await request.json();

  // is_trending comes from the "Trending" checkbox in /admin. The live
  // database may not have that column yet (run
  // supabase/migrations/20261206_is_trending.sql) — if the update fails on
  // it, retry without it so the product still saves, exactly like the
  // checkout route retries without county/order_notes/fulfilment columns.
  const productUpdateBase = {
    name: body.name,
    description: body.description,
    price_pence: body.price_pence,
    image_url: body.image_url,
    in_stock: body.in_stock,
    tag: body.tag || 'none',
    category: body.category || 'Uncategorised',
    subcategory: body.subcategory || null,
    vat_exempt: body.vat_exempt ?? false,
  };
  const productUpdate = {
    ...productUpdateBase,
    is_trending: body.is_trending ?? false,
  };

  let { data, error } = await supabase
    .from('products')
    .update(productUpdate)
    .eq('id', id)
    .select()
    .single();

  if (error && /is_trending/i.test(error.message || '')) {
    console.error(
      'Product update failed on is_trending column, retrying without it:',
      error.message
    );
    ({ data, error } = await supabase
      .from('products')
      .update(productUpdateBase)
      .eq('id', id)
      .select()
      .single());
  }

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ success: true });
}
