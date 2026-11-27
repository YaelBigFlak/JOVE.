import type { Product } from "./store";

// Promotions reflect catalog prices; this module never changes checkout totals.
export const isOnSale = (product: Pick<Product, "price" | "old_price" | "stock">) =>
  product.old_price !== null && product.old_price > product.price && product.stock > 0;