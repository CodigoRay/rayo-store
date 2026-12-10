import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { asTrimmedString } from "@/lib/format";
import { supabaseRequest } from "@/lib/supabase";
import { CATEGORIES } from "@/lib/catalog";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Identificador no válido." }, { status: 400 });
  try {
    const body = await request.json() as Record<string, unknown>;
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.title !== undefined) patch.title = asTrimmedString(body.title, 140);
    if (body.price_cop !== undefined) {
      const price = Number(body.price_cop);
      if (!Number.isSafeInteger(price) || price <= 0) return NextResponse.json({ error: "Precio inválido." }, { status: 400 });
      patch.price_cop = price;
    }
    if (body.stock !== undefined) {
      const stock = Number(body.stock);
      if (!Number.isSafeInteger(stock) || stock < 0) return NextResponse.json({ error: "Inventario inválido." }, { status: 400 });
      patch.stock = stock;
    }
    if (body.category !== undefined) {
      const category = asTrimmedString(body.category, 40);
      if (!CATEGORIES.some((item) => item.slug === category)) return NextResponse.json({ error: "Categoría inválida." }, { status: 400 });
      patch.category = category;
    }
    if (body.is_active !== undefined) patch.is_active = Boolean(body.is_active);
    if (body.featured !== undefined) patch.featured = Boolean(body.featured);
    if (Object.keys(patch).length === 1) return NextResponse.json({ error: "No hay cambios para guardar." }, { status: 400 });
    await supabaseRequest(`products?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(patch), prefer: "return=minimal" });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin product update error", error);
    return NextResponse.json({ error: "No se pudo actualizar el producto." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Identificador no válido." }, { status: 400 });
  try {
    await supabaseRequest(`products?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", prefer: "return=minimal" });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin product delete error", error);
    return NextResponse.json({ error: "No se pudo eliminar el producto." }, { status: 500 });
  }
}
