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

export const DEMO_PRODUCTS: Product[] = [
  {
    id: "demo-001", sku: "RAYO-MOB-001", slug: "nova-x-pro",
    title: "Nova X Pro", brand: "Rayo Concept", category: "smartphones",
    shortDescription: "Potencia, cámara y diseño en equilibrio.",
    description: "Producto conceptual de demostración para mostrar la experiencia de compra de Rayo Store. Las características y el precio no representan una oferta comercial vigente.",
    priceCop: 3899000, compareAtPriceCop: 4299000,
    imageUrl: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1400&q=85", "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1400&q=85"],
    featured: true, stock: 0, isDemo: true,
    specs: [{label:"Pantalla",value:"AMOLED de demostración"},{label:"Memoria",value:"256 GB conceptual"},{label:"Conectividad",value:"5G conceptual"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-002", sku: "RAYO-CMP-001", slug: "pulsebook-14",
    title: "PulseBook 14", brand: "Rayo Concept", category: "computadores",
    shortDescription: "Rendimiento ligero para ir más lejos.",
    description: "Producto conceptual de demostración para visualizar una ficha de computador. No está disponible para compra.",
    priceCop: 6299000, imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1400&q=85"],
    featured: true, stock: 0, isDemo: true,
    specs: [{label:"Pantalla",value:"14 pulgadas conceptual"},{label:"Memoria",value:"16 GB conceptual"},{label:"Almacenamiento",value:"512 GB conceptual"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-003", sku: "RAYO-AUD-001", slug: "airwave-pro",
    title: "AirWave Pro", brand: "Rayo Concept", category: "audio",
    shortDescription: "Tu mundo. Tu sonido. Sin distracciones.",
    description: "Auriculares conceptuales utilizados para presentar el diseño de catálogo. Las imágenes son ilustrativas.",
    priceCop: 849000, compareAtPriceCop: 999000,
    imageUrl: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=1400&q=85"],
    featured: true, stock: 0, isDemo: true,
    specs: [{label:"Conexión",value:"Bluetooth conceptual"},{label:"Cancelación",value:"Demostración"},{label:"Autonomía",value:"Dato por confirmar"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-004", sku: "RAYO-WEA-001", slug: "pulse-watch-s",
    title: "Pulse Watch S", brand: "Rayo Concept", category: "wearables",
    shortDescription: "Toda tu actividad en una sola mirada.",
    description: "Reloj conceptual para mostrar opciones de wearables. No está disponible para compra.",
    priceCop: 1199000,
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1400&q=85"],
    featured: true, stock: 0, isDemo: true,
    specs: [{label:"Pantalla",value:"Táctil conceptual"},{label:"Sensores",value:"Por confirmar"},{label:"Compatibilidad",value:"Por confirmar"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-005", sku: "RAYO-MOB-002", slug: "vision-phone",
    title: "Vision Phone", brand: "Rayo Concept", category: "smartphones",
    shortDescription: "Una pantalla que lo cambia todo.",
    description: "Modelo conceptual de smartphone para probar filtros, navegación y fichas de producto.",
    priceCop: 2499000, compareAtPriceCop: 2799000,
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1400&q=85"],
    featured: false, stock: 0, isDemo: true,
    specs: [{label:"Pantalla",value:"OLED conceptual"},{label:"Memoria",value:"128 GB conceptual"},{label:"Conectividad",value:"Por confirmar"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-006", sku: "RAYO-AUD-002", slug: "studio-headphones",
    title: "Studio Headphones", brand: "Rayo Concept", category: "audio",
    shortDescription: "Sonido envolvente para cada momento.",
    description: "Audífonos de estudio conceptuales para la demostración del catálogo de audio.",
    priceCop: 699000,
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1400&q=85"],
    featured: false, stock: 0, isDemo: true,
    specs: [{label:"Tipo",value:"Over-ear conceptual"},{label:"Conexión",value:"Por confirmar"},{label:"Micrófono",value:"Por confirmar"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-007", sku: "RAYO-TAB-001", slug: "orbit-tab-11",
    title: "Orbit Tab 11", brand: "Rayo Concept", category: "tablets",
    shortDescription: "Un espacio amplio para tus mejores ideas.",
    description: "Tablet conceptual para la demostración de la categoría.",
    priceCop: 2199000,
    imageUrl: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1400&q=85"],
    featured: true, stock: 0, isDemo: true,
    specs: [{label:"Pantalla",value:"11 pulgadas conceptual"},{label:"Memoria",value:"128 GB conceptual"},{label:"Conectividad",value:"Por confirmar"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-008", sku: "RAYO-ACC-001", slug: "charge-dock",
    title: "Charge Dock", brand: "Rayo Concept", category: "accesorios",
    shortDescription: "Energía lista para acompañarte.",
    description: "Base de carga conceptual. Imagen y especificaciones ilustrativas.",
    priceCop: 249000,
    imageUrl: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=1400&q=85"],
    featured: false, stock: 0, isDemo: true,
    specs: [{label:"Tipo",value:"Base de carga conceptual"},{label:"Potencia",value:"Por confirmar"},{label:"Compatibilidad",value:"Por confirmar"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-009", sku: "RAYO-CMP-002", slug: "creatorbook-16",
    title: "CreatorBook 16", brand: "Rayo Concept", category: "computadores",
    shortDescription: "Más espacio para crear sin límites.",
    description: "Equipo conceptual para mostrar un segundo formato de computador.",
    priceCop: 7999000,
    imageUrl: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1400&q=85"],
    featured: false, stock: 0, isDemo: true,
    specs: [{label:"Pantalla",value:"16 pulgadas conceptual"},{label:"Memoria",value:"Por confirmar"},{label:"GPU",value:"Por confirmar"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-010", sku: "RAYO-WEA-002", slug: "motion-band",
    title: "Motion Band", brand: "Rayo Concept", category: "wearables",
    shortDescription: "Tu día, tus datos, tu movimiento.",
    description: "Banda inteligente conceptual para la demostración de la tienda.",
    priceCop: 499000,
    imageUrl: "https://images.unsplash.com/photo-1557935728-e6d1eaabe558?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1557935728-e6d1eaabe558?auto=format&fit=crop&w=1400&q=85"],
    featured: false, stock: 0, isDemo: true,
    specs: [{label:"Pantalla",value:"Táctil conceptual"},{label:"Sensores",value:"Por confirmar"},{label:"Autonomía",value:"Por confirmar"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-011", sku: "RAYO-TAB-002", slug: "sketch-tab-mini",
    title: "Sketch Tab Mini", brand: "Rayo Concept", category: "tablets",
    shortDescription: "Ideas grandes, formato ligero.",
    description: "Tablet conceptual de formato compacto para el catálogo de muestra.",
    priceCop: 1599000,
    imageUrl: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1400&q=85"],
    featured: false, stock: 0, isDemo: true,
    specs: [{label:"Pantalla",value:"Compacta conceptual"},{label:"Memoria",value:"Por confirmar"},{label:"Conectividad",value:"Por confirmar"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  },
  {
    id: "demo-012", sku: "RAYO-ACC-002", slug: "sound-case",
    title: "Sound Case", brand: "Rayo Concept", category: "accesorios",
    shortDescription: "Protección y estilo en movimiento.",
    description: "Accesorio conceptual para mostrar complementos y venta cruzada.",
    priceCop: 129000,
    imageUrl: "https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&w=1200&q=85",
    galleryUrls: ["https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?auto=format&fit=crop&w=1400&q=85"],
    featured: false, stock: 0, isDemo: true,
    specs: [{label:"Material",value:"Por confirmar"},{label:"Compatibilidad",value:"Por confirmar"},{label:"Color",value:"Por confirmar"},{label:"Garantía",value:"No aplica: producto de muestra"}]
  }
];

export function categoryName(slug: string) {
  return CATEGORIES.find((category) => category.slug === slug)?.name ?? slug;
}

function mapDatabaseProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    sku: String(row.sku),
    slug: String(row.slug),
    title: String(row.title),
    brand: String(row.brand ?? "Rayo Store"),
    category: String(row.category) as CategorySlug,
    shortDescription: String(row.short_description ?? ""),
    description: String(row.description ?? ""),
    priceCop: Number(row.price_cop),
    compareAtPriceCop: row.compare_at_price_cop == null ? undefined : Number(row.compare_at_price_cop),
    imageUrl: String(row.image_url ?? ""),
    galleryUrls: Array.isArray(row.gallery_urls) ? row.gallery_urls.map(String) : [],
    featured: Boolean(row.featured),
    stock: Number(row.stock ?? 0),
    specs: Array.isArray(row.specs) ? row.specs as ProductSpec[] : [],
    isDemo: false,
  };
}

export async function getProducts(): Promise<Product[]> {
  const { isSupabaseConfigured, supabaseRequest } = await import("./supabase");
  if (!isSupabaseConfigured()) return DEMO_PRODUCTS;
  try {
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      "products?select=*&is_active=eq.true&order=featured.desc,created_at.desc",
      { cache: "no-store" }
    );
    return rows.map(mapDatabaseProduct);
  } catch {
    return DEMO_PRODUCTS;
  }
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const products = await getProducts();
  return products.find((product) => product.slug === slug);
}
