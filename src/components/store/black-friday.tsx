import { Link } from "@tanstack/react-router";
import { ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/jove-hero.asset.json";

export function BlackFriday({ page = false }: { page?: boolean }) {
  const Heading = page ? "h1" : "h2";
  return (
    <section className="black-friday-band" aria-label="Black Friday JOVE">
      <img src={hero.url} alt="Selección de sérum, crema y limpiador JOVE" loading={page ? "eager" : "lazy"} />
      <div className="container-jove black-friday-inner">
        <div className="black-friday-copy">
          <span className="black-friday-label"><Tag size={14} /> JOVE · OFERTAS SELECCIONADAS</span>
          <Heading>Black Friday</Heading>
          <p className="black-friday-subtitle">Más cuidado. <em>Un mejor precio.</em></p>
          <p>Tus esenciales favoritos, con los precios rebajados del catálogo.</p>
          {!page && (
            <Button asChild className="hero-btn">
              <Link to="/black-friday">Descubrir ofertas <ArrowRight size={16} /></Link>
            </Button>
          )}
          <span className="black-friday-note">Precios en MXN · Envío gratis desde $500 MXN</span>
        </div>
      </div>
    </section>
  );
}