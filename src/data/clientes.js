import { getSupabase } from "../lib/supabase.js";

/** Fotos de clientes visibles (más recientes primero). Sin Supabase: lista vacía. */
export async function cargarClientes() {
  const sb = await getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from("testimonios")
    .select("*")
    .eq("visible", true)
    .order("creado", { ascending: false });
  if (error) throw error;
  return data;
}
