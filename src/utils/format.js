/** Formatea un número como precio en soles: S/ 1,500.00 */
export function formatPrecio(n) {
  return "S/ " + n.toLocaleString("en-US", { minimumFractionDigits: 2 });
}

/** Línea de detalle: capacidad + batería (o "Equipo nuevo"). */
export function detalleEquipo(equipo) {
  return equipo.bateria
    ? `${equipo.cap} · Batería ${equipo.bateria}%`
    : `${equipo.cap} · Equipo nuevo`;
}

/** Escapa texto para usarlo dentro de HTML (los datos vienen del panel de administración). */
export function esc(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

/** Lista de fotos de un equipo (vacía si no tiene). */
export function fotosDe(equipo) {
  if (Array.isArray(equipo.fotos) && equipo.fotos.length) return equipo.fotos;
  return equipo.foto ? [equipo.foto] : [];
}

/** Ids de los accesorios incluidos (vacío si no tiene). */
export function incluyeDe(equipo) {
  return Array.isArray(equipo.incluye) ? equipo.incluye : [];
}
