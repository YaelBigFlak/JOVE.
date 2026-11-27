import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import type { User } from "@supabase/supabase-js";
import { Plus, Pencil, Trash2, LogOut, Save, Upload, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useStore } from "@/components/store/store-provider";
import { getAdminData } from "@/lib/admin.functions";
import { categories, meta, money, type Product } from "@/lib/store";
import { toast } from "sonner";
export const Route = createFileRoute("/admin")({
  head: () => ({
    ...meta(
      "Administración",
      "Acceso protegido para gestionar productos, existencias, pedidos y configuración de JOVE.",
    ),
    meta: [
      ...meta("Administración", "Acceso protegido para gestionar JOVE.").meta,
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: Admin,
});
function Admin() {
  const { products, settings } = useStore();
  const client = useQueryClient();
  const getData = useServerFn(getAdminData);
  const [user, setUser] = useState<User | null>(null);
  const [checked, setChecked] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("Productos");
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [config, setConfig] = useState(settings);
  const [coupon, setCoupon] = useState({ code: "", percent: 10 });
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setChecked(true);
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
        setUser(session?.user ?? null);
        client.removeQueries({ queryKey: ["jove-admin"] });
      }
    });
    return () => data.subscription.unsubscribe();
  }, [client]);
  const admin = useQuery({
    queryKey: ["jove-admin", user?.id],
    queryFn: () => getData(),
    enabled: !!user,
    retry: false,
  });
  const refresh = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["jove-store"] }),
      client.invalidateQueries({ queryKey: ["jove-admin"] }),
    ]);
  };
  const mutation = async (
    action: () => PromiseLike<{ error: { message: string } | null }>,
    success: string,
  ) => {
    setBusy(true);
    try {
      const { error } = await action();
      if (error) throw error;
      toast.success(success);
      await refresh();
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No pudimos guardar el cambio.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  if (!checked)
    return (
      <div className="container-jove auth-box">
        <p>Comprobando acceso…</p>
      </div>
    );
  if (!user)
    return (
      <div className="container-jove auth-box">
        <ShieldCheck size={28} className="text-primary mb-5" />
        <h1>Administración JOVE</h1>
        <p className="text-xs text-muted-foreground">Acceso exclusivo para cuentas autorizadas.</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            setBusy(false);
            if (error) toast.error("No pudimos iniciar sesión. Verifica tus datos.");
          }}
        >
          <label className="form-label">
            Correo electrónico
            <input
              type="email"
              required
              className="field"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="form-label">
            Contraseña
            <input
              type="password"
              required
              className="field"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <Button type="submit" disabled={busy}>
            {busy ? "Ingresando…" : "Iniciar sesión"}
          </Button>
          <Button
            variant="link"
            type="button"
            onClick={async () => {
              if (!email) {
                toast.error("Escribe primero tu correo.");
                return;
              }
              const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/recuperar`,
              });
              if (error) toast.error(error.message);
              else
                toast.success("Si la cuenta existe, recibirás un enlace para recuperar el acceso.");
            }}
          >
            Recuperar contraseña
          </Button>
        </form>
      </div>
    );
  if (admin.isPending)
    return (
      <div className="container-jove content-page">
        <p>Validando permisos…</p>
      </div>
    );
  if (admin.isError)
    return (
      <div className="container-jove content-page">
        <h1>Acceso no autorizado</h1>
        <p>
          Esta cuenta no tiene permisos de administración. La tienda debe autorizarla antes de
          continuar.
        </p>
        <Button onClick={() => supabase.auth.signOut()} variant="outline">
          <LogOut />
          Cerrar sesión
        </Button>
      </div>
    );
  const data = admin.data;
  return (
    <div className="container-jove pb-16">
      <div className="page-title flex items-center justify-between">
        <div>
          <span className="small-label">JOVE · ADMINISTRACIÓN</span>
          <h1>Tu tienda, al día</h1>
          <p>{user.email}</p>
        </div>
        <Button variant="outline" onClick={() => supabase.auth.signOut()}>
          <LogOut />
          Salir
        </Button>
      </div>
      <div className="admin-tabs">
        {["Productos", "Pedidos", "Clientes", "Cupones", "Configuración"].map((t) => (
          <Button
            key={t}
            variant={tab === t ? "default" : "outline"}
            onClick={() => {
              setTab(t);
              setEditing(null);
            }}
          >
            {t}
          </Button>
        ))}
      </div>
      {tab === "Productos" && (
        <>
          <div className="flex justify-between items-center mb-5">
            <span className="text-xs text-muted-foreground">{products.length} productos</span>
            <Button
              onClick={() =>
                setEditing({
                  name: "",
                  category: categories[0] ?? "",
                  price: 0,
                  stock: 0,
                  presentation: "30 ml",
                  images: [],
                  description: "",
                  benefits: "",
                  ingredients: "",
                  usage: "",
                  featured: false,
                })
              }
            >
              <Plus />
              Nuevo producto
            </Button>
          </div>
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Existencias</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="flex gap-3 items-center">
                        <img src={p.images[0]} alt="" />
                        {p.name}
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>{money(p.price)}</td>
                    <td>{p.stock}</td>
                    <td>
                      <div className="flex">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Editar ${p.name}`}
                          onClick={() => setEditing(p)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={busy}
                          aria-label={`Eliminar ${p.name}`}
                          onClick={async () => {
                            if (window.confirm(`¿Eliminar ${p.name}?`))
                              await mutation(
                                () => supabase.from("products").delete().eq("id", p.id),
                                "Producto eliminado.",
                              );
                          }}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {editing && (
            <form
              className="admin-editor"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!editing.name || !editing.category || !editing.images?.length) {
                  toast.error("Completa el nombre, categoría y fotografía.");
                  return;
                }
                const row = {
                  name: editing.name,
                  category: editing.category,
                  price: Number(editing.price),
                  old_price: editing.old_price ?? null,
                  stock: Number(editing.stock),
                  presentation: editing.presentation ?? "",
                  description: editing.description ?? "",
                  benefits: editing.benefits ?? "",
                  ingredients: editing.ingredients ?? "",
                  usage: editing.usage ?? "",
                  images: editing.images,
                  featured: editing.featured ?? false,
                };
                const saved = await mutation(
                  () =>
                    editing.id
                      ? supabase.from("products").update(row).eq("id", editing.id)
                      : supabase.from("products").insert(row),
                  "Producto guardado.",
                );
                if (saved) setEditing(null);
              }}
            >
              <h2 className="text-3xl mb-5">{editing.id ? "Editar producto" : "Nuevo producto"}</h2>
              <div className="form-grid">
                {(["name", "price", "old_price", "stock", "presentation"] as const).map((k) => (
                  <label className="form-label" key={k}>
                    {
                      {
                        name: "Nombre",
                        price: "Precio MXN",
                        old_price: "Precio anterior MXN",
                        stock: "Existencias",
                        presentation: "Presentación",
                      }[k]
                    }
                    <input
                      className="field"
                      type={["price", "old_price", "stock"].includes(k) ? "number" : "text"}
                      min="0"
                      step={k === "stock" ? "1" : "0.01"}
                      required={k !== "old_price"}
                      value={editing[k] ?? ""}
                      onChange={(e) =>
                        setEditing((p) => ({
                          ...p,
                          [k]: ["price", "old_price", "stock"].includes(k)
                            ? e.target.value === ""
                              ? null
                              : Number(e.target.value)
                            : e.target.value,
                        }))
                      }
                    />
                  </label>
                ))}
                <label className="form-label">
                  Categoría
                  <select
                    className="field"
                    value={editing.category}
                    onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))}
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                {(["description", "benefits", "ingredients", "usage"] as const).map((k) => (
                  <label className="form-label wide" key={k}>
                    {
                      {
                        description: "Descripción",
                        benefits: "Beneficios",
                        ingredients: "Ingredientes",
                        usage: "Modo de uso",
                      }[k]
                    }
                    <textarea
                      className="field"
                      required
                      value={editing[k] ?? ""}
                      onChange={(e) => setEditing((p) => ({ ...p, [k]: e.target.value }))}
                    />
                  </label>
                ))}
                <label className="form-label wide">
                  Fotografías (JPEG, PNG o WebP, máximo 5 MB)
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={busy}
                    onChange={async (e) => {
                      const files = Array.from(e.target.files ?? []);
                      setBusy(true);
                      const paths: string[] = [];
                      for (const file of files) {
                        if (file.size > 5 * 1024 * 1024) {
                          toast.error("Una fotografía supera 5 MB.");
                          continue;
                        }
                        const path = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "")}`;
                        const { error } = await supabase.storage
                          .from("product-images")
                          .upload(path, file);
                        if (error) toast.error(error.message);
                        else paths.push(`storage:${path}`);
                      }
                      setEditing((p) => ({ ...p, images: [...(p?.images ?? []), ...paths] }));
                      setBusy(false);
                    }}
                  />
                  {editing.images?.map((img, i) => (
                    <div className="flex items-center gap-2" key={img}>
                      <span className="text-xs truncate">Foto {i + 1}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Eliminar foto ${i + 1}`}
                        onClick={() =>
                          setEditing((p) => ({
                            ...p,
                            images: (p?.images ?? []).filter((_, j) => j !== i),
                          }))
                        }
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  ))}
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={editing.featured ?? false}
                    onChange={(e) => setEditing((p) => ({ ...p, featured: e.target.checked }))}
                  />
                  Producto destacado
                </label>
              </div>
              <div className="flex gap-3 mt-6">
                <Button type="submit" disabled={busy}>
                  <Save />
                  Guardar producto
                </Button>
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                  Cancelar
                </Button>
              </div>
            </form>
          )}
        </>
      )}
      {tab === "Pedidos" && (
        <>
          {data.orders.length === 0 ? (
            <div className="empty-state">Todavía no hay pedidos reales.</div>
          ) : (
            data.orders.map((o) => (
              <OrderEditor
                key={o.id}
                order={o}
                save={(status, tracking) =>
                  mutation(
                    () => supabase.from("orders").update({ status, tracking }).eq("id", o.id),
                    "Pedido actualizado.",
                  )
                }
                busy={busy}
              />
            ))
          )}
        </>
      )}
      {tab === "Clientes" && (
        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Teléfono</th>
                <th>Pedidos</th>
              </tr>
            </thead>
            <tbody>
              {Array.from(
                new Set(
                  data.orders.map((o) =>
                    typeof o.customer === "object" && o.customer && !Array.isArray(o.customer)
                      ? String(o.customer["email"] ?? "")
                      : "",
                  ),
                ),
              )
                .filter(Boolean)
                .map((mail) => {
                  const matching = data.orders.filter(
                    (o) =>
                      typeof o.customer === "object" &&
                      o.customer &&
                      !Array.isArray(o.customer) &&
                      o.customer["email"] === mail,
                  );
                  const c = matching[0]?.customer;
                  return (
                    <tr key={mail}>
                      <td>
                        {c && typeof c === "object" && !Array.isArray(c)
                          ? String(c["name"] ?? "")
                          : ""}
                      </td>
                      <td>{mail}</td>
                      <td>
                        {c && typeof c === "object" && !Array.isArray(c)
                          ? String(c["phone"] ?? "")
                          : ""}
                      </td>
                      <td>{matching.length}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
          {data.orders.length === 0 && (
            <p className="empty-state">
              Los clientes aparecerán después de registrar pedidos reales.
            </p>
          )}
        </div>
      )}
      {tab === "Cupones" && (
        <>
          <form
            className="filters"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await mutation(
                  () =>
                    supabase
                      .from("coupons")
                      .insert({ code: coupon.code.trim().toUpperCase(), percent: coupon.percent }),
                  "Cupón creado.",
                )
              )
                setCoupon({ code: "", percent: 10 });
            }}
          >
            <input
              required
              className="field"
              aria-label="Código de cupón"
              placeholder="Código"
              value={coupon.code}
              onChange={(e) => setCoupon((c) => ({ ...c, code: e.target.value }))}
            />
            <input
              required
              className="field"
              type="number"
              min="1"
              max="100"
              aria-label="Porcentaje de descuento"
              value={coupon.percent}
              onChange={(e) => setCoupon((c) => ({ ...c, percent: Number(e.target.value) }))}
            />
            <Button type="submit" disabled={busy}>
              <Plus />
              Crear cupón
            </Button>
          </form>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Descuento</th>
                <th>Activo</th>
                <th>Eliminar</th>
              </tr>
            </thead>
            <tbody>
              {data.coupons.map((c) => (
                <tr key={c.id}>
                  <td>{c.code}</td>
                  <td>{c.percent}%</td>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Activar ${c.code}`}
                      checked={c.active}
                      disabled={busy}
                      onChange={(e) =>
                        mutation(
                          () =>
                            supabase
                              .from("coupons")
                              .update({ active: e.target.checked })
                              .eq("id", c.id),
                          "Cupón actualizado.",
                        )
                      }
                    />
                  </td>
                  <td>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Eliminar cupón ${c.code}`}
                      onClick={() =>
                        mutation(
                          () => supabase.from("coupons").delete().eq("id", c.id),
                          "Cupón eliminado.",
                        )
                      }
                    >
                      <Trash2 />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      {tab === "Configuración" && (
        <form
          className="admin-editor !mt-0 !border-0"
          onSubmit={async (e) => {
            e.preventDefault();
            if (config.transfer_enabled && !config.bank_details.trim()) {
              toast.error("Agrega los datos bancarios antes de activar la transferencia.");
              return;
            }
            await mutation(
              () => supabase.from("store_settings").update(config).eq("id", 1),
              "Configuración guardada.",
            );
          }}
        >
          <h2 className="text-3xl mb-5">Envíos y pagos</h2>
          <div className="form-grid">
            <label className="form-label">
              Envío estándar MXN
              <input
                className="field"
                required
                type="number"
                min="0"
                value={config.shipping_fee}
                onChange={(e) => setConfig((c) => ({ ...c, shipping_fee: Number(e.target.value) }))}
              />
            </label>
            <label className="form-label">
              Envío gratis desde MXN
              <input
                className="field"
                required
                type="number"
                min="1"
                value={config.free_shipping}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, free_shipping: Number(e.target.value) }))
                }
              />
            </label>
            <label className="form-label wide">
              Datos de transferencia (banco, titular y CLABE)
              <textarea
                className="field"
                value={config.bank_details}
                onChange={(e) => setConfig((c) => ({ ...c, bank_details: e.target.value }))}
              />
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={config.transfer_enabled}
                onChange={(e) => setConfig((c) => ({ ...c, transfer_enabled: e.target.checked }))}
              />
              Activar pedidos por transferencia
            </label>
          </div>
          <p className="message mt-5">
            Tarjetas, PayPal y Mercado Pago no están conectados. No se mostrarán como métodos
            habilitados ni se simularán pagos. Completa tus políticas de venta y verifica el
            catálogo antes de activar las compras.
          </p>
          <Button type="submit" disabled={busy} className="mt-5">
            <Save />
            Guardar configuración
          </Button>
        </form>
      )}
    </div>
  );
}
type Order = Awaited<ReturnType<typeof getAdminData>>["orders"][number];
function OrderEditor({
  order: o,
  save,
  busy,
}: {
  order: Order;
  save: (status: string, tracking: string) => Promise<boolean>;
  busy: boolean;
}) {
  const [status, setStatus] = useState(o.status);
  const [tracking, setTracking] = useState(o.tracking);
  const c =
    o.customer && typeof o.customer === "object" && !Array.isArray(o.customer) ? o.customer : {};
  return (
    <section className="admin-editor !max-w-none">
      <h2 className="text-2xl break-all">{o.folio}</h2>
      <p className="text-xs text-muted-foreground mt-3">
        {String(c["name"] ?? "")} · {String(c["email"] ?? "")} · {String(c["phone"] ?? "")}
      </p>
      <p className="text-xs mt-2">
        {String(c["address"] ?? "")}, {String(c["city"] ?? "")} · CP {String(c["postal"] ?? "")}
      </p>
      <p className="text-xs mt-2">Instrucciones: {String(c["instructions"] ?? "—")}</p>
      <p className="text-xs mt-2">Referencia: {o.reference || "—"}</p>
      <p className="mt-3">
        Total: {money(o.total)} MXN · {new Date(o.created_at).toLocaleDateString("es-MX")}
      </p>
      {Array.isArray(o.items) &&
        o.items.map((item, i) =>
          item && typeof item === "object" && !Array.isArray(item) ? (
            <p key={i} className="text-xs text-muted-foreground mt-2">
              {String(item["quantity"])} × {String(item["name"])}
            </p>
          ) : null,
        )}
      <div className="filters mt-5">
        <select
          className="field"
          aria-label={`Estado de ${o.folio}`}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          disabled={o.status === "cancelado"}
        >
          {["pendiente", "pagado", "preparando", "enviado", "entregado", "cancelado"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input
          className="field"
          aria-label={`Guía de ${o.folio}`}
          placeholder="Número de guía"
          value={tracking}
          onChange={(e) => setTracking(e.target.value)}
        />
        <Button disabled={busy} onClick={() => save(status, tracking)}>
          <Save />
          Guardar pedido
        </Button>
      </div>
    </section>
  );
}
