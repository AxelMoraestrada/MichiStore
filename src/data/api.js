import { getSupabase } from "../lib/supabase.js";
import { equipos as equiposLocales } from "./equipos.js";
import { tonoDesdeHex } from "../utils/color.js";

/** Convierte una fila de la base de datos al formato que usa la página. */
export function aEquipo(fila) {
  const fotos = Array.isArray(fila.fotos) ? fila.fotos : [];
  return {
    id: fila.id,
    modelo: fila.modelo,
    gen: fila.gen,
    cap: fila.capacidad,
    color: fila.color || "",
    hex: fila.hex,
    bateria: fila.bateria,
    precio: Number(fila.precio),
    precioAnterior: fila.precio_anterior == null ? null : Number(fila.precio_anterior),
    estado: fila.estado,
    stock: fila.stock,
    destacado: Boolean(fila.destacado),
    orden: new Date(fila.creado).getTime(),
    tono: tonoDesdeHex(fila.hex),
    fotos,
    foto: fotos[0] ?? null,
    incluye: Array.isArray(fila.incluye) ? fila.incluye : [],
  };
}

/**
 * Carga los equipos que se muestran en la tienda.
 * - Con Supabase configurado: los productos visibles y con stock.
 * - Sin configurar: los datos de ejemplo de src/data/equipos.js.
 */
export async function cargarEquipos() {
  const sb = await getSupabase();
  if (!sb) return equiposLocales;

  const { data, error } = await sb
    .from("productos")
    .select("*")
    .eq("visible", true)
    .gt("stock", 0)
    .order("creado", { ascending: false });
  if (error) throw error;
  return data.map(aEquipo);
}

/** Equipo destacado: el marcado como destacado o, si no hay, el más reciente. */
export function elegirDestacado(equipos) {
  if (!equipos.length) return null;
  return equipos.find((e) => e.destacado) ?? [...equipos].sort((a, b) => b.orden - a.orden)[0];
}
