export const CATEGORIES = [
  { slug: "smartphones", name: "Smartphones", description: "Dispositivos para conectar con todo lo que viene." },
  { slug: "computadores", name: "Computadores", description: "Potencia para trabajar, crear y explorar." },
  { slug: "tablets", name: "Tablets", description: "Ideas grandes en formatos que se mueven contigo." },
  { slug: "audio", name: "Audio", description: "Escucha cada detalle de tu mundo." },
  { slug: "wearables", name: "Wearables", description: "Tecnología que acompaña tu ritmo." },
  { slug: "accesorios", name: "Accesorios", description: "Los detalles que completan tu experiencia." },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];
export type ProductSpec = { label: string; value: string };
export type Product = {
  id: string;
  sku: string;
  slug: string;
  title: string;
  brand: string;
  category: CategorySlug;
  shortDescription: string;
  description: string;
  priceCop: number;
  compareAtPriceCop?: number;
  imageUrl: string;
  galleryUrls: string[];
  featured: boolean;
  stock: number;
  specs: ProductSpec[];
  isDemo: boolean;
};

export function categoryName(slug: string) {
  return CATEGORIES.find((category) => category.slug === slug)?.name ?? slug;
}
