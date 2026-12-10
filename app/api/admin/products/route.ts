import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { asTrimmedString } from "@/lib/format";
import { supabaseRequest } from "@/lib/supabase";
import { CATEGORIES } from "@/lib/catalog";

export async function GET() {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  try {
    const products = await supabaseRequest<Record<string, unknown>[]>("products?select=*&order=created_at.desc");
    return NextResponse.json({ products });
  } catch (error) {
    console.error("Admin products list error", error);
    return NextResponse.json({ error: "No se pudo consultar el catálogo. Verifica el esquema de Supabase." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  try {
    const body = await request.json() as Record<string, unknown>;
    const title = asTrimmedString(body.title, 140);
    const slug = asTrimmedString(body.slug, 140).toLowerCase();
    const sku = asTrimmedString(body.sku, 64).toUpperCase();
    const brand = asTrimmedString(body.brand, 80);
    const category = asTrimmedString(body.category, 40);
    const shortDescription = asTrimmedString(body.short_description, 220);
    const description = asTrimmedString(body.description, 2000);
    const imageUrl = asTrimmedString(body.image_url, 1000);
    const price = Number(body.price_cop);
    const stock = Number(body.stock ?? 0);
    if (title.length < 2 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || sku.length < 3 || !CATEGORIES.some((item) => item.slug === category) || !imageUrl.startsWith("https://") || !Number.isSafeInteger(price) || price <= 0 || !Number.isSafeInteger(stock) || stock < 0) {
      return NextResponse.json({ error: "Revisa nombre, slug, SKU, categoría, imagen HTTPS, precio y unidades." }, { status: 400 });
    }
    const record = {
      title, slug, sku, brand, category, short_description: shortDescription, description,
      price_cop: price, compare_at_price_cop: body.compare_at_price_cop ? Number(body.compare_at_price_cop) : null,
      image_url: imageUrl, gallery_urls: [], featured: Boolean(body.featured), stock,
      specs: [], is_active: true,
    };
    const created = await supabaseRequest("products", {
      method: "POST",
      body: JSON.stringify(record),
      prefer: "return=representation",
    });
    return NextResponse.json({ product: Array.isArray(created) ? created[0] : created }, { status: 201 });
  } catch (error) {
    console.error("Admin product create error", error);
    return NextResponse.json({ error: "No se pudo guardar el producto. Revisa SKU y slug únicos." }, { status: 500 });
  }
}
