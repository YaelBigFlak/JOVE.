import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowRight, Loader2, ShoppingBag, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/store/store-provider";
import { meta, money } from "@/lib/store";
import {
  getSkincareRecommendation,
  type AdvisorResult,
} from "@/lib/advisor.functions";

const SKIN_TYPES = ["Seca", "Grasa", "Mixta", "Normal", "Sensible"] as const;

export const Route = createFileRoute("/asesoria")({
  head: () =>
    meta(
      "Asesoría facial personalizada",
      "Describe tu tipo de piel y tus necesidades para recibir una rutina JOVE recomendada y cómo aplicarla paso a paso.",
    ),
  component: AsesoriaPage,
});

function AsesoriaPage() {
  const { products, add } = useStore();
  const recommendFn = useServerFn(getSkincareRecommendation);
  const [skinType, setSkinType] = useState<string>("Mixta");
  const [needs, setNeeds] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AdvisorResult | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (needs.trim().length < 5) {
      setError("Cuéntanos un poco más sobre tus necesidades (al menos 5 caracteres).");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data = await recommendFn({ data: { skinType, needs } });
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No pudimos generar tu recomendación. Intenta nuevamente.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-jove py-12 max-w-4xl">
      <div className="page-title">
        <span className="small-label">ASESORÍA PERSONALIZADA</span>
        <h1>Encuentra tu rutina ideal</h1>
        <p className="text-muted-foreground mt-3 max-w-2xl">
          Cuéntanos cómo sientes tu piel y qué te gustaría mejorar. Te recomendaremos esenciales de
          JOVE y el paso a paso para aplicarlos.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6 border border-border p-6 md:p-8 bg-card">
        <div>
          <span className="form-label block mb-3">¿Cuál es tu tipo de piel?</span>
          <div className="flex flex-wrap gap-2">
            {SKIN_TYPES.map((type) => (
              <Button
                key={type}
                type="button"
                variant={skinType === type ? "default" : "outline"}
                size="sm"
                onClick={() => setSkinType(type)}
              >
                {type}
              </Button>
            ))}
          </div>
        </div>

        <label className="form-label block">
          Describe tus necesidades y objetivos
          <textarea
            className="field mt-2 min-h-[120px]"
            required
            minLength={5}
            maxLength={1000}
            placeholder="Ej. Tengo brillo en la zona T, poros visibles y algunas manchas leves por el sol. Busco una rutina sencilla para mañana y noche."
            value={needs}
            onChange={(e) => setNeeds(e.target.value)}
          />
        </label>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <Button type="submit" disabled={busy} className="hero-btn">
          {busy ? (
            <>
              <Loader2 className="animate-spin" />
              Preparando tu rutina…
            </>
          ) : (
            <>
              <Sparkles />
              Recibir recomendación
              <ArrowRight />
            </>
          )}
        </Button>
      </form>

      {result && (
        <section className="mt-12 space-y-8" aria-live="polite">
          <div className="border-b border-border pb-6">
            <span className="small-label">TU RUTINA RECOMENDADA</span>
            <h2 className="text-2xl md:text-3xl mt-2">Diagnóstico y plan de aplicación</h2>
            <p className="text-muted-foreground mt-3 leading-relaxed">{result.summary}</p>
          </div>

          <div className="space-y-6">
            {result.steps.map((step) => {
              const product = products.find((p) => p.id === step.productId);
              if (!product) return null;
              return (
                <article
                  key={`${step.stepNumber}-${step.productId}`}
                  className="grid md:grid-cols-[160px_1fr] gap-6 border border-border p-5 bg-card"
                >
                  <Link to="/producto/$id" params={{ id: product.id }} className="block">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full aspect-square object-cover"
                    />
                  </Link>
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="small-label">
                        Paso {step.stepNumber} · {step.moment}
                      </span>
                      <span className="font-medium">{money(product.price)}</span>
                    </div>
                    <h3 className="text-xl">
                      <Link to="/producto/$id" params={{ id: product.id }} className="hover:underline">
                        {product.name}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted-foreground">{step.whyItHelps}</p>
                    <div className="bg-muted/50 p-4 text-sm">
                      <strong className="block mb-1">Cómo aplicarlo:</strong>
                      <p className="text-muted-foreground">{step.howToApply}</p>
                    </div>
                    <div className="flex flex-wrap gap-3 pt-1">
                      <Button size="sm" onClick={() => add(product, 1)}>
                        <ShoppingBag />
                        Agregar a mi bolsa
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link to="/producto/$id" params={{ id: product.id }}>
                          Ver producto
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {result.tips.length > 0 && (
            <div className="border border-border p-6 bg-card">
              <h3 className="text-lg mb-3">Consejos para mejores resultados</h3>
              <ul className="list-disc pl-5 space-y-2 text-sm text-muted-foreground">
                {result.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-xs text-muted-foreground">{result.disclaimer}</p>
        </section>
      )}
    </div>
  );
}