import { createFileRoute } from "@tanstack/react-router";
import { BlackFriday } from "@/components/store/black-friday";
import { Catalog } from "@/components/store/catalog";
import { meta } from "@/lib/store";

export const Route = createFileRoute("/black-friday")({
  head: () => meta("Black Friday", "Descubre la selección Black Friday de JOVE: cuidado facial con los precios rebajados del catálogo en MXN. Envío gratis desde $500 MXN."),
  component: () => <><BlackFriday page /><Catalog mode="offers" /></>,
});