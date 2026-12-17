import { esc, fotosDe } from "../utils/format.js";

/** Visor de fotos a pantalla completa. Devuelve la función para abrirlo. */
export function initVisor() {
  const dialogo = document.getElementById("visor");
  if (!dialogo) return () => {};

  document.getElementById("visor-cerrar")?.addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", (e) => {
    if (e.target === dialogo) dialogo.close();
  });

  /**
   * @param {object} equipo  { modelo, fotos, pie? }  (pie: texto, o lista de textos uno por foto)
   * @param {number} indice  foto con la que se abre
   */
  return function abrirVisor(equipo, indice = 0) {
    const fotos = fotosDe(equipo);
    if (!fotos.length) return;
    const contenedor = document.getElementById("visor-fotos");
    contenedor.innerHTML = fotos
      .map((url, i) => `<img src="${esc(url)}" alt="${esc(equipo.modelo)} — foto ${i + 1} de ${fotos.length}" loading="lazy" />`)
      .join("");

    const pie = Array.isArray(equipo.pie) ? equipo.pie[indice] : equipo.pie;
    document.getElementById("visor-pie").textContent =
      pie ?? (fotos.length > 1 ? `${equipo.modelo} · desliza para ver las ${fotos.length} fotos` : equipo.modelo);

    dialogo.showModal();
    contenedor.children[indice]?.scrollIntoView({ inline: "start", block: "nearest" });
  };
}
