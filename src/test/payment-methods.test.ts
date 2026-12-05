import { describe, expect, it } from "vitest";
import { isRequestedPaymentMethodAvailable, requestedPaymentMethods } from "@/lib/payment-methods";

describe("JOVE requested payment methods", () => {
  it("includes exactly the seven methods requested for the Mexico checkout", () => {
    expect(requestedPaymentMethods.map((method) => method.id)).toEqual([
      "card",
      "mercadopago",
      "paypal",
      "oxxo",
      "kueski",
      "aplazo",
      "bitcoin",
    ]);
  });

  it("never enables a charge before its provider is connected", () => {
    for (const method of requestedPaymentMethods) {
      expect(isRequestedPaymentMethodAvailable(method, [])).toBe(false);
    }
  });

  it("enables only the methods whose own provider is connected", () => {
    expect(isRequestedPaymentMethodAvailable(requestedPaymentMethods[0]!, ["stripe"])).toBe(true);
    expect(isRequestedPaymentMethodAvailable(requestedPaymentMethods[1]!, ["stripe"])).toBe(false);
    expect(isRequestedPaymentMethodAvailable(requestedPaymentMethods[2]!, ["paypal"])).toBe(true);
  });
});
