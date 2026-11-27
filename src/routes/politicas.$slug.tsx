import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/components/store/store-provider";
import { meta, money } from "@/lib/store";
const titles: Record<string, string> = {
  envios: "Políticas de envío",
  devoluciones: "Políticas de devolución",
  privacidad: "Aviso de privacidad",
  terminos: "Términos y condiciones",
};
export const Route = createFileRoute("/politicas/$slug")({
  head: ({ params }) =>
    meta(
      titles[params.slug] ?? "Información de compra",
      "Información sobre compras, privacidad y entregas en JOVE.",
    ),
  component: Policies,
});
function Policies() {
  const { slug } = Route.useParams();
  const { settings } = useStore();
  return (
    <div className="container-jove content-page">
      <h1>{titles[slug] ?? "Información no disponible"}</h1>
      {slug === "envios" ? (
        <>
          <p>
            El envío estándar es gratuito a partir de {money(settings.free_shipping)} MXN después de
            descuentos. Para pedidos menores, la tarifa es {money(settings.shipping_fee)} MXN.
          </p>
          <p>
            Los plazos de entrega y las zonas de cobertura se confirmarán con la tienda antes de
            activar las compras. Cuando tu pedido se envíe, podrás consultar la guía en Seguimiento
            de pedido.
          </p>
        </>
      ) : slug === "devoluciones" ? (
        <>
          <p>
            Para consultar un cambio, una devolución o un producto recibido con incidencias,
            comunícate con JOVE e incluye tu folio de pedido.
          </p>
          <p>
            Los plazos, condiciones y procedimiento de devolución están pendientes de confirmación
            por la tienda antes de activar las compras.
          </p>
        </>
      ) : slug === "privacidad" ? (
        <>
          <p>
            Los datos solicitados durante la compra se utilizan para registrar tu pedido y coordinar
            la entrega: nombre, correo, teléfono, dirección e instrucciones.
          </p>
          <p>
            JOVE no solicita ni almacena números completos de tarjeta, códigos CVV o contraseñas
            bancarias. La bolsa y los favoritos se guardan en tu navegador.
          </p>
          <p>
            El responsable legal, los medios para ejercer derechos de privacidad y los plazos de
            conservación están pendientes de completar antes de activar las compras. Para consultas,
            contacta con JOVE por WhatsApp.
          </p>
        </>
      ) : slug === "terminos" ? (
        <>
          <p>
            Los precios están expresados en pesos mexicanos. La disponibilidad se valida al
            registrar el pedido. Un pedido por transferencia permanece pendiente hasta la
            verificación del pago.
          </p>
          <p>
            Los datos legales de la tienda, las condiciones completas de venta y la política de
            cancelación están pendientes de completar antes de activar las compras.
          </p>
        </>
      ) : (
        <p>Consulta las páginas de información desde el pie de página.</p>
      )}
    </div>
  );
}
