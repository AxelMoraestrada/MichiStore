let temporizador;

/** Aviso breve en pantalla. tipo: "ok" | "error" */
export function toast(mensaje, tipo = "ok") {
  const el = document.getElementById("ad-toast");
  if (!el) return;
  el.textContent = mensaje;
  el.className = `ad-toast ad-toast-${tipo} ad-toast-visible`;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => el.classList.remove("ad-toast-visible"), tipo === "error" ? 5000 : 2600);
}

/** Texto del error de Supabase en español sencillo. */
export function mensajeError(error) {
  const m = String(error?.message ?? error ?? "");
  if (/invalid login/i.test(m)) return "Correo o contraseña incorrectos.";
  if (/row-level security|permission denied|not authorized/i.test(m)) return "No tienes permiso para hacer esto. Revisa que tu correo sea el de administrador en el SQL.";
  if (esTablaFaltante(error)) return "Falta crear las tablas de costos. Ejecuta supabase/costos.sql en Supabase (SQL Editor).";
  if (/failed to fetch|network/i.test(m)) return "Sin conexión. Revisa tu internet e inténtalo otra vez.";
  return m || "Ocurrió un error inesperado.";
}

/** ¿El error es porque las tablas de costos/ajustes todavía no existen en Supabase? */
export function esTablaFaltante(error) {
  const m = String(error?.message ?? error ?? "");
  return error?.code === "42P01" || error?.code === "PGRST205" || /does not exist|could not find the table|schema cache/i.test(m);
}
