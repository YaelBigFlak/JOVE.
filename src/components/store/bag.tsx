import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, X, ShoppingBag, ArrowRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useStore } from "./store-provider";
import { money, shippingFor } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
export function BagSummary() {
  const { bag, products, settings, percent, coupon, setCoupon, setPercent } = useStore();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const subtotal = bag.reduce(
    (s, i) => s + (products.find((p) => p.id === i.id)?.price ?? 0) * i.quantity,
    0,
  );
  const discount = Math.round(subtotal * percent) / 100;
  const shipping = shippingFor(subtotal - discount, settings.free_shipping, settings.shipping_fee);
  const remaining = Math.max(0, settings.free_shipping - subtotal + discount);
  return (
    <>
      <div className="shipping-note">
        {remaining > 0
          ? `Te faltan ${money(remaining)} para envío gratis.`
          : "¡Tu pedido tiene envío gratis!"}
        <div className="shipping-progress">
          <span
            style={{
              width: `${Math.min(100, ((subtotal - discount) / settings.free_shipping) * 100)}%`,
            }}
          />
        </div>
      </div>
      <div className="coupon-row">
        {coupon ? (
          <>
            <span className="message">
              {coupon} · −{percent}%
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Quitar cupón"
              onClick={() => {
                setCoupon("");
                setPercent(0);
              }}
            >
              <X />
            </Button>
          </>
        ) : (
          <>
            <input
              className="field"
              placeholder="Código de descuento"
              aria-label="Código de descuento"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <Button
              variant="outline"
              disabled={busy || !code.trim()}
              onClick={async () => {
                setBusy(true);
                const { data, error } = await supabase.rpc("check_coupon", { _code: code });
                setBusy(false);
                if (error || !data) {
                  toast.error("Este cupón no es válido.");
                  return;
                }
                setCoupon(code.trim().toUpperCase());
                setPercent(data);
              }}
            >
              Aplicar
            </Button>
          </>
        )}
      </div>
      <div className="summary-line">
        <span>Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="summary-line">
          <span>Descuento</span>
          <span>−{money(discount)}</span>
        </div>
      )}
      <div className="summary-line">
        <span>Envío estándar</span>
        <span>{shipping === 0 ? "Gratis" : money(shipping)}</span>
      </div>
      <div className="summary-line summary-total">
        <strong>Total</strong>
        <strong>{money(subtotal - discount + shipping)} MXN</strong>
      </div>
    </>
  );
}
export function Bag() {
  const { bag, products, quantity, bagOpen, setBagOpen, clear } = useStore();
  return (
    <Dialog.Root open={bagOpen} onOpenChange={setBagOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="bag-panel" aria-describedby={undefined}>
          <div className="bag-head">
            <Dialog.Title asChild>
              <h2>
                Mi bolsa{" "}
                <span className="text-muted-foreground">
                  ({bag.reduce((s, i) => s + i.quantity, 0)})
                </span>
              </h2>
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Cerrar bolsa">
                <X />
              </Button>
            </Dialog.Close>
          </div>
          {bag.length === 0 ? (
            <div className="empty-state">
              <ShoppingBag className="mx-auto" size={35} />
              <h2>Tu ritual empieza aquí</h2>
              <p>Tu bolsa todavía está vacía.</p>
              <Button asChild className="mt-6" onClick={() => setBagOpen(false)}>
                <Link to="/catalogo">Explorar productos</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="bag-items">
                {bag.map((i) => {
                  const p = products.find((p) => p.id === i.id);
                  if (!p) return null;
                  return (
                    <div className="bag-line" key={i.id}>
                      <img src={p.images[0]} alt={p.name} />
                      <div>
                        <h3>{p.name}</h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          {money(p.price)} · {p.presentation}
                        </p>
                        <div className="quantity">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Disminuir ${p.name}`}
                            onClick={() => quantity(i.id, i.quantity - 1)}
                          >
                            <Minus />
                          </Button>
                          <span>{i.quantity}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Aumentar ${p.name}`}
                            disabled={i.quantity >= p.stock}
                            onClick={() => quantity(i.id, i.quantity + 1)}
                          >
                            <Plus />
                          </Button>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Eliminar ${p.name}`}
                        onClick={() => quantity(i.id, 0)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  );
                })}
                <Button variant="link" size="sm" onClick={clear} className="mt-3">
                  Vaciar bolsa
                </Button>
              </div>
              <div>
                <BagSummary />
                <Button asChild className="w-full hero-btn" onClick={() => setBagOpen(false)}>
                  <Link to="/checkout">
                    Continuar con mi compra
                    <ArrowRight />
                  </Link>
                </Button>
                <p className="text-center text-xs text-muted-foreground mt-3">
                  Precios en pesos mexicanos
                </p>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
