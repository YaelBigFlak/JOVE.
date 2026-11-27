import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
export const getAdminData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: allowed, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error || !allowed) throw new Error("Tu cuenta no tiene permisos de administrador.");
    const [orders, coupons] = await Promise.all([
      context.supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
      context.supabase.from("coupons").select("*").order("code").limit(100),
    ]);
    if (orders.error || coupons.error)
      throw new Error("No pudimos cargar los datos de administración.");
    return { orders: orders.data ?? [], coupons: coupons.data ?? [] };
  });
