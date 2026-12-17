import { formatPrecio, esc } from "../utils/format.js";
import { listarProductos, actualizarProducto } from "./api.js";
import { abrirFormulario } from "./formulario.js";
import { toast, mensajeError } from "./ui.js";

/** Módulo "Productos": lista con búsqueda, stock y visibilidad. */
export function montarProductos(raiz) {
  let productos = [];
  let busqueda = "";
  let filtro = "todos";

  raiz.innerHTML = `
      <div class="ad-cab">
        <div><h1>Productos</h1><p id="ad-stats" class="ad-sub">Cargando…</p></div>
        <button class="ad-btn ad-btn-pri" id="nuevo" type="button">+ Agregar producto</button>
      </div>
      <div class="ad-tools">
        <input id="buscar" type="search" placeholder="Buscar por modelo o color…" aria-label="Buscar" />
        <select id="filtro" aria-label="Filtrar">
          <option value="todos">Todos</option>
          <option value="visibles">Visibles</option>
          <option value="ocultos">Ocultos</option>
          <option value="agotados">Agotados</option>
        </select>
      </div>
      <ul class="ad-lista" id="ad-lista" aria-live="polite"></ul>
      <p class="ad-pie">Los cambios se ven en la tienda de inmediato. Un producto aparece en la tienda solo si está <b>visible</b> y tiene <b>stock</b>.</p>`;

  const $ = (id) => raiz.querySelector(`#${id}`);

  function pintar() {
    const q = busqueda.trim().toLowerCase();
    const visibles = productos.filter((p) => p.visible).length;
    const agotados = productos.filter((p) => p.stock === 0).length;
    $("ad-stats").textContent = `${productos.length} ${productos.length === 1 ? "producto" : "productos"} · ${visibles} visibles · ${agotados} agotados`;

    const lista = productos.filter((p) => {
      if (q && !`${p.modelo} ${p.color}`.toLowerCase().includes(q)) return false;
      if (filtro === "visibles") return p.visible;
      if (filtro === "ocultos") return !p.visible;
      if (filtro === "agotados") return p.stock === 0;
      return true;
    });

    $("ad-lista").innerHTML = lista.length
      ? lista.map((p) => `
        <li class="ad-fila-prod${p.visible ? "" : " ad-oculto"}" data-id="${esc(p.id)}">
          <div class="ad-thumb">${p.fotos?.[0] ? `<img src="${esc(p.fotos[0])}" alt="" />` : '<span aria-hidden="true">📱</span>'}${p.fotos?.length > 1 ? `<i>${p.fotos.length}</i>` : ""}</div>
          <div class="ad-info">
            <strong>${esc(p.modelo)}${p.visible ? "" : ' <em class="ad-tag">Oculto</em>'}${p.stock === 0 ? ' <em class="ad-tag ad-tag-rojo">Agotado</em>' : ""}${p.destacado ? ' <em class="ad-tag ad-tag-negro">Destacado</em>' : ""}</strong>
            <span>${esc(p.capacidad)} · ${esc(p.color || "—")} · ${p.estado === "nuevo" ? "Nuevo" : `Seminuevo${p.bateria ? ` · Batería ${p.bateria}%` : ""}`}</span>
          </div>
          <div class="ad-precio">${p.precio_anterior ? `<s>${formatPrecio(Number(p.precio_anterior))}</s>` : ""}<b>${formatPrecio(Number(p.precio))}</b></div>
          <div class="ad-stock" aria-label="Stock">
            <button type="button" data-accion="menos" aria-label="Restar una unidad">−</button>
            <span>${p.stock}</span>
            <button type="button" data-accion="mas" aria-label="Sumar una unidad">+</button>
          </div>
          <label class="ad-switch"><input type="checkbox" data-accion="visible" ${p.visible ? "checked" : ""} /><i></i><span>Visible</span></label>
          <button type="button" class="ad-btn" data-accion="editar">Editar</button>
        </li>`).join("")
      : `<li class="ad-vacio">${productos.length ? "Ningún producto coincide con la búsqueda." : "Aún no hay productos. Pulsa “+ Agregar producto” para crear el primero."}</li>`;
  }

  async function cargar() {
    try {
      productos = await listarProductos();
      pintar();
    } catch (error) {
      $("ad-stats").textContent = "No se pudo cargar.";
      toast(mensajeError(error), "error");
    }
  }

  /** Cambia un campo con efecto inmediato y lo revierte si falla. */
  async function cambiar(id, campos) {
    const p = productos.find((x) => x.id === id);
    const antes = { ...p };
    Object.assign(p, campos);
    pintar();
    try {
      Object.assign(p, await actualizarProducto(id, campos));
    } catch (error) {
      Object.assign(p, antes);
      toast(mensajeError(error), "error");
    }
    pintar();
  }

  $("ad-lista").addEventListener("click", (e) => {
    const boton = e.target.closest("[data-accion]");
    if (!boton || boton.dataset.accion === "visible") return;
    const id = boton.closest("li").dataset.id;
    const p = productos.find((x) => x.id === id);
    if (boton.dataset.accion === "mas") cambiar(id, { stock: p.stock + 1 });
    if (boton.dataset.accion === "menos" && p.stock > 0) cambiar(id, { stock: p.stock - 1 });
    if (boton.dataset.accion === "editar") abrirFormulario(p, { alCambiar: cargar });
  });
  $("ad-lista").addEventListener("change", (e) => {
    if (e.target.dataset.accion === "visible") cambiar(e.target.closest("li").dataset.id, { visible: e.target.checked });
  });

  $("nuevo").addEventListener("click", () => abrirFormulario(null, { alCambiar: cargar }));
  $("buscar").addEventListener("input", (e) => { busqueda = e.target.value; pintar(); });
  $("filtro").addEventListener("change", (e) => { filtro = e.target.value; pintar(); });

  cargar();
}
