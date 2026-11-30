import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Leaf, Truck, ShieldCheck, Heart, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/store/store-provider";
import { ProductCard } from "@/components/store/product-card";
import { meta } from "@/lib/store";
import hero from "@/assets/jove-hero.asset.json";
import modelWithProducts from "@/assets/jove-modelo-productos.jpg";
import { BlackFriday } from "@/components/store/black-friday";
import { RoutineTutorial } from "@/components/store/routine-tutorial";
export const Route = createFileRoute("/")({
  head: () =>
    meta(
      "Cuidado facial con intención",
      "Descubre JOVE: esenciales de skin care, sérums, hidratantes y rutinas para cuidar tu piel. Envío gratis desde $500 MXN.",
    ),
  component: Home,
});
function Home() {
  const { products, reviews } = useStore();
  return (
    <>
      <section className="hero">
        <img
          className="hero-image"
          src={hero.url}
          alt="Esenciales de cuidado facial JOVE sobre una base de piedra"
          fetchPriority="high"
        />
        <div className="container-jove hero-inner">
          <div className="hero-copy">
            <div className="eyebrow">TU PIEL. TU RITUAL. TU MOMENTO.</div>
            <h1>
              JOVE, el cuidado
              <br />
              que tu piel
              <br />
              <em>merece.</em>
            </h1>
            <p>
              Descubre el poder de lo esencial.
              <br />
              Cuidado facial que se siente bien, por dentro y por fuera.
            </p>
            <Button asChild className="hero-btn">
              <Link to="/catalogo">
                Comprar ahora
                <ArrowRight size={16} />
              </Link>
            </Button>
          </div>
          <span className="hero-bottom">
            <Leaf size={13} />
            BELLEZA EN LO ESENCIAL
          </span>
          <div className="hero-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
      </section>
      <div className="container-jove">
        <div className="benefits">
          {[
            [Leaf, "Cuidado consciente", "Esenciales para tu rutina"],
            [Truck, "Envío protegido", "Hasta la puerta de tu casa"],
            [Heart, "Amor por tu piel", "Tu bienestar, primero"],
            [ShieldCheck, "Compra con confianza", "Sin guardar datos bancarios"],
          ].map(([Icon, title, copy]) => {
            const I = Icon as typeof Leaf;
            return (
              <div className="benefit" key={String(title)}>
                <I />
                <div>
                  <strong>{String(title)}</strong>
                  <span>{String(copy)}</span>
                </div>
              </div>
            );
          })}
        </div>
        <BlackFriday />
        <section className="section">
          <div className="section-heading">
            <div>
              <span className="small-label">LOS ESENCIALES DE TU RUTINA</span>
              <h2>Un poco de amor para tu piel</h2>
              <p>Encuentra ese esencial que hace la diferencia en tu día.</p>
            </div>
            <Link className="text-link" to="/catalogo">
              Ver todos
              <ArrowRight size={13} />
            </Link>
          </div>
          <div className="product-grid">
            {products
              .filter((p) => p.featured)
              .slice(0, 4)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </section>
      </div>
      <section className="model-story" aria-labelledby="model-story-title">
        <div className="model-story-photo">
          <img
            src={modelWithProducts}
            alt="Modelo presentando el sérum, la crema y el limpiador facial JOVE"
            loading="lazy"
            width={1200}
            height={1504}
          />
        </div>
        <div className="model-story-copy">
          <span className="small-label">TU MOMENTO JOVE</span>
          <h2 id="model-story-title">
            Esenciales que puedes ver.
            <br />
            <em>Un ritual que puedes sentir.</em>
          </h2>
          <p>
            Conoce las texturas y presentaciones de nuestra colección. Elige cada paso de acuerdo
            con tu piel y convierte tu cuidado diario en un momento para ti.
          </p>
          <ol className="model-story-steps" aria-label="Pasos de una rutina básica">
            <li>
              <span>01</span>
              <strong>Limpia</strong>
            </li>
            <li>
              <span>02</span>
              <strong>Trata</strong>
            </li>
            <li>
              <span>03</span>
              <strong>Hidrata</strong>
            </li>
          </ol>
          <Button asChild variant="outline" className="model-story-button">
            <Link to="/catalogo">
              Conocer los 15 esenciales
              <ArrowRight size={16} />
            </Link>
          </Button>
        </div>
      </section>
      <RoutineTutorial />
      <section className="ritual-band">
        <img src={hero.url} alt="Rutina completa de cuidado facial JOVE" loading="lazy" />
        <div className="container-jove w-full">
          <div className="ritual-copy">
            <span className="small-label">MEJOR JUNTOS</span>
            <h2>
              Tu ritual completo.
              <br />
              <em>Un momento solo para ti.</em>
            </h2>
            <p>
              Esenciales que se complementan. Descubre nuestros kits y encuentra tu nueva rutina
              favorita.
            </p>
            <Button asChild variant="outline" className="hero-btn">
              <Link to="/kits">
                Descubrir los kits
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <div className="container-jove">
        <section className="section">
          <div className="section-heading">
            <div>
              <span className="small-label">LO NUEVO EN JOVE</span>
              <h2>Nuevos favoritos, mismo cuidado</h2>
            </div>
            <Link className="text-link" to="/novedades">
              Explorar novedades
              <ArrowRight size={13} />
            </Link>
          </div>
          <div className="product-grid">
            {products
              .filter((p) => !p.featured && p.category !== "Kits de cuidado facial")
              .slice(0, 4)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </section>
        <section className="section border-t border-border">
          <div className="empty-reviews">
            <Quote size={28} />
            <span className="small-label">EXPERIENCIAS REALES</span>
            <h2 className="text-3xl">El cuidado se comparte</h2>
            {reviews.length === 0 ? (
              <p>Las opiniones de compras verificadas aparecerán aquí.</p>
            ) : (
              <div className="review-list mt-6">
                {reviews.map((r) => (
                  <article key={r.id} className="review-item">
                    <span>{"★".repeat(r.rating)}</span>
                    <p>{r.body}</p>
                    <strong>{r.author}</strong>
                    <span> · Compra verificada</span>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
