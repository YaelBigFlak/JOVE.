import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import {
  Plus,
  Minus,
  Heart,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/store/store-provider";
import { ProductCard } from "@/components/store/product-card";
import { money, meta } from "@/lib/store";
import { storeQuery } from "@/lib/store-query";
export const Route = createFileRoute("/producto/$id")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(storeQuery);
    return data.products.find((p) => p.id === params.id) ?? null;
  },
  head: ({ loaderData }) =>
    meta(
      loaderData?.name ?? "Producto no disponible",
      loaderData?.description ?? "Consulta los esenciales de cuidado facial JOVE.",
    ),
  component: Detail,
});
function Detail() {
  const { id } = Route.useParams();
  const { products, reviews, add, favorites, toggleFavorite } = useStore();
  const p = products.find((p) => p.id === id);
  const [quantity, setQuantity] = useState(1);
  const [image, setImage] = useState(0);
  const [zoom, setZoom] = useState(false);
  if (!p)
    return (
      <div className="container-jove empty-state">
        <h1>Este esencial no está disponible</h1>
        <Button asChild className="mt-6">
          <Link to="/catalogo">Volver al catálogo</Link>
        </Button>
      </div>
    );
  const related = products.filter((r) => r.id !== p.id && r.category === p.category).slice(0, 4);
  const productReviews = reviews.filter((r) => r.product_id === p.id);
  return (
    <div className="container-jove">
      <div className="pt-6 text-xs text-muted-foreground">
        <Link to="/catalogo">Todos los productos</Link> / {p.category}
      </div>
      <div className="detail-layout">
        <div>
          <Button
            variant="ghost"
            className="!h-auto !p-0 w-full"
            aria-label="Ampliar fotografía"
            onClick={() => setZoom(true)}
          >
            <img src={p.images[image]} alt={p.name} className="detail-photo" />
          </Button>
          <div className="gallery-thumbs">
            {p.images.map((src, i) => (
              <Button
                key={src + i}
                variant="outline"
                className="!h-auto !p-0"
                onClick={() => setImage(i)}
                aria-label={`Ver fotografía ${i + 1}`}
              >
                <img src={src} alt={`${p.name}, foto ${i + 1}`} />
              </Button>
            ))}
          </div>
        </div>
        <div className="detail-copy">
          <span className="small-label">JOVE · {p.category}</span>
          <h1>{p.name}</h1>
          <div className="price">
            <span>{money(p.price)} MXN</span>
            {p.old_price && <del>{money(p.old_price)}</del>}
          </div>
          <p>{p.description}</p>
          <p>{p.presentation}</p>
          <div className="stock">
            {p.stock > 0 ? `Disponible · ${p.stock} unidades` : "Agotado"}
          </div>
          <div className="flex gap-3 items-center">
            <div className="quantity !mt-0">
              <Button
                variant="ghost"
                size="icon"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => q - 1)}
                aria-label="Disminuir cantidad"
              >
                <Minus />
              </Button>
              <span>{quantity}</span>
              <Button
                variant="ghost"
                size="icon"
                disabled={quantity >= p.stock}
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Aumentar cantidad"
              >
                <Plus />
              </Button>
            </div>
            <Button
              className="hero-btn flex-1"
              onClick={() => add(p, quantity)}
              disabled={p.stock === 0}
            >
              Agregar a mi bolsa
              <Plus />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => toggleFavorite(p.id)}
              aria-label="Guardar en favoritos"
            >
              <Heart fill={favorites.includes(p.id) ? "currentColor" : "none"} />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-5">Envío gratis a partir de $500 MXN.</p>
          <div className="detail-data">
            {[
              ["Beneficios", p.benefits],
              ["Ingredientes", p.ingredients],
              ["Modo de uso", p.usage],
              ["Presentación", p.presentation],
            ].map(([title, body]) => (
              <details key={title}>
                <summary>{title}</summary>
                <p>{body}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      <section className="section border-t border-border">
        <h2 className="text-3xl mb-5">Opiniones verificadas</h2>
        {productReviews.length ? (
          productReviews.map((r) => (
            <article className="review-item" key={r.id}>
              <span>{"★".repeat(r.rating)} · Compra verificada</span>
              <p>{r.body}</p>
              <strong>{r.author}</strong>
            </article>
          ))
        ) : (
          <p className="text-xs text-muted-foreground">
            Este producto aún no tiene opiniones de compras verificadas.
          </p>
        )}
      </section>
      {related.length > 0 && (
        <section className="section">
          <div className="section-heading">
            <h2>Completa tu ritual</h2>
          </div>
          <div className="product-grid">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        </section>
      )}
      <Dialog.Root open={zoom} onOpenChange={setZoom}>
        <Dialog.Portal>
          <Dialog.Overlay className="overlay" />
          <Dialog.Content className="zoom-dialog" aria-describedby={undefined}>
            <Dialog.Title className="sr-only">Galería de {p.name}</Dialog.Title>
            <TransformWrapper key={image} initialScale={1} minScale={1} maxScale={5}>
              {({ zoomIn, zoomOut, resetTransform }) => (
                <>
                  <div className="zoom-toolbar">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Foto anterior"
                      disabled={image === 0}
                      onClick={() => setImage((i) => i - 1)}
                    >
                      <ChevronLeft />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Acercar"
                      onClick={() => zoomIn()}
                    >
                      <ZoomIn />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Alejar"
                      onClick={() => zoomOut()}
                    >
                      <ZoomOut />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Restablecer zoom"
                      onClick={() => resetTransform()}
                    >
                      <RotateCcw />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Foto siguiente"
                      disabled={image >= p.images.length - 1}
                      onClick={() => setImage((i) => i + 1)}
                    >
                      <ChevronRight />
                    </Button>
                    <Dialog.Close asChild>
                      <Button variant="ghost" size="icon" aria-label="Cerrar galería">
                        <X />
                      </Button>
                    </Dialog.Close>
                  </div>
                  <div className="zoom-canvas">
                    <TransformComponent
                      wrapperClass="!w-full !h-full"
                      contentClass="!w-full !h-full !flex !items-center !justify-center"
                    >
                      <img src={p.images[image]} alt={p.name} />
                    </TransformComponent>
                  </div>
                </>
              )}
            </TransformWrapper>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
