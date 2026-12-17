import { imagenEquipo } from "./arteCelular.js";
import { formatPrecio, detalleEquipo, esc, fotosDe, incluyeDe } from "../utils/format.js";
import { ACCESORIOS } from "../data/accesorios.js";

const lista = () => document.getElementById("lista");
const contador = () => document.getElementById("estado-carga");

/**
 * Pinta el catálogo de equipos en stock (de menor a mayor precio).
 * @param {Array} equipos lista de equipos
 * @param {{alVerDetalle: Function, alVerFotos: Function}} acciones
 */
export function renderCatalogo(equipos, { alVerDetalle, alVerFotos }) {
  const ul = lista();
  if (!ul) return;

  const ordenados = [...equipos].sort((a, b) => a.precio - b.precio);

  ul.setAttribute("aria-busy", "false");
  const c = contador();
  if (c) c.textContent = `· ${ordenados.length} ${ordenados.length === 1 ? "equipo" : "equipos"}`;

  if (!ordenados.length) {
    ul.innerHTML = '<li class="msg">Por ahora no hay equipos en stock. Consúltanos por pedido.</li>';
    return;
  }

  ul.innerHTML = "";
  for (const equipo of ordenados) {
    const esSemi = equipo.estado === "seminuevo";
    const enOferta = equipo.precioAnterior && equipo.precioAnterior > equipo.precio;
    const tieneFotos = fotosDe(equipo).length > 0;
    const incluidos = ACCESORIOS.filter((a) => incluyeDe(equipo).includes(a.id)).map((a) => a.corto);
    const li = document.createElement("li");
    li.innerHTML = `<span class="badge${esSemi ? " seminuevo" : ""}">${esSemi ? "Seminuevo" : "Nuevo"}</span>
      <div class="foto${tieneFotos ? " con-fotos" : ""}">${imagenEquipo(equipo)}</div>
      <h3>${esc(equipo.modelo)}</h3>
      <span class="dot" style="background:${esc(equipo.hex)}" title="${esc(equipo.color)}"></span>
      <p>${esc(detalleEquipo(equipo))}</p>
      ${incluidos.length ? `<p class="incluye">Incluye: ${esc(incluidos.join(" · "))}</p>` : ""}
      ${enOferta ? `<s class="precio-ant">${formatPrecio(equipo.precioAnterior)}</s>` : ""}
      <span class="precio">${formatPrecio(equipo.precio)}</span>
      <button type="button">Ver detalle</button>`;
    li.querySelector("button").addEventListener("click", () => alVerDetalle(equipo));
    if (tieneFotos) li.querySelector(".foto").addEventListener("click", () => alVerFotos(equipo));
    ul.appendChild(li);
  }
}

/** Mensaje cuando no se pudo cargar el catálogo. */
export function renderErrorCatalogo() {
  const ul = lista();
  if (!ul) return;
  ul.setAttribute("aria-busy", "false");
  const c = contador();
  if (c) c.textContent = "";
  ul.innerHTML = '<li class="msg">No pudimos cargar el catálogo en este momento. Escríbenos por WhatsApp y te enviamos las opciones.</li>';
}
