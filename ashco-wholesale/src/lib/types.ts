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

export type Product = {
  id: string;
  name: string;
  description: string;
  price_pence: number;
  image_url: string | null;
  in_stock: boolean;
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
  address_line1: string;
  address_line2: string;
  city: string;
  county?: string;
  postcode: string;
  order_notes?: string;
};

export type Order = {
  id: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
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
