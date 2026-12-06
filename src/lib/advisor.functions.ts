import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import type { Database } from "@/integrations/supabase/types";

export interface AdvisorInput {
  skinType: string;
  needs: string;
}

export interface RoutineStep {
  stepNumber: number;
  moment: "Mañana" | "Noche" | "Mañana y noche";
  productId: string;
  whyItHelps: string;
  howToApply: string;
}

export interface AdvisorResult {
  summary: string;
  steps: RoutineStep[];
  tips: string[];
  disclaimer: string;
}

const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "steps", "tips", "disclaimer"],
  properties: {
    summary: { type: "string" },
    steps: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["stepNumber", "moment", "productId", "whyItHelps", "howToApply"],
        properties: {
          stepNumber: { type: "integer" },
          moment: { type: "string", enum: ["Mañana", "Noche", "Mañana y noche"] },
          productId: { type: "string" },
          whyItHelps: { type: "string" },
          howToApply: { type: "string" },
        },
      },
    },
    tips: {
      type: "array",
      items: { type: "string" },
    },
    disclaimer: { type: "string" },
  },
} as const;

export const getSkincareRecommendation = createServerFn({ method: "POST" })
  .inputValidator((input: AdvisorInput) => {
    const skinType = input.skinType.trim();
    const needs = input.needs.trim();
    if (!skinType || skinType.length > 80) {
      throw new Error("Selecciona un tipo de piel válido.");
    }
    if (needs.length < 5 || needs.length > 1000) {
      throw new Error("Describe tus necesidades en al menos 5 caracteres.");
    }
    return { skinType, needs };
  })
  .handler(async ({ data }): Promise<AdvisorResult> => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) {
      throw new Error("El catálogo de JOVE no está disponible en este momento.");
    }

    const db = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
            h.delete("Authorization");
          }
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });

    const { data: products, error: dbError } = await db
      .from("products")
      .select("id,name,category,price,presentation,description,ingredients,benefits,usage,stock")
      .gt("stock", 0)
      .order("popularity", { ascending: false })
      .limit(50);

    if (dbError || !products || products.length === 0) {
      throw new Error("No pudimos consultar el catálogo de productos.");
    }

    const validIds = new Set(products.map((p) => p.id));
    const catalogText = JSON.stringify(
      products.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        presentation: p.presentation,
        benefits: p.benefits,
        ingredients: p.ingredients,
        usage: p.usage,
      })),
    );

    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "Eres asesora de cuidado facial de JOVE (cosmética dermatológica en México). " +
          "Responde siempre en español claro, cálido y profesional. " +
          "Recomienda entre 2 y 4 productos EXCLUSIVAMENTE del catálogo proporcionado, usando su campo `id` exacto. " +
          "Ordena los pasos de la rutina desde la limpieza hasta la hidratación o protección solar, " +
          "explicando de forma práctica cómo aplicar cada producto (cantidad, orden y momento del día). " +
          "Incluye 2 o 3 consejos breves y un aviso de que esta guía cosmética no sustituye una consulta dermatológica.",
        input: [
          {
            role: "user",
            content: `Tipo de piel: ${data.skinType}\nNecesidades del cliente: ${data.needs}\n\nCatálogo JOVE disponible:\n${catalogText}`,
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "jove_skincare_routine",
            strict: true,
            schema: RESPONSE_SCHEMA,
          },
        },
      });

      let rawText = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
          rawText += event.delta;
        }
      }

      const parsed = JSON.parse(rawText) as AdvisorResult;
      const validSteps = (parsed.steps ?? [])
        .filter((s) => validIds.has(s.productId))
        .map((s, idx) => ({ ...s, stepNumber: idx + 1 }));

      if (validSteps.length === 0) {
        throw new Error("No se pudieron asociar productos del catálogo.");
      }

      return {
        summary: parsed.summary,
        steps: validSteps,
        tips: parsed.tips ?? [],
        disclaimer:
          parsed.disclaimer ||
          "Esta recomendación cosmética es orientativa y no sustituye la valoración de un dermatólogo.",
      };
    } catch (err) {
      if (err instanceof GatewayError) {
        console.error("[JOVE Advisor] GatewayError", {
          code: err.code,
          httpStatus: err.httpStatus,
          outcome: err.outcome,
        });
        if (err.code === "payment_required") {
          throw new Error("El servicio de asesoría no tiene créditos disponibles en este momento.");
        }
        if (err.code === "rate_limited") {
          throw new Error("Hay muchas consultas en este momento. Intenta de nuevo en unos segundos.");
        }
        throw new Error("No pudimos generar tu recomendación ahora. Intenta nuevamente.");
      }
      if (err instanceof Error) throw err;
      throw new Error("No pudimos generar tu recomendación ahora. Intenta nuevamente.");
    }
  });