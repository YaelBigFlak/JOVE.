import { describe, it, expect } from "vitest";
import { shippingFor, limitQuantity } from "@/lib/store";
describe("JOVE shopping rules", () => {
  it("grants free shipping starting at 500 MXN", () => {
    expect(shippingFor(500)).toBe(0);
    expect(shippingFor(499)).toBe(99);
    expect(shippingFor(750)).toBe(0);
  });
  it("never adds quantities above available stock", () => {
    expect(limitQuantity(25, 24)).toBe(24);
    expect(limitQuantity(2, 0)).toBe(0);
    expect(limitQuantity(-1, 24)).toBe(0);
  });
});
