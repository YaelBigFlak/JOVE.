import { createFileRoute } from "@tanstack/react-router";
import { Catalog } from "@/components/store/catalog";
import { meta } from "@/lib/store";
export const Route = createFileRoute("/catalogo")({
  validateSearch: (s: Record<string, unknown>): { q?: string } =>
    typeof s["q"] === "string" ? { q: s["q"] } : {},
  head: () =>
    meta(
      "Todos los productos",
      "Explora los productos JOVE por categoría, ingrediente y precio. Cuidado facial en MXN.",
    ),
  component: Page,
});
function Page() {
  const { q } = Route.useSearch();
  return <Catalog key={q ?? ""} initialSearch={q ?? ""} />;
}
