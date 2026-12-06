-- Ashco Wholesale — add is_trending flag to products
-- Run once in the Supabase SQL Editor. NOT applied by this change.
--
-- Flagging a product as Trending in /admin shows it in the "Trending now"
-- banner on the homepage (see src/components/TrendingBanners.tsx).
-- Until this is run, the admin product save retries without the flag, so
-- saving a product still works (the flag is then simply not stored, and
-- the banner stays hidden). Run this, then flag products as Trending in
-- /admin — nothing shows in the banner until at least one product is flagged.

alter table products add column if not exists is_trending boolean not null default false;
