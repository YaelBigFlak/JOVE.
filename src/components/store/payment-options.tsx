import {
  Bitcoin,
  CalendarClock,
  CreditCard,
  Landmark,
  ShieldCheck,
  Store,
  WalletCards,
} from "lucide-react";
import {
  isRequestedPaymentMethodAvailable,
  requestedPaymentMethods,
  type PaymentProvider,
  type RequestedPaymentMethodId,
} from "@/lib/payment-methods";

const icons = {
  card: CreditCard,
  mercadopago: WalletCards,
  paypal: WalletCards,
  oxxo: Store,
  kueski: CalendarClock,
  aplazo: CalendarClock,
  bitcoin: Bitcoin,
};

// A provider appears here only after its server integration and payment confirmation are ready.
const connectedProviders: readonly PaymentProvider[] = [];

type CheckoutPaymentMethod = "transfer" | RequestedPaymentMethodId | "";

interface PaymentOptionsProps {
  transferAvailable: boolean;
  bankDetails: string;
  reference: string;
  onReferenceChange: (value: string) => void;
  value: CheckoutPaymentMethod;
  onChange: (value: CheckoutPaymentMethod) => void;
  whatsappAction: React.ReactNode;
}

export function PaymentOptions({
  transferAvailable,
  bankDetails,
  reference,
  onReferenceChange,
  value,
  onChange,
  whatsappAction,
}: PaymentOptionsProps) {
  return (
    <section className="payment-section" aria-labelledby="payment-heading">
      <h2 id="payment-heading" className="mt-9">
        Método de pago
      </h2>

      {transferAvailable ? (
        <div className="transfer-payment">
          <label className="payment-option payment-option-available">
            <input
              type="radio"
              name="payment-method"
              value="transfer"
              checked={value === "transfer"}
              onChange={() => onChange("transfer")}
            />
            <Landmark aria-hidden="true" />
            <span className="payment-option-copy">
              <strong>Transferencia o depósito bancario</strong>
              <small>Tu pedido queda pendiente hasta validar el pago.</small>
            </span>
          </label>
          {value === "transfer" && (
            <div className="transfer-details">
              <div className="message whitespace-pre-line">{bankDetails}</div>
              <label className="form-label mt-4">
                Referencia de transferencia (opcional)
                <input
                  className="field"
                  value={reference}
                  maxLength={300}
                  onChange={(event) => onReferenceChange(event.target.value)}
                />
              </label>
            </div>
          )}
        </div>
      ) : (
        <div className="message payment-unavailable-message">
          <ShieldCheck size={20} aria-hidden="true" />
          <p>
            Los pagos aún no están habilitados. No realizaremos cargos ni crearemos un pedido hasta
            que la tienda configure y verifique un método de pago.
          </p>
          {whatsappAction}
        </div>
      )}

      <fieldset className="payment-methods">
        <legend>Métodos solicitados para JOVE</legend>
        <p className="payment-methods-intro">
          Estas opciones están pendientes de conexión. No pueden cobrar todavía y no te pediremos
          datos de tarjetas en esta página.
        </p>
        {requestedPaymentMethods.map((method) => {
          const Icon = icons[method.id];
          const available = isRequestedPaymentMethodAvailable(method, connectedProviders);
          return (
            <label
              className="payment-option"
              data-available={available ? "true" : "false"}
              key={method.id}
            >
              <input
                type="radio"
                name="payment-method"
                value={method.id}
                disabled={!available}
                checked={value === method.id}
                onChange={() => onChange(method.id)}
              />
              <Icon aria-hidden="true" />
              <span className="payment-option-copy">
                <strong>{method.name}</strong>
                <small>{method.description}</small>
                {method.id === "card" && (
                  <span className="card-brands" aria-label="Visa, Mastercard y American Express">
                    <span>VISA</span>
                    <span>Mastercard</span>
                    <span>AMEX</span>
                  </span>
                )}
              </span>
              {!available && <span className="payment-status">Pendiente</span>}
            </label>
          );
        })}
      </fieldset>
    </section>
  );
}
