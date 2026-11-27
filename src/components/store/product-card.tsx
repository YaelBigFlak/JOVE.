import { Link } from "@tanstack/react-router";
import { Heart, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { money, type Product } from "@/lib/store";
import { useStore } from "./store-provider";
export function ProductCard({ product: p }: { product: Product }) {
  const { favorites, toggleFavorite, add } = useStore();
  return (
    <article>
      <div className="product-photo">
        <Link to="/producto/$id" params={{ id: p.id }}>
          <img src={p.images[0]} alt={p.name} loading="lazy" />
        </Link>
        {p.old_price && (
          <span className="product-badge">−{Math.round((1 - p.price / p.old_price) * 100)}%</span>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="favorite-btn"
          aria-label={`${favorites.includes(p.id) ? "Quitar" : "Guardar"} ${p.name} en favoritos`}
          title="Favoritos"
          onClick={() => toggleFavorite(p.id)}
        >
          <Heart
            fill={favorites.includes(p.id) ? "currentColor" : "none"}
            className={favorites.includes(p.id) ? "text-primary" : ""}
          />
        </Button>
      </div>
      <div className="product-info">
        <p className="product-category">{p.category}</p>
        <Link to="/producto/$id" params={{ id: p.id }}>
          <h3 className="product-name">{p.name}</h3>
        </Link>
        <p className="product-description">
          {p.presentation} · {p.stock > 0 ? "Cuidado diario" : "Agotado"}
        </p>
        <div className="price">
          <span>{money(p.price)} MXN</span>
          {p.old_price && <del>{money(p.old_price)}</del>}
        </div>
        <Button
          variant="outline"
          className="add-button"
          onClick={() => add(p)}
          disabled={p.stock === 0}
        >
          <Plus />
          {p.stock > 0 ? "Agregar a mi bolsa" : "Agotado"}
        </Button>
      </div>
    </article>
  );
}
