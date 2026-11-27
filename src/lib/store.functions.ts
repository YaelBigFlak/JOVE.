import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { Product, Settings, Review } from "./store";
export const getStore = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("La tienda no está disponible. Intenta de nuevo.");
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const [products, settings, reviews] = await Promise.all([
    db.from("products").select("*").order("popularity", { ascending: false }).limit(200),
    db.from("store_settings").select("*").eq("id", 1).single(),
    db
      .from("reviews")
      .select("id,product_id,author,rating,body,verified")
      .eq("verified", true)
      .limit(50),
  ]);
  if (products.error || settings.error || reviews.error)
    throw new Error("No pudimos cargar la tienda. Intenta de nuevo.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const resolved = await Promise.all(
    (products.data ?? []).map(async (p) => ({
      ...p,
      images: await Promise.all(
        p.images.map(async (image) => {
          if (!image.startsWith("storage:")) return image;
          const { data } = await supabaseAdmin.storage
            .from("product-images")
            .createSignedUrl(image.slice(8), 3600);
          return data?.signedUrl ?? "";
        }),
      ),
    })),
  );
  return {
    products: resolved as Product[],
    settings: settings.data as Settings,
    reviews: (reviews.data ?? []) as Review[],
  };
});
