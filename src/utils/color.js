// El panel pide el color como texto ("Titanio negro"); aquí se convierte en un color de muestra.
const COLORES = [
  ["titanio desierto", "#C8A98B"], ["desierto", "#C8A98B"],
  ["titanio natural", "#CFCBC4"], ["natural", "#CFCBC4"],
  ["titanio negro", "#3B3B3F"], ["titanio blanco", "#E8E6E1"], ["titanio azul", "#5B6E8A"],
  ["medianoche", "#111827"], ["negro", "#1F2937"], ["black", "#1F2937"],
  ["estelar", "#F1EEE9"], ["starlight", "#F1EEE9"], ["blanco", "#F3F4F6"], ["white", "#F3F4F6"],
  ["plata", "#E5E7EB"], ["silver", "#E5E7EB"],
  ["grafito", "#4B5563"], ["gris", "#6B7280"],
  ["glaciar", "#CFE3E8"], ["celeste", "#BAE6FD"],
  ["azul", "#93C5FD"], ["blue", "#93C5FD"],
  ["verde", "#A7C4A0"], ["green", "#A7C4A0"],
  ["rosa", "#F4C2D0"], ["pink", "#F4C2D0"],
  ["rojo", "#DC2626"], ["red", "#DC2626"],
  ["amarillo", "#F5E08A"], ["yellow", "#F5E08A"],
  ["lavanda", "#C4B5FD"], ["morado", "#A78BFA"], ["purpura", "#A78BFA"], ["purple", "#A78BFA"],
  ["dorado", "#D9BF8C"], ["oro", "#D9BF8C"], ["gold", "#D9BF8C"],
  ["naranja", "#F59E0B"], ["orange", "#F59E0B"],
];

const quitarTildes = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Color de muestra (#RRGGBB) a partir del nombre del color. */
export function colorHex(nombre = "") {
  const n = quitarTildes(nombre.toLowerCase());
  const hallado = COLORES.find(([clave]) => n.includes(clave));
  return hallado ? hallado[1] : "#9CA3AF";
}

function mezclar(hex, destino, cantidad) {
  const c = (i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const m = (i) => Math.round(c(i) + (destino - c(i)) * cantidad).toString(16).padStart(2, "0");
  return `#${m(0)}${m(1)}${m(2)}`;
}

/** [claro, oscuro] para el degradado de la ilustración. */
export function tonoDesdeHex(hex) {
  return [mezclar(hex, 255, 0.28), mezclar(hex, 0, 0.16)];
}
