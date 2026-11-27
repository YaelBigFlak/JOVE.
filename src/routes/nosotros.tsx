import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { meta } from "@/lib/store";
export const Route = createFileRoute("/nosotros")({
  head: () =>
    meta(
      "Nuestra esencia",
      "Conoce JOVE, una selección de esenciales para un cuidado facial con intención.",
    ),
  component: () => (
    <div className="container-jove content-page">
      <span className="small-label">NUESTRA ESENCIA</span>
      <h1>JOVE. Un momento para ti.</h1>
      <p>
        Creemos que el cuidado facial puede ser un ritual sencillo y personal. JOVE reúne esenciales
        para acompañar ese momento de pausa que dedicas a tu piel.
      </p>
      <h2>Lo esencial, con intención</h2>
      <p>
        De la limpieza a la hidratación, cada paso de tu rutina cuenta. Nuestra colección te invita
        a encontrar lo que va contigo, sin complicaciones.
      </p>
      <p>
        Consulta los ingredientes y el modo de uso antes de elegir. Si tienes una condición de la
        piel o dudas sobre una fórmula, consulta a tu dermatólogo.
      </p>
      <Button asChild className="mt-5">
        <Link to="/catalogo">Encuentra tus esenciales</Link>
      </Button>
    </div>
  ),
});
