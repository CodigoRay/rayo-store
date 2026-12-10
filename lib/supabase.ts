type SupabaseOptions = RequestInit & { prefer?: string };

export function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function supabaseRequest<T>(path: string, options: SupabaseOptions = {}): Promise<T> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase no está configurado. Define SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.");
  const { prefer, headers, ...init } = options;
  const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
      ...headers,
    },
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const message = typeof data?.message === "string" ? data.message : `Supabase respondió HTTP ${response.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function insertOrder(record: Record<string, unknown>) {
  const rows = await supabaseRequest<Array<{ id: string }>>("orders", {
    method: "POST",
    body: JSON.stringify(record),
    prefer: "return=representation",
  });
  if (!rows[0]?.id) throw new Error("No se pudo guardar el pedido.");
  return rows[0];
}
