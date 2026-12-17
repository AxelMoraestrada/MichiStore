import { imagenEquipo } from "./arteCelular.js";
import { formatPrecio, esc } from "../utils/format.js";
import { enlaceEquipo } from "../utils/whatsapp.js";

/** Pinta el equipo destacado en #destacado (o un aviso si aún no hay equipos). */
export function renderDestacado(equipo) {
  const contenedor = document.getElementById("destacado");
  if (!contenedor) return;

  if (!equipo) {
    contenedor.innerHTML = '<div class="feat"><p class="feat-k">Pronto nuevos equipos</p></div>';
    return;
  }

  const enOferta = equipo.precioAnterior && equipo.precioAnterior > equipo.precio;
  contenedor.innerHTML = `<div class="feat">
    <div style="position:relative;aspect-ratio:4/4.2;border-radius:30px;overflow:hidden">${imagenEquipo(equipo, "b")}
      <button type="button" aria-label="Anterior" style="left:10px;top:44%">‹</button><button type="button" aria-label="Siguiente" style="right:10px;top:44%">›</button>
    </div>
    <p class="feat-k">Destacado</p><h3>${esc(equipo.modelo)}</h3><p>${esc(equipo.cap)} · ${esc(equipo.color)}</p>
    <div><span class="precio">${enOferta ? `<s class="precio-ant">${formatPrecio(equipo.precioAnterior)}</s> ` : ""}${formatPrecio(equipo.precio)}</span><a class="btn pri" data-whatsapp href="${enlaceEquipo(equipo)}" target="_blank" rel="noopener">Lo quiero</a></div>
  </div>`;
}
