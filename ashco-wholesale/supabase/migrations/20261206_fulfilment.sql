-- Ashco Wholesale — add fulfilment method + collection point to orders
-- Run once in the Supabase SQL Editor. NOT applied by this change.
--
-- Orders of £100–£500 can be collected from the shop; orders over £500 are
-- delivered personally by the shop. Until this is run, the checkout API
-- retries the order insert without these two fields, so orders still go
-- through (the fulfilment choice is then only in the confirmation emails,
-- not the order record).

alter table orders add column if not exists fulfilment_method text;
alter table orders add column if not exists collection_point text;
