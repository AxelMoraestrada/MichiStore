import { esc } from "../utils/format.js";
import { apiReal } from "./api.js";
import { montarProductos } from "./productos.js";
import { montarClientes } from "./clientes.js";
import { montarCostos } from "./costos.js";
import { montarEgresos } from "./egresos.js";
import { montarResumen } from "./resumen.js";
import { montarAjustes } from "./ajustes.js";

const icono = (trazos) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${trazos}</svg>`;

/** Módulos del menú lateral. Para agregar uno nuevo: crea su archivo y súmalo aquí. */
const MODULOS = [
  { id: "productos", titulo: "Productos", ancho: false, icono: icono('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'), montar: (c) => montarProductos(c) },
  { id: "clientes", titulo: "Clientes", ancho: false, icono: icono('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.2c2.2.2 3.7 1.6 4.2 4"/>'), montar: (c) => montarClientes(c, apiReal) },
  { id: "costos", titulo: "Costos y ventas", ancho: true, icono: icono('<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>'), montar: (c) => montarCostos(c, apiReal) },
  { id: "egresos", titulo: "Egresos", ancho: false, icono: icono('<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 12h.01M17.5 12h.01"/>'), montar: (c) => montarEgresos(c, apiReal) },
  { id: "resumen", titulo: "Resumen", ancho: true, icono: icono('<path d="M5 20V10M12 20V4M19 20v-7"/>'), montar: (c) => montarResumen(c, apiReal) },
  { id: "ajustes", titulo: "Ajustes", ancho: false, icono: icono('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'), montar: (c, usuario) => montarAjustes(c, apiReal, usuario) },
];

const moduloDesdeHash = () => {
  const id = location.hash.replace(/^#\/?/, "");
  return MODULOS.find((m) => m.id === id) ?? MODULOS[0];
};

/** Estructura del panel: menú lateral + barra superior + el módulo activo. */
export function mostrarPanel(raiz, usuario, { alSalir }) {
  raiz.innerHTML = `
    <div class="ad-app" id="ad-app">
      <aside class="ad-side" id="ad-side" aria-label="Menú del panel">
        <div class="ad-side-marca"><strong>Mich</strong><small>iStore · Panel</small></div>
        <nav class="ad-nav">
          ${MODULOS.map((m) => `<a href="#/${m.id}" data-mod="${m.id}">${m.icono}<span>${esc(m.titulo)}</span></a>`).join("")}
        </nav>
        <a class="ad-side-tienda" href="/" target="_blank" rel="noopener">
          ${icono('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>')}<span>Ver tienda</span>
        </a>
      </aside>
      <div class="ad-velo" id="ad-velo" hidden></div>
      <div class="ad-col">
        <header class="ad-top">
          <button class="ad-hamb" id="ad-hamb" type="button" aria-label="Abrir menú" aria-controls="ad-side" aria-expanded="false">${icono('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button>
          <span class="ad-top-titulo" id="ad-top-titulo"></span>
          <div class="ad-user"><span>${esc(usuario.email)}</span><button class="ad-btn" id="salir" type="button">Cerrar sesión</button></div>
        </header>
        <main class="ad-wrap" id="ad-main"><div id="ad-contenido"></div></main>
      </div>
    </div>`;

  const $ = (id) => raiz.querySelector(`#${id}`);
  const app = $("ad-app");

  function abrirMenu(abierto) {
    app.classList.toggle("ad-nav-abierta", abierto);
    $("ad-velo").hidden = !abierto;
    $("ad-hamb").setAttribute("aria-expanded", String(abierto));
  }

  function mostrarModulo() {
    const modulo = moduloDesdeHash();
    raiz.querySelectorAll("[data-mod]").forEach((a) => {
      if (a.dataset.mod === modulo.id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    $("ad-top-titulo").textContent = modulo.titulo;
    $("ad-main").classList.toggle("ad-ancho", modulo.ancho);
    document.title = `${modulo.titulo} — Panel Mich iStore`;
    abrirMenu(false);

    // Contenedor nuevo en cada cambio: así no se acumulan eventos de módulos anteriores.
    const nuevo = document.createElement("div");
    nuevo.id = "ad-contenido";
    $("ad-contenido").replaceWith(nuevo);
    modulo.montar(nuevo, usuario);
  }

  $("ad-hamb").addEventListener("click", () => abrirMenu(!app.classList.contains("ad-nav-abierta")));
  $("ad-velo").addEventListener("click", () => abrirMenu(false));
  $("salir").addEventListener("click", alSalir);
  window.addEventListener("hashchange", mostrarModulo);
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") abrirMenu(false); });

  mostrarModulo();
}
