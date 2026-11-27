import { useState } from "react";
import { SlidersHorizontal, Search } from "lucide-react";
import { useStore } from "./store-provider";
import { ProductCard } from "./product-card";
import { categories } from "@/lib/store";
import { isOnSale } from "@/lib/promotions";
export function Catalog({
  mode = "all",
  initialSearch = "",
}: {
  mode?: "all" | "kits" | "new" | "favorites" | "offers";
  initialSearch?: string;
}) {
  const { products, favorites } = useStore();
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState(initialSearch);
  const [max, setMax] = useState("");
  const [sort, setSort] = useState("popular");
  const titles = {
    all: "El cuidado que va contigo",
    kits: "Tu ritual, completo",
    new: "Lo nuevo en tu ritual",
    favorites: "Tus favoritos",
    offers: "Esenciales a un mejor precio",
  };
  const base = products.filter((p) =>
    mode === "offers"
      ? isOnSale(p)
      : mode === "kits"
      ? p.category === "Kits de cuidado facial"
      : mode === "favorites"
        ? favorites.includes(p.id)
        : true,
  );
  const filtered = base
    .filter(
      (p) =>
        (!category || p.category === category) &&
        (!max || p.price <= Number(max)) &&
        `${p.name} ${p.category} ${p.ingredients}`
          .toLocaleLowerCase("es")
          .includes(query.toLocaleLowerCase("es")),
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "new"
            ? b.created_at.localeCompare(a.created_at)
            : b.popularity - a.popularity,
    );
  return (
    <div className="container-jove">
      <div className="page-title">
        <span className="small-label">JOVE · {mode === "offers" ? "SELECCIÓN BLACK FRIDAY" : "ESENCIALES PARA TU PIEL"}</span>
        {mode === "offers" ? <h2 className="text-4xl">{titles[mode]}</h2> : <h1>{titles[mode]}</h1>}
        <p>{mode === "offers" ? "El precio rebajado ya está incluido. Sin código adicional." : "Pequeños momentos de cuidado. Grandes favoritos de cada día."}</p>
      </div>
      <div className="filters">
        <SlidersHorizontal size={17} />
        <input
          className="field"
          aria-label="Buscar productos"
          placeholder="Nombre o ingrediente…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {mode !== "kits" && (
          <select
            className="field"
            aria-label="Categoría"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        )}
        <input
          type="number"
          className="field !flex-none !min-w-0 w-32"
          min="0"
          placeholder="Precio máximo"
          aria-label="Precio máximo en MXN"
          value={max}
          onChange={(e) => setMax(e.target.value)}
        />
        <select
          className="field"
          aria-label="Ordenar productos"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="popular">Más populares</option>
          <option value="low">Precio: menor a mayor</option>
          <option value="high">Precio: mayor a menor</option>
          <option value="new">Más recientes</option>
        </select>
      </div>
      <p className="text-xs text-muted-foreground mb-6">{filtered.length} productos</p>
      {filtered.length ? (
        <div className="product-grid pb-16">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search className="mx-auto" />
          <h2>{mode === "favorites" ? "Guarda un poco de amor" : mode === "offers" && base.length === 0 ? "Sin ofertas disponibles por ahora" : "No encontramos productos"}</h2>
          <p>
            {mode === "favorites"
              ? "Tus esenciales favoritos aparecerán aquí."
              : "Prueba con otro nombre, categoría o precio."}
          </p>
        </div>
      )}
    </div>
  );
}
