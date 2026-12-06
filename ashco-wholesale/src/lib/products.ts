import type { Product } from './types';

// Flavours are a naming convention, not a data model: in the product editor,
// use "Range - Flavour" for related items (e.g. "Monster - Original").
// Products sharing a range title (and category) are grouped together.
export function groupProducts(products: Product[]) {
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

// Find the flavour group containing the given product id.
// Every product belongs to exactly one group (singletons group alone).
export function findProductGroup(products: Product[], productId: string) {
  for (const [key, group] of groupProducts(products)) {
    if (group.varieties.some((p) => p.id === productId)) {
      return { key, ...group };
    }
  }
  return null;
}
