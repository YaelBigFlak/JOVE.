import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { storeQuery } from "@/lib/store-query";
import { limitQuantity, type BagItem, type Product } from "@/lib/store";
import { toast } from "sonner";
interface StoreContextValue {
  products: Product[];
  settings: import("@/lib/store").Settings;
  reviews: import("@/lib/store").Review[];
  bag: BagItem[];
  favorites: string[];
  bagOpen: boolean;
  setBagOpen: (v: boolean) => void;
  add: (p: Product, q?: number) => void;
  quantity: (id: string, q: number) => void;
  clear: () => void;
  toggleFavorite: (id: string) => void;
  coupon: string;
  setCoupon: (c: string) => void;
  percent: number;
  setPercent: (p: number) => void;
}
const StoreContext = createContext<StoreContextValue | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(storeQuery);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [percent, setPercent] = useState(0);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem("jove-bag") ?? "[]");
      if (Array.isArray(saved)) {
        const items: BagItem[] = [];
        for (const item of saved) {
          if (
            typeof item !== "object" ||
            item === null ||
            typeof item.id !== "string" ||
            typeof item.quantity !== "number" ||
            !Number.isFinite(item.quantity)
          )
            continue;
          const p = data.products.find((p) => p.id === item.id);
          if (p && !items.some((i) => i.id === p.id)) {
            const q = limitQuantity(item.quantity, p.stock);
            if (q > 0) items.push({ id: p.id, quantity: q });
          }
        }
        setBag(items);
      }
      const f: unknown = JSON.parse(localStorage.getItem("jove-favorites") ?? "[]");
      if (Array.isArray(f)) setFavorites(f.filter((x): x is string => typeof x === "string"));
    } catch {
      toast.error("No pudimos recuperar la bolsa guardada.");
    }
    setReady(true);
  }, [data.products]);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("jove-bag", JSON.stringify(bag));
      localStorage.setItem("jove-favorites", JSON.stringify(favorites));
    } catch {
      toast.error("Tu navegador no permite guardar la bolsa.");
    }
  }, [bag, favorites, ready]);
  const quantity = (id: string, q: number) => {
    const p = data.products.find((p) => p.id === id);
    if (!p) return;
    const n = limitQuantity(q, p.stock);
    setBag((items) =>
      n === 0
        ? items.filter((i) => i.id !== id)
        : items.map((i) => (i.id === id ? { ...i, quantity: n } : i)),
    );
  };
  const add = (p: Product, q = 1) => {
    const current = bag.find((i) => i.id === p.id)?.quantity ?? 0;
    if (current + q > p.stock) {
      toast.error(`Solo hay ${p.stock} unidades disponibles.`);
      return;
    }
    if (q < 1) return;
    setBag((items) =>
      items.some((i) => i.id === p.id)
        ? items.map((i) => (i.id === p.id ? { ...i, quantity: i.quantity + q } : i))
        : [...items, { id: p.id, quantity: q }],
    );
    toast.success(`${p.name} se agregó a tu bolsa.`);
  };
  return (
    <StoreContext.Provider
      value={{
        ...data,
        bag,
        favorites,
        bagOpen,
        setBagOpen,
        add,
        quantity,
        clear: () => {
          setBag([]);
          setCoupon("");
          setPercent(0);
        },
        toggleFavorite: (id) =>
          setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
        coupon,
        setCoupon,
        percent,
        setPercent,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("Tienda no disponible");
  return value;
}
