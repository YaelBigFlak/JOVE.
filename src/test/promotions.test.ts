import { describe, expect, it } from "vitest";
import { isOnSale } from "@/lib/promotions";

describe("Black Friday catalog selection", () => {
  it("only highlights existing reductions on available products", () => {
    expect(isOnSale({ price: 250, old_price: 300, stock: 2 })).toBe(true);
    expect(isOnSale({ price: 250, old_price: null, stock: 2 })).toBe(false);
    expect(isOnSale({ price: 250, old_price: 250, stock: 2 })).toBe(false);
    expect(isOnSale({ price: 250, old_price: 200, stock: 2 })).toBe(false);
    expect(isOnSale({ price: 250, old_price: 300, stock: 0 })).toBe(false);
  });
});