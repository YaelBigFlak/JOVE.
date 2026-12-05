export type PaymentProvider =
  "stripe" | "mercadopago" | "paypal" | "kueski" | "aplazo" | "bitcoin-provider";

export type RequestedPaymentMethodId =
  "card" | "mercadopago" | "paypal" | "oxxo" | "kueski" | "aplazo" | "bitcoin";

export interface RequestedPaymentMethod {
  id: RequestedPaymentMethodId;
  name: string;
  description: string;
  provider: PaymentProvider;
}

export const requestedPaymentMethods: readonly RequestedPaymentMethod[] = [
  {
    id: "card",
    name: "Tarjeta de crédito o débito",
    description:
      "Visa, Mastercard y American Express. Meses sin intereses para tarjetas de crédito elegibles, según el proveedor.",
    provider: "stripe",
  },
  {
    id: "mercadopago",
    name: "Mercado Pago",
    description: "Paga con las opciones disponibles en tu cuenta de Mercado Pago.",
    provider: "mercadopago",
  },
  {
    id: "paypal",
    name: "PayPal",
    description: "Continúa de forma segura con tu cuenta de PayPal.",
    provider: "paypal",
  },
  {
    id: "oxxo",
    name: "Pago en OXXO",
    description:
      "Genera una ficha para pagar en efectivo. El pedido se confirma después de validar el pago.",
    provider: "stripe",
  },
  {
    id: "kueski",
    name: "Kueski Pay",
    description: "Compra a plazos, sujeta a elegibilidad y aprobación de Kueski Pay.",
    provider: "kueski",
  },
  {
    id: "aplazo",
    name: "Aplazo",
    description: "Compra a plazos, sujeta a elegibilidad y aprobación de Aplazo.",
    provider: "aplazo",
  },
  {
    id: "bitcoin",
    name: "Bitcoin",
    description:
      "El importe, la red y el tipo de cambio se confirmarán con un proveedor de criptomonedas.",
    provider: "bitcoin-provider",
  },
] as const;

export function isRequestedPaymentMethodAvailable(
  method: RequestedPaymentMethod,
  connectedProviders: readonly PaymentProvider[],
) {
  return connectedProviders.includes(method.provider);
}
