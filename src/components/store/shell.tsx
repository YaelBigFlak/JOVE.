import { Link, useNavigate } from "@tanstack/react-router";
import {
  Search,
  Heart,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  Truck,
  MessageCircle,
  ArrowRight,
  Instagram,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useStore } from "./store-provider";
import { Bag } from "./bag";
import { whatsappUrl } from "@/lib/store";
const nav = [
  ["/black-friday", "Black Friday"],
  ["/catalogo", "Todos los productos"],
  ["/kits", "Kits & rutinas"],
  ["/novedades", "Novedades"],
  ["/tutorial", "Tutorial"],
  ["/nosotros", "Nuestra esencia"],
] as const;
export function StoreShell({ children }: { children: ReactNode }) {
  const { bag, setBagOpen } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  return (
    <>
      <Link to="/black-friday" className="black-friday-announcement">
        <span>BLACK FRIDAY · JOVE</span> Descubre los esenciales en oferta <ArrowRight size={13} />
      </Link>
      <div className="announcement">
        <Truck size={13} />
        Envío gratis en compras a partir de $500 MXN<span>·</span>Un pequeño ritual, un gran cuidado
      </div>
      <header>
        <div className="container-jove header-main">
          <Button
            className="mobile-menu"
            variant="ghost"
            size="icon"
            aria-label="Abrir menú"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
          <Link to="/" className="brand" aria-label="JOVE Inicio">
            JOVE<small>SKIN CARE & SELF LOVE</small>
          </Link>
          <nav className="nav">
            {nav.map(([to, label]) => (
              <Link key={to} to={to} activeProps={{ className: "active" }}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Buscar productos"
              title="Buscar"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Search />
            </Button>
            <Button asChild variant="ghost" size="icon">
              <Link to="/favoritos" aria-label="Mis favoritos" title="Favoritos">
                <Heart />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" className="admin-icon">
              <Link to="/admin" aria-label="Administración" title="Administración">
                <UserRound />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="icon-control"
              aria-label="Abrir mi bolsa"
              title="Mi bolsa"
              onClick={() => setBagOpen(true)}
            >
              <ShoppingBag />
              {bag.length > 0 && (
                <span className="bag-count">{bag.reduce((s, i) => s + i.quantity, 0)}</span>
              )}
            </Button>
          </div>
        </div>
        {menuOpen && (
          <nav className="mobile-nav">
            {nav.map(([to, label]) => (
              <Link key={to} to={to} onClick={() => setMenuOpen(false)}>
                {label}
              </Link>
            ))}
            <Link to="/admin" onClick={() => setMenuOpen(false)}>
              Administración
            </Link>
          </nav>
        )}
        {searchOpen && (
          <div className="container-jove search-box">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate({ to: "/catalogo", search: { q: search } });
                setSearchOpen(false);
              }}
            >
              <input
                autoFocus
                className="field"
                placeholder="Busca tu próximo esencial, ingrediente…"
                aria-label="Buscar por nombre o ingrediente"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Button type="submit" size="icon" aria-label="Ver resultados">
                <ArrowRight />
              </Button>
            </form>
          </div>
        )}
      </header>
      <main>{children}</main>
      <footer className="footer">
        <div className="container-jove">
          <div className="footer-grid">
            <div className="footer-brand">
              <Link to="/" className="brand">
                JOVE
              </Link>
              <p>
                Cuidado para tu piel. Un momento para ti.
                <br />
                Esenciales que acompañan tu ritual diario.
              </p>
              <Button asChild variant="link" className="px-0 mt-3">
                <a href={whatsappUrl()} target="_blank" rel="noreferrer">
                  <MessageCircle />
                  Conversemos
                </a>
              </Button>
            </div>
            <div>
              <h4>Explora JOVE</h4>
              <div className="footer-links">
                <Link to="/catalogo">Todos los productos</Link>
                <Link to="/kits">Kits & rutinas</Link>
                <Link to="/nosotros">Quiénes somos</Link>
                <Link to="/contacto">Contacto</Link>
                <Link to="/seguimiento">Seguimiento de pedido</Link>
                <Link to="/tutorial">Tutorial de aplicación</Link>
              </div>
            </div>
            <div>
              <h4>Estamos para ti</h4>
              <div className="footer-links">
                <Link to="/preguntas">Preguntas frecuentes</Link>
                <Link to="/politicas/$slug" params={{ slug: "envios" }}>
                  Políticas de envío
                </Link>
                <Link to="/politicas/$slug" params={{ slug: "devoluciones" }}>
                  Devoluciones
                </Link>
                <Link to="/politicas/$slug" params={{ slug: "privacidad" }}>
                  Aviso de privacidad
                </Link>
                <Link to="/politicas/$slug" params={{ slug: "terminos" }}>
                  Términos y condiciones
                </Link>
              </div>
            </div>
            <div>
              <h4>Tu cuidado, más cerca</h4>
              <p className="!mt-0">Recibe asesoría para encontrar los esenciales de tu rutina.</p>
              <Button asChild variant="outline" size="sm" className="mt-4">
                <a href={whatsappUrl()} target="_blank" rel="noreferrer">
                  Asesoría por WhatsApp
                  <ArrowRight />
                </a>
              </Button>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} JOVE. Cuidado facial con intención.</span>
            <span>Hecho con amor, para tu piel. · México</span>
          </div>
        </div>
      </footer>
      <Button asChild className="whatsapp" size="icon">
        <a
          href={whatsappUrl()}
          target="_blank"
          rel="noreferrer"
          aria-label="Asesoría por WhatsApp"
          title="Asesoría por WhatsApp"
        >
          <MessageCircle />
        </a>
      </Button>
      <Bag />
    </>
  );
}
