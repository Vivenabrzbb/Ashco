export type ProductTag = 'none' | 'clearance' | 'trending' | 'new' | 'offer';

export const TAG_LABELS: Record<Exclude<ProductTag, 'none'>, string> = {
  clearance: 'Clearance',
  trending: 'Trending',
  new: 'New in',
  offer: 'Offer',
};
export type OrderStatus = 'pending' | 'confirmed' | 'paid' | 'cancelled';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  paid: 'Paid',
  cancelled: 'Cancelled',
};
// Suggested categories shown in the admin dropdown/autocomplete — not a hard limit,
// you can type any category name and it'll be remembered.
export const SUGGESTED_CATEGORIES = [
  'Drinks',
  'Soft Drinks',
  'Snacks',
  'Confectionery',
  'American Products',
  'American Drinks',
  'Polish Beers',
  'Coffee',
  'Household',
  'Grocery',
  'Frozen',
  'Bakery',
  'Pet Care',
];

// Optional suggested sub-categories per category, shown in admin once a category is picked.
// Purely a convenience list — any subcategory text is allowed, this just speeds up entry.
export const SUGGESTED_SUBCATEGORIES: Record<string, string[]> = {
  Drinks: ['Carbonates', 'Energy Drinks', 'Milkshakes', 'Sports & Isotonic', 'Water', 'Juice'],
  'Soft Drinks': ['Coca-Cola', 'Pepsi', 'Energy Drinks', 'Water', 'Juice'],
  Snacks: ['Crisps', 'Nuts', 'Popcorn'],
  Confectionery: ['Chocolate', 'Sweets', 'Gum', 'Mints', 'Bagged Sweets'],
  'American Products': ['Candy', 'Soda', 'Snacks'],
  'American Drinks': ['Soda', 'Energy Drinks', 'Juice'],
  'Polish Beers': ['Lager', 'Wheat Beer', 'Non-Alcoholic'],
  Coffee: ['Instant', 'Ground', 'Beans', 'Pods'],
  Household: ['Cleaning', 'Toiletries', 'Batteries', 'Pet Care'],
  Grocery: ['Tinned Goods', 'Sauces', 'Baking'],
  Frozen: ['Ice Cream', 'Ready Meals'],
  Bakery: ['Bread', 'Cakes', 'Pastries'],
};

// UK standard VAT rate. Change this one number if the rate ever changes.
export const VAT_RATE = 0.2;

// Order limits, applied to the subtotal BEFORE VAT (confirmed by the shop owner, 6 Dec 2026).
export const MIN_ORDER_SUBTOTAL_PENCE = 10000; // £100
export const MAX_ORDER_SUBTOTAL_PENCE = 1000000; // £10,000

// Fulfilment (confirmed by the shop owner, 6 Dec 2026):
// minimum order £100. Orders of £100–£500 can be collected from the shop;
// orders over £500 are delivered personally by the shop (not a courier).
// No delivery fee is charged at checkout — the delivery charge is confirmed
// when the shop contacts the customer to confirm the order.
export type FulfilmentMethod = 'collection' | 'delivery';

export const COLLECTION_MAX_SUBTOTAL_PENCE = 50000; // £500

export const COLLECTION_POINT = {
  name: 'Ashco Wholesale Ltd',
  address_line1: '11 London Road',
  city: 'Horndean',
  county: 'Hampshire',
  postcode: 'PO8 0BN',
  phone: '07495 858880 / 07702 289782',
};

export const COLLECTION_POINT_ADDRESS =
  'Ashco Wholesale Ltd, 11 London Road, Horndean PO8 0BN';

export const FULFILMENT_LABELS: Record<FulfilmentMethod, string> = {
  collection: 'Collect from shop',
  delivery: 'Deliver to me',
};

export type Product = {
  id: string;
  name: string;
  description: string;
  price_pence: number;
  image_url: string | null;
  in_stock: boolean;
  // Flagged as Trending in /admin — shows in the "Trending now" banner on
  // the homepage. Added 6 Dec 2026; see supabase/migrations/20261206_is_trending.sql.
  is_trending: boolean;
  tag: ProductTag;
  category: string;
  subcategory: string | null;
  vat_exempt: boolean;
  created_at: string;
};

export type CartLine = {
  product_id: string;
  name: string;
  price_pence: number;
  quantity: number;
};

export type CheckoutPayload = {
  items: { product_id: string; quantity: number }[];
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  fulfilment_method: FulfilmentMethod;
  // Delivery address — required for delivery, not sent for collection
  // (the API fills in the collection point instead).
  address_line1?: string;
  address_line2?: string;
  city?: string;
  county?: string;
  postcode?: string;
  order_notes?: string;
};

export type Order = {
  id: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  fulfilment_method: FulfilmentMethod | null; // null on orders placed before fulfilment was recorded
  collection_point: string | null;
  address_line1: string;
  address_line2: string | null;
  city: string;
  county: string | null;
  postcode: string;
  order_notes: string | null;
  status: string;
  subtotal_pence: number;
  vat_pence: number;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price_pence: number;
  quantity: number;
  vat_pence: number;
  vat_exempt: boolean;
};

export function formatGBP(pence: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(pence / 100);
}

// Very light UK postcode sanity check (not exhaustive, just catches typos)
export function isLikelyUkPostcode(value: string): boolean {
  const re = /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i;
  return re.test(value.trim());
}
