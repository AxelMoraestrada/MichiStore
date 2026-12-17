import { INSTAGRAM_URL } from "../config.js";
import { esc } from "../utils/format.js";

const POR_PAGINA = 4;

/**
 * Sección "Clientes": se muestra solo si hay fotos.
 * @param {Array} fotos filas de la tabla testimonios
 * @param {(visor: object, indice: number) => void} abrirVisor
 */
export function renderClientes(fotos, abrirVisor) {
  const seccion = document.getElementById("clientes");
  if (!seccion || !fotos.length) return;

  const grid = document.getElementById("cl-grid");
  const botonMas = document.getElementById("cl-mas");
  const seguir = document.getElementById("cl-seguir");
  let mostradas = 0;

  document.getElementById("cl-n").textContent = String(fotos.length);
  if (INSTAGRAM_URL) {
    seguir.href = INSTAGRAM_URL;
    seguir.hidden = false;
  }

  function mostrarMas() {
    const lote = fotos.slice(mostradas, mostradas + POR_PAGINA);
    lote.forEach((f, i) => {
      const indice = mostradas + i;
      const li = document.createElement("li");
      li.innerHTML = `<button type="button" class="cl-tile" aria-label="Ver foto ${indice + 1} de ${fotos.length}"><img src="${esc(f.foto)}" alt="${esc(f.titulo || "Cliente de Mich iStore")}" loading="lazy" decoding="async" /></button>`;
      li.querySelector("button").addEventListener("click", () => {
        abrirVisor({
          modelo: "Clientes Mich iStore",
          fotos: fotos.map((x) => x.foto),
          pie: fotos.map((x) => x.titulo || "Cliente de Mich iStore"),
        }, indice);
      });
      grid.appendChild(li);
    });
    mostradas += lote.length;
    botonMas.hidden = mostradas >= fotos.length;
  }

  botonMas.addEventListener("click", mostrarMas);
  mostrarMas();
  seccion.hidden = false;
}
