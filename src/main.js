import "./styles/main.css";

import { cargarEquipos, elegirDestacado } from "./data/api.js";
import { cargarClientes } from "./data/clientes.js";
import { enlaceGeneral, enlacePedido } from "./utils/whatsapp.js";
import { renderDestacado } from "./components/destacado.js";
import { renderCatalogo, renderErrorCatalogo } from "./components/catalogo.js";
import { renderClientes } from "./components/clientes.js";
import { initModal } from "./components/modal.js";
import { initVisor } from "./components/visor.js";
import { initMenu } from "./components/menu.js";

const abrirVisor = initVisor();
const abrirEquipo = initModal(abrirVisor);

/** Los botones de WhatsApp sin mensaje propio apuntan al chat general. */
function enlazarWhatsApp() {
  document.querySelectorAll("[data-whatsapp]:not([target])").forEach((a) => {
    a.href = enlaceGeneral();
    a.target = "_blank";
    a.rel = "noopener";
  });
}

async function iniciar() {
  const botonPedido = document.getElementById("pedido-wa");
  if (botonPedido) botonPedido.href = enlacePedido();
  initMenu();
  enlazarWhatsApp();

  try {
    const equipos = await cargarEquipos();
    renderDestacado(elegirDestacado(equipos));
    renderCatalogo(equipos, { alVerDetalle: abrirEquipo, alVerFotos: abrirVisor });
  } catch (error) {
    console.error("No se pudo cargar el catálogo:", error);
    renderDestacado(null);
    renderErrorCatalogo();
  }
  enlazarWhatsApp();

  // Fotos de clientes: si falla o no hay ninguna, la sección simplemente no aparece
  try {
    renderClientes(await cargarClientes(), abrirVisor);
  } catch (error) {
    console.error("No se pudieron cargar las fotos de clientes:", error);
  }
}

iniciar();
