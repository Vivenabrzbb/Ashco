-- Ashco Wholesale — add County + Order notes to orders
-- Run once in the Supabase SQL Editor. NOT applied by this change.
--
-- The live checkout already collects County (optional) and Order notes
-- (optional), so the live database may already have these columns — in that
-- case this is a no-op. Safe to run multiple times thanks to `if not exists`.
-- Until it is run, the checkout API retries the order insert without these
-- two fields, so orders still go through (the details are then only in the
-- confirmation email, not the order record).

alter table orders add column if not exists county text;
alter table orders add column if not exists order_notes text;
