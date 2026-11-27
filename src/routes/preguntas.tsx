import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/components/store/store-provider";
import { meta, money } from "@/lib/store";
export const Route = createFileRoute("/preguntas")({
  head: () =>
    meta("Preguntas frecuentes", "Resuelve tus dudas sobre envíos, productos y compras en JOVE."),
  component: FAQ,
});
function FAQ() {
  const { settings } = useStore();
  return (
    <div className="container-jove content-page">
      <h1>Un cuidado sin dudas</h1>
      <div className="detail-data">
        {[
          [
            "¿Cuándo es gratis el envío?",
            `El envío estándar es gratuito desde ${money(settings.free_shipping)} MXN después de descuentos. Para compras menores, la tarifa es ${money(settings.shipping_fee)} MXN.`,
          ],
          [
            "¿Cómo puedo consultar mi pedido?",
            "Utiliza el folio y el correo de tu compra en la página Seguimiento de pedido.",
          ],
          [
            "¿Qué método de pago puedo utilizar?",
            settings.transfer_enabled
              ? "La transferencia bancaria está disponible. Los pedidos permanecen pendientes hasta validar el pago."
              : "Los pagos aún no están habilitados. Consulta con JOVE por WhatsApp antes de realizar cualquier transferencia.",
          ],
          [
            "¿Cómo elegir los productos de mi rutina?",
            "Consulta los ingredientes y el modo de uso de cada producto. Para necesidades específicas de tu piel, busca orientación de un dermatólogo.",
          ],
          [
            "¿Puedo cambiar la cantidad en mi bolsa?",
            "Sí. Puedes ajustar las cantidades o retirar productos antes de confirmar tu pedido, dentro de las existencias disponibles.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
