import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/store/catalog";
import { meta } from "@/lib/store";
export const Route = createFileRoute("/novedades")({
  head: () => meta("Novedades", "Descubre los nuevos esenciales de cuidado facial JOVE."),
  component: () => <Catalog mode="new" />,
});
