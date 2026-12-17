import { esc, fotosDe } from "../utils/format.js";

/** Ilustración SVG de un iPhone con el degradado del color del equipo. */
function arteCelular(equipo, sufijo = "") {
  const id = `g${String(equipo.id).replace(/[^\w-]/g, "")}${sufijo}`;
  const [claro, oscuro] = equipo.tono;
  return `<svg viewBox="0 0 300 400" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${claro}"/><stop offset="1" stop-color="${oscuro}"/></linearGradient></defs>
    <rect width="300" height="400" fill="#F5F5F7"/><ellipse cx="150" cy="352" rx="92" ry="12" fill="#0B0B0C" opacity=".08"/>
    <g transform="rotate(-7 150 200)"><rect x="92" y="54" width="120" height="262" rx="26" fill="url(#${id})" stroke="#0B0B0C" stroke-opacity=".8" stroke-width="3"/>
    <rect x="105" y="66" width="46" height="46" rx="13" fill="#0B0B0C" opacity=".82"/><circle cx="117" cy="78" r="8" fill="#2a2a2d" stroke="#6E6E73"/><circle cx="139" cy="78" r="8" fill="#2a2a2d" stroke="#6E6E73"/><circle cx="128" cy="100" r="8" fill="#2a2a2d" stroke="#6E6E73"/></g></svg>`;
}

/**
 * Imagen del equipo: usa la primera foto real si existe;
 * si no, muestra la ilustración.
 */
export function imagenEquipo(equipo, sufijo = "") {
  const [principal] = fotosDe(equipo);
  if (!principal) return arteCelular(equipo, sufijo);
  const alt = `${equipo.modelo} ${equipo.color}, ${equipo.cap}`;
  return `<img src="${esc(principal)}" alt="${esc(alt)}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover" />`;
}
