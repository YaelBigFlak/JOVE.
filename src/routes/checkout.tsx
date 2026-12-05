import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/store/store-provider";
import { BagSummary } from "@/components/store/bag";
import { PaymentOptions } from "@/components/store/payment-options";
import { supabase } from "@/integrations/supabase/client";
import { meta, money, whatsappUrl } from "@/lib/store";
import type { RequestedPaymentMethodId } from "@/lib/payment-methods";

export const Route = createFileRoute("/checkout")({
  head: () =>
    meta("Tu compra", "Revisa tu bolsa y completa los datos de entrega para tu pedido JOVE."),
  component: Checkout,
});

type CheckoutPaymentMethod = "transfer" | RequestedPaymentMethodId | "";

function Checkout() {
  const { bag, products, settings, coupon, clear } = useStore();
  const client = useQueryClient();
  const transferAvailable = Boolean(settings.transfer_enabled && settings.bank_details);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<{ folio: string; total: number } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>(
    transferAvailable ? "transfer" : "",
  );
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    postal: "",
    instructions: "",
    delivery: "estandar",
  });
  const [reference, setReference] = useState("");
  const [accept, setAccept] = useState(false);

  if (order) {
    return (
      <div className="container-jove content-page">
        <Check size={34} className="text-success mb-5" />
        <h1>Recibimos tu pedido</h1>
        <p>
          Tu pedido está pendiente de validar la transferencia. No se ha confirmado ningún pago.
        </p>
        <div className="message mb-6">
          <strong>Folio: {order.folio}</strong>
          <br />
          Total: {money(order.total)} MXN
          <br />
          {settings.bank_details}
        </div>
        <div className="flex gap-3 flex-wrap">
          <Button asChild>
            <a
              href={whatsappUrl(
                `Hola JOVE, mi pedido ${order.folio} está pendiente de validación. Total: ${money(order.total)} MXN. A nombre de ${customer.name}.`,
              )}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle />
              Enviar resumen por WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline">
            <Link to="/seguimiento">Seguimiento de pedido</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!bag.length) {
    return (
      <div className="container-jove empty-state">
        <h1 className="text-4xl">Tu bolsa está vacía</h1>
        <Button asChild className="mt-6">
          <Link to="/catalogo">Encontrar mis esenciales</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container-jove">
      <div className="page-title">
        <span className="small-label">MI BOLSA → ENTREGA → PEDIDO</span>
        <h1>Un paso más hacia tu ritual</h1>
      </div>
      <div className="checkout-layout">
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (!transferAvailable || paymentMethod !== "transfer" || !accept) return;
            setBusy(true);
            setError("");
            const { data, error: orderError } = await supabase.rpc("place_order", {
              _customer: customer,
              _items: bag.map((item) => ({ id: item.id, quantity: item.quantity })),
              _coupon: coupon,
              _reference: reference,
            });
            setBusy(false);
            if (orderError) {
              setError(orderError.message);
              return;
            }
            if (
              data &&
              typeof data === "object" &&
              !Array.isArray(data) &&
              typeof data["folio"] === "string" &&
              typeof data["total"] === "number"
            ) {
              setOrder({ folio: data["folio"], total: data["total"] });
              clear();
              await client.invalidateQueries({ queryKey: ["jove-store"] });
            }
          }}
        >
          <h2>Datos de entrega</h2>
          <div className="form-grid">
            {[
              ["name", "Nombre completo", "text"],
              ["phone", "Teléfono / WhatsApp", "tel"],
              ["email", "Correo electrónico", "email"],
              ["address", "Dirección de entrega", "text"],
              ["city", "Ciudad", "text"],
              ["postal", "Código postal", "text"],
            ].map(([key, label, type]) => {
              if (!key) return null;
              return (
                <label className="form-label" key={key}>
                  {label}
                  <input
                    className="field"
                    type={type}
                    required
                    minLength={key === "phone" ? 10 : key === "postal" ? 5 : 2}
                    maxLength={key === "postal" ? 5 : 200}
                    pattern={key === "postal" ? "[0-9]{5}" : undefined}
                    value={customer[key as keyof typeof customer]}
                    onChange={(event) =>
                      setCustomer((current) => ({ ...current, [key]: event.target.value }))
                    }
                  />
                </label>
              );
            })}
            <label className="form-label wide">
              Método de entrega
              <select
                className="field"
                value={customer.delivery}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, delivery: event.target.value }))
                }
              >
                <option value="estandar">Envío estándar a domicilio</option>
              </select>
            </label>
            <label className="form-label wide">
              Instrucciones adicionales (opcional)
              <textarea
                className="field"
                maxLength={500}
                value={customer.instructions}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, instructions: event.target.value }))
                }
              />
            </label>
          </div>

          <PaymentOptions
            transferAvailable={transferAvailable}
            bankDetails={settings.bank_details}
            reference={reference}
            onReferenceChange={setReference}
            value={paymentMethod}
            onChange={setPaymentMethod}
            whatsappAction={
              <Button asChild variant="link" className="px-0">
                <a
                  href={whatsappUrl(
                    "Hola JOVE, me gustaría consultar cómo comprar los productos de mi bolsa.",
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  Consultar disponibilidad por WhatsApp
                  <ArrowRight />
                </a>
              </Button>
            }
          />

          <label className="flex gap-2 items-start text-xs text-muted-foreground mt-6">
            <input
              type="checkbox"
              required
              checked={accept}
              onChange={(event) => setAccept(event.target.checked)}
            />
            <span>
              He leído el{" "}
              <Link className="underline" to="/politicas/$slug" params={{ slug: "privacidad" }}>
                aviso de privacidad
              </Link>{" "}
              y los{" "}
              <Link className="underline" to="/politicas/$slug" params={{ slug: "terminos" }}>
                términos y condiciones
              </Link>
              .
            </span>
          </label>
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          <Button
            type="submit"
            className="hero-btn mt-5 w-full"
            disabled={busy || !transferAvailable || paymentMethod !== "transfer" || !accept}
          >
            {busy ? "Validando pedido…" : "Crear pedido pendiente"}
            <ArrowRight />
          </Button>
        </form>
        <aside>
          <h2>Tu selección</h2>
          {bag.map((item) => {
            const product = products.find((product) => product.id === item.id);
            return product ? (
              <div className="bag-line" key={item.id}>
                <img src={product.images[0]} alt={product.name} />
                <div>
                  <h3>{product.name}</h3>
                  <p className="text-xs text-muted-foreground mt-2">
                    {item.quantity} × {money(product.price)}
                  </p>
                </div>
              </div>
            ) : null;
          })}
          <div className="mt-6">
            <BagSummary />
          </div>
        </aside>
      </div>
    </div>
  );
}
