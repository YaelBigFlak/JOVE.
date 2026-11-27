import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/store/catalog";
import { meta } from "@/lib/store";
export const Route = createFileRoute("/favoritos")({
  head: () => meta("Mis favoritos", "Tu selección personal de esenciales de cuidado facial JOVE."),
  component: () => <Catalog mode="favorites" />,
});
