export const categories = [
  "Limpiadores faciales",
  "Sérums",
  "Cremas hidratantes",
  "Protectores solares",
  "Mascarillas faciales",
  "Tónicos",
  "Exfoliantes",
  "Contorno de ojos",
  "Productos para labios",
  "Kits de cuidado facial",
];
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  old_price: number | null;
  stock: number;
  presentation: string;
  description: string;
  ingredients: string;
  benefits: string;
  usage: string;
  images: string[];
  featured: boolean;
  popularity: number;
  created_at: string;
}
export interface Settings {
  id: number;
  shipping_fee: number;
  free_shipping: number;
  bank_details: string;
  transfer_enabled: boolean;
  whatsapp: string;
}
export interface Review {
  id: string;
  product_id: string;
  author: string;
  rating: number;
  body: string;
  verified: boolean;
}
export interface BagItem {
  id: string;
  quantity: number;
}
export const money = (amount: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(amount);
export const shippingFor = (subtotal: number, threshold = 500, fee = 99) =>
  subtotal >= threshold ? 0 : fee;
export const limitQuantity = (quantity: number, stock: number) =>
  Math.max(0, Math.min(Math.floor(quantity), stock));
export const meta = (title: string, description: string) => ({
  meta: [
    { title: `${title} | JOVE` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} | JOVE` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
export const whatsappUrl = (
  text = "Hola JOVE, me gustaría recibir asesoría para mi rutina de cuidado facial.",
) => `https://wa.me/525618472027?text=${encodeURIComponent(text)}`;
