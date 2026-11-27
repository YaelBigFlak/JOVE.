import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/store/catalog";
import { meta } from "@/lib/store";
export const Route = createFileRoute("/kits")({
  head: () =>
    meta("Kits & rutinas", "Encuentra tu rutina completa con los kits de cuidado facial JOVE."),
  component: () => <Catalog mode="kits" />,
});
