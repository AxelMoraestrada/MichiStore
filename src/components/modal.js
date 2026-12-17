import { formatPrecio, detalleEquipo, esc, fotosDe, incluyeDe } from "../utils/format.js";
import { ACCESORIOS } from "../data/accesorios.js";
import { enlaceEquipo } from "../utils/whatsapp.js";

/** Diálogo de detalle de equipo. Devuelve la función para abrirlo. */
export function initModal(abrirVisor) {
  const dialogo = document.getElementById("opciones");
  const cerrar = document.getElementById("opc-cerrar");
  if (!dialogo) return () => {};

  cerrar?.addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", (e) => {
    if (e.target === dialogo) dialogo.close();
  });

  return function abrirEquipo(equipo) {
    const fotos = fotosDe(equipo);
    document.getElementById("opc-t").textContent = equipo.modelo;
    document.getElementById("opc-sub").textContent =
      `${detalleEquipo(equipo)} · ${equipo.color} · ${formatPrecio(equipo.precio)}`;

    // Lista "Incluye": se crea una sola vez, entre el subtítulo y las opciones
    let acc = document.getElementById("opc-acc");
    if (!acc) {
      acc = document.createElement("ul");
      acc.id = "opc-acc";
      acc.className = "opc-acc";
      document.getElementById("opc-lista").insertAdjacentElement("beforebegin", acc);
    }
    const incluidos = incluyeDe(equipo);
    acc.innerHTML = ACCESORIOS.map((a) => {
      const si = incluidos.includes(a.id);
      return `<li class="${si ? "si" : "no"}"><span class="ico" aria-hidden="true">${si ? "✓" : "✕"}</span><span>${esc(a.nombre)}</span><em>${si ? "Incluido" : "No incluido"}</em></li>`;
    }).join("");

    const verFotos = fotos.length
      ? `<li><button type="button" id="opc-fotos"><span>Ver fotos (${fotos.length})</span><span aria-hidden="true">›</span></button></li>`
      : "";
    document.getElementById("opc-lista").innerHTML = `${verFotos}<li><a href="${esc(enlaceEquipo(equipo))}" target="_blank" rel="noopener"><span>Pedir por WhatsApp</span><span aria-hidden="true">›</span></a></li>`;

    document.getElementById("opc-fotos")?.addEventListener("click", () => {
      dialogo.close();
      abrirVisor(equipo);
    });
    dialogo.showModal();
  };
}
