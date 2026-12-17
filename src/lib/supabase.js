// Conexión con Supabase. La librería se descarga solo si el proyecto está configurado,
// así la página pública no carga código de más cuando se usan los datos locales.
const URL = import.meta.env.VITE_SUPABASE_URL;
const CLAVE = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const BUCKET = "productos";
export const supabaseConfigurado = Boolean(URL && CLAVE);

let cliente = null;

/** Devuelve el cliente de Supabase, o null si faltan las variables de entorno. */
export async function getSupabase() {
  if (!supabaseConfigurado) return null;
  if (!cliente) {
    const { createClient } = await import("@supabase/supabase-js");
    cliente = createClient(URL, CLAVE);
  }
  return cliente;
}
