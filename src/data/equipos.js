/**
 * Equipos de ejemplo. Se usan solo si Supabase no está configurado;
 * con Supabase, los equipos se administran desde /admin.
 *
 *
 * Campos:
 *  id      identificador único
 *  modelo  nombre del equipo
 *  gen     generación (13, 14, 15, 16…)
 *  cap     capacidad de almacenamiento
 *  color   nombre del color
 *  hex     color de muestra (punto en la tarjeta)
 *  bateria salud de batería en % (null si es un equipo nuevo)
 *  precio  precio en soles (S/)
 *  estado  "nuevo" | "seminuevo"
 *  orden   mientras más alto, más reciente en la lista
 *  tono    [claro, oscuro] para el degradado de la ilustración
 *  foto    ruta de la foto real, por ejemplo "/img/iphone-14.webp"
 *          (el archivo va en public/img/). Si es null se usa la ilustración.
 */
export const equipos = [
  { id: 1, modelo: "iPhone 16 Pro Max", gen: 16, cap: "256 GB", color: "Titanio desierto", hex: "#C8A98B", bateria: null, precio: 3200, estado: "seminuevo", orden: 6, tono: ["#d8c3ad", "#a98c72"], foto: null, destacado: true },
  { id: 2, modelo: "iPhone 15 Pro Max", gen: 15, cap: "512 GB", color: "Titanio natural", hex: "#CFCBC4", bateria: 90, precio: 2900, estado: "seminuevo", orden: 5, tono: ["#d9d6d0", "#a8a59f"], foto: null },
  { id: 3, modelo: "iPhone 14 Pro", gen: 14, cap: "512 GB", color: "Plata", hex: "#E5E7EB", bateria: 92, precio: 2200, estado: "seminuevo", orden: 3, tono: ["#eef0f3", "#c3c7ce"], foto: null },
  { id: 4, modelo: "iPhone 16", gen: 16, cap: "128 GB", color: "Negro", hex: "#1F2937", bateria: null, precio: 3450, estado: "nuevo", orden: 7, tono: ["#4b5563", "#1f2937"], foto: null },
  { id: 5, modelo: "iPhone 15", gen: 15, cap: "128 GB", color: "Azul", hex: "#93C5FD", bateria: 88, precio: 1950, estado: "seminuevo", orden: 4, tono: ["#bcd6f5", "#7ea6d6"], foto: null },
  { id: 6, modelo: "iPhone 14", gen: 14, cap: "128 GB", color: "Medianoche", hex: "#111827", bateria: 86, precio: 1500, estado: "seminuevo", orden: 2, tono: ["#374151", "#111827"], foto: null },
];

