import { getSupabase, BUCKET } from "../lib/supabase.js";

async function cliente() {
  const sb = await getSupabase();
  if (!sb) throw new Error("Supabase no está configurado.");
  return sb;
}

export async function listarProductos() {
  const sb = await cliente();
  const { data, error } = await sb.from("productos").select("*").order("creado", { ascending: false });
  if (error) throw error;
  return data;
}

export async function crearProducto(datos) {
  const sb = await cliente();
  const { data, error } = await sb.from("productos").insert(datos).select().single();
  if (error) throw error;
  return data;
}

export async function actualizarProducto(id, campos) {
  const sb = await cliente();
  const { data, error } = await sb.from("productos").update(campos).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function eliminarProducto(id) {
  const sb = await cliente();
  const { error } = await sb.from("productos").delete().eq("id", id);
  if (error) throw error;
}

/** Quita la marca de destacado a todos los demás productos. */
export async function quitarDestacadoAOtros(idActual) {
  const sb = await cliente();
  const { error } = await sb.from("productos").update({ destacado: false }).eq("destacado", true).neq("id", idActual);
  if (error) throw error;
}

/** Sube una foto al almacenamiento y devuelve su URL pública. `carpeta` es opcional (ej. "clientes"). */
export async function subirFoto(blob, carpeta = "") {
  const sb = await cliente();
  const extension = blob.type === "image/webp" ? "webp" : "jpg";
  const ruta = `${carpeta ? `${carpeta}/` : ""}${crypto.randomUUID()}.${extension}`;
  const { error } = await sb.storage.from(BUCKET).upload(ruta, blob, {
    contentType: blob.type,
    cacheControl: "31536000",
  });
  if (error) throw error;
  return sb.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
}

/** Borra fotos del almacenamiento a partir de sus URLs públicas. */
export async function borrarFotos(urls) {
  const marca = `/${BUCKET}/`;
  const rutas = urls
    .map((u) => {
      const i = u.indexOf(marca);
      return i === -1 ? null : decodeURIComponent(u.slice(i + marca.length).split("?")[0]);
    })
    .filter(Boolean);
  if (!rutas.length) return;
  const sb = await cliente();
  await sb.storage.from(BUCKET).remove(rutas); // si falla, la foto queda huérfana pero no afecta la tienda
}

// ---------- Clientes (fotos de referencia) ----------

export async function listarClientes() {
  const sb = await cliente();
  const { data, error } = await sb.from("testimonios").select("*").order("creado", { ascending: false });
  if (error) throw error;
  return data;
}

export async function crearCliente(datos) {
  const sb = await cliente();
  const { data, error } = await sb.from("testimonios").insert(datos).select().single();
  if (error) throw error;
  return data;
}

export async function actualizarCliente(id, campos) {
  const sb = await cliente();
  const { data, error } = await sb.from("testimonios").update(campos).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function eliminarCliente(id) {
  const sb = await cliente();
  const { error } = await sb.from("testimonios").delete().eq("id", id);
  if (error) throw error;
}

// ---------- Costos y ventas ----------

export async function listarCostos() {
  const sb = await cliente();
  const { data, error } = await sb.from("costos").select("*").order("creado", { ascending: false });
  if (error) throw error;
  return data;
}

export async function crearCosto(datos) {
  const sb = await cliente();
  const { data, error } = await sb.from("costos").insert(datos).select().single();
  if (error) throw error;
  return data;
}

export async function actualizarCosto(id, campos) {
  const sb = await cliente();
  const { data, error } = await sb.from("costos").update(campos).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function eliminarCosto(id) {
  const sb = await cliente();
  const { error } = await sb.from("costos").delete().eq("id", id);
  if (error) throw error;
}

// ---------- Egresos (gastos extras) ----------

export async function listarEgresos() {
  const sb = await cliente();
  const { data, error } = await sb.from("egresos").select("*").order("fecha", { ascending: false }).order("creado", { ascending: false });
  if (error) throw error;
  return data;
}

export async function crearEgreso(datos) {
  const sb = await cliente();
  const { data, error } = await sb.from("egresos").insert(datos).select().single();
  if (error) throw error;
  return data;
}

export async function actualizarEgreso(id, campos) {
  const sb = await cliente();
  const { data, error } = await sb.from("egresos").update(campos).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function eliminarEgreso(id) {
  const sb = await cliente();
  const { error } = await sb.from("egresos").delete().eq("id", id);
  if (error) throw error;
}

// ---------- Ajustes ----------

/** Devuelve { tipo_cambio: 3.5, ... }. Si la tabla aún no existe, lanza el error de Supabase. */
export async function obtenerAjustes() {
  const sb = await cliente();
  const { data, error } = await sb.from("ajustes").select("clave, valor");
  if (error) throw error;
  return Object.fromEntries(data.map((a) => [a.clave, a.valor]));
}

export async function guardarAjuste(clave, valor) {
  const sb = await cliente();
  const { error } = await sb.from("ajustes").upsert({ clave, valor, actualizado: new Date().toISOString() });
  if (error) throw error;
}

/** Los módulos reciben la API por parámetro: así se pueden probar sin Supabase. */
export const apiReal = {
  listarCostos, crearCosto, actualizarCosto, eliminarCosto, obtenerAjustes, guardarAjuste,
  listarEgresos, crearEgreso, actualizarEgreso, eliminarEgreso,
  listarClientes, crearCliente, actualizarCliente, eliminarCliente, subirFoto, borrarFotos,
};
