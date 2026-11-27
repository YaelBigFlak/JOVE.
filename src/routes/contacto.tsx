import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { meta, whatsappUrl } from "@/lib/store";
export const Route = createFileRoute("/contacto")({
  head: () =>
    meta(
      "Contacto",
      "Habla con JOVE por WhatsApp para consultar productos, pedidos y cuidado facial.",
    ),
  component: () => (
    <div className="container-jove content-page">
      <span className="small-label">ESTAMOS PARA TI</span>
      <h1>Conversemos sobre tu piel</h1>
      <p>
        ¿Tienes dudas sobre un producto o tu pedido? Escríbenos por WhatsApp y cuéntanos qué
        necesitas.
      </p>
      <p>WhatsApp: +52 56 1847 2027</p>
      <Button asChild className="mt-4">
        <a href={whatsappUrl()} target="_blank" rel="noreferrer">
          <MessageCircle />
          Escribir a JOVE
        </a>
      </Button>
    </div>
  ),
});
