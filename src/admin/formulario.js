import { MODELOS, CAPACIDADES, generacionDe } from "../data/modelos.js";
import { ACCESORIOS } from "../data/accesorios.js";
import { colorHex } from "../utils/color.js";
import { esc } from "../utils/format.js";
import { prepararImagen } from "./imagenes.js";
import { crearProducto, actualizarProducto, eliminarProducto, quitarDestacadoAOtros, subirFoto, borrarFotos } from "./api.js";
import { toast, mensajeError } from "./ui.js";

const OTRO = "__otro__";

/**
 * Abre el formulario de producto (nuevo si producto es null).
 * @param {object|null} producto
 * @param {{alCambiar: Function}} opciones se llama después de guardar o eliminar
 */
export function abrirFormulario(producto, { alCambiar }) {
  const editando = Boolean(producto);
  const p = producto ?? { modelo: MODELOS[0], capacidad: "128 GB", color: "", estado: "seminuevo", bateria: "", stock: 1, precio: "", precio_anterior: "", visible: true, destacado: false, fotos: [], incluye: [] };

  // Cada foto es { url } (ya subida) o { blob, vista } (pendiente de subir al guardar)
  let fotos = p.fotos.map((url) => ({ url }));
  const originales = [...p.fotos];
  let estado = p.estado;

  const dialogo = document.createElement("dialog");
  dialogo.className = "ad-dlg";
  document.body.appendChild(dialogo);

  const esModeloLista = MODELOS.includes(p.modelo);
  const opcionesModelo = MODELOS.map((m) => `<option value="${esc(m)}"${m === p.modelo ? " selected" : ""}>${esc(m)}</option>`).join("")
    + `<option value="${OTRO}"${esModeloLista ? "" : " selected"}>Otro modelo…</option>`;

  dialogo.innerHTML = `
    <form class="ad-form" novalidate>
      <div class="ad-form-cab">
        <h2>${editando ? "Editar producto" : "Nuevo producto"}</h2>
        <button type="button" class="ad-btn" data-cerrar>Cancelar</button>
      </div>

      <section class="ad-fotos">
        <div class="ad-fotos-cab">
          <strong>Fotos</strong>
          <button type="button" class="ad-btn" id="f-agregar">+ Agregar fotos</button>
          <input type="file" id="f-archivos" accept="image/*" multiple hidden />
        </div>
        <ul class="ad-fotos-lista" id="f-fotos"></ul>
        <p class="ad-ayuda">La primera es la <b>principal</b> (la que sale primero en la tienda). Usa fotos propias del equipo: espalda, frente con pantalla encendida, bordes y la salud de batería. Se achican solas al subirlas.</p>
      </section>

      <label class="ad-campo">Modelo
        <select id="f-modelo">${opcionesModelo}</select>
      </label>
      <label class="ad-campo" id="f-otro-caja" ${esModeloLista ? "hidden" : ""}>Nombre del modelo
        <input id="f-otro" type="text" value="${esModeloLista ? "" : esc(p.modelo)}" placeholder="Ej. iPhone 12 Pro" />
      </label>

      <div class="ad-fila">
        <label class="ad-campo">Capacidad
          <input id="f-cap" list="f-caps" type="text" value="${esc(p.capacidad)}" placeholder="256 GB" />
          <datalist id="f-caps">${CAPACIDADES.map((c) => `<option value="${c}">`).join("")}</datalist>
        </label>
        <label class="ad-campo">Color
          <input id="f-color" type="text" value="${esc(p.color)}" placeholder="Titanio negro" />
        </label>
      </div>

      <div class="ad-campo">Estado
        <div class="ad-seg" role="group" aria-label="Estado">
          <button type="button" data-estado="nuevo">Nuevo</button>
          <button type="button" data-estado="seminuevo">Seminuevo</button>
        </div>
      </div>

      <div class="ad-fila">
        <label class="ad-campo" id="f-bat-caja">Salud de batería (%)
          <input id="f-bat" type="number" min="1" max="100" inputmode="numeric" value="${esc(p.bateria ?? "")}" />
        </label>
        <label class="ad-campo">Unidades en stock
          <input id="f-stock" type="number" min="0" step="1" inputmode="numeric" value="${esc(p.stock)}" />
        </label>
      </div>

      <div class="ad-fila">
        <label class="ad-campo">Precio (S/)
          <input id="f-precio" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(p.precio ?? "")}" />
        </label>
        <label class="ad-campo">Precio anterior (S/)
          <input id="f-prev" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(p.precio_anterior ?? "")}" />
          <small>Solo si es una rebaja real. Vacío = sin oferta.</small>
        </label>
      </div>

      <fieldset class="ad-incluye">
        <legend>Incluye</legend>
        ${ACCESORIOS.map((a) => `<label class="ad-check"><input type="checkbox" data-acc="${a.id}" ${(p.incluye ?? []).includes(a.id) ? "checked" : ""} /> ${esc(a.nombre)}</label>`).join("")}
      </fieldset>

      <label class="ad-check"><input id="f-visible" type="checkbox" ${p.visible ? "checked" : ""} /> Visible en la tienda</label>
      <label class="ad-check"><input id="f-destacado" type="checkbox" ${p.destacado ? "checked" : ""} /> Mostrar como equipo destacado en la portada</label>

      <p class="ad-error" id="f-error" role="alert" hidden></p>

      <div class="ad-form-pie">
        ${editando ? '<button type="button" class="ad-btn ad-btn-peligro" id="f-eliminar">Eliminar</button>' : "<span></span>"}
        <button type="submit" class="ad-btn ad-btn-pri" id="f-guardar">Guardar</button>
      </div>
    </form>`;

  const $ = (id) => dialogo.querySelector(`#${id}`);
  const form = dialogo.querySelector("form");

  // ---------- Fotos ----------
  function pintarFotos() {
    $("f-fotos").innerHTML = fotos.length
      ? fotos.map((f, i) => `<li>
          <img src="${esc(f.vista ?? f.url)}" alt="Foto ${i + 1}" />
          ${i === 0 ? '<span class="ad-principal">Principal</span>' : `<button type="button" class="ad-mini" data-principal="${i}">Hacer principal</button>`}
          <button type="button" class="ad-quitar" data-quitar="${i}" aria-label="Quitar foto ${i + 1}">✕</button>
        </li>`).join("")
      : '<li class="ad-sin-fotos">Sin fotos: en la tienda se verá una ilustración del equipo.</li>';
  }
  pintarFotos();

  $("f-agregar").addEventListener("click", () => $("f-archivos").click());
  $("f-archivos").addEventListener("change", async (e) => {
    const archivos = [...e.target.files];
    e.target.value = "";
    for (const archivo of archivos) {
      try {
        const blob = await prepararImagen(archivo);
        fotos.push({ blob, vista: URL.createObjectURL(blob) });
      } catch {
        toast(`No se pudo leer "${archivo.name}". Prueba con una foto JPG o PNG.`, "error");
      }
    }
    pintarFotos();
  });
  $("f-fotos").addEventListener("click", (e) => {
    const quitar = e.target.closest("[data-quitar]");
    const principal = e.target.closest("[data-principal]");
    if (quitar) fotos.splice(Number(quitar.dataset.quitar), 1);
    if (principal) fotos.unshift(...fotos.splice(Number(principal.dataset.principal), 1));
    if (quitar || principal) pintarFotos();
  });

  // ---------- Campos ----------
  function pintarEstado() {
    dialogo.querySelectorAll("[data-estado]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.estado === estado)));
    $("f-bat-caja").hidden = estado === "nuevo";
  }
  pintarEstado();
  dialogo.querySelector(".ad-seg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-estado]");
    if (b) { estado = b.dataset.estado; pintarEstado(); }
  });
  $("f-modelo").addEventListener("change", () => { $("f-otro-caja").hidden = $("f-modelo").value !== OTRO; });

  // ---------- Cerrar ----------
  const cerrar = () => {
    fotos.forEach((f) => f.vista && URL.revokeObjectURL(f.vista));
    dialogo.close();
    dialogo.remove();
  };
  dialogo.querySelector("[data-cerrar]").addEventListener("click", cerrar);
  dialogo.addEventListener("cancel", (e) => { e.preventDefault(); cerrar(); });

  // ---------- Guardar ----------
  function leerDatos() {
    const modelo = $("f-modelo").value === OTRO ? $("f-otro").value.trim() : $("f-modelo").value;
    const capacidad = $("f-cap").value.trim();
    const color = $("f-color").value.trim();
    const precio = Number($("f-precio").value);
    const prev = $("f-prev").value.trim();
    const stock = Number($("f-stock").value);
    const bateria = estado === "nuevo" ? null : Number($("f-bat").value);

    if (!modelo) return { error: "Escribe el nombre del modelo." };
    if (!capacidad) return { error: "Indica la capacidad (por ejemplo 128 GB)." };
    if (!($("f-precio").value.trim()) || !(precio > 0)) return { error: "Indica un precio mayor a 0." };
    if (!Number.isInteger(stock) || stock < 0) return { error: "El stock debe ser un número entero, 0 o más." };
    if (estado === "seminuevo" && !(bateria >= 1 && bateria <= 100)) return { error: "Indica la salud de batería (de 1 a 100)." };
    if (prev && !(Number(prev) > precio)) return { error: "El precio anterior debe ser mayor que el precio actual." };

    return {
      datos: {
        modelo, gen: generacionDe(modelo), capacidad, color, hex: colorHex(color), estado,
        bateria, stock, precio, precio_anterior: prev ? Number(prev) : null,
        visible: $("f-visible").checked, destacado: $("f-destacado").checked,
        incluye: [...dialogo.querySelectorAll("[data-acc]:checked")].map((c) => c.dataset.acc),
      },
    };
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("f-error");
    err.hidden = true;
    const { datos, error } = leerDatos();
    if (error) { err.textContent = error; err.hidden = false; return; }

    const boton = $("f-guardar");
    boton.disabled = true;
    boton.textContent = fotos.some((f) => f.blob) ? "Subiendo fotos…" : "Guardando…";
    try {
      const urls = [];
      for (const f of fotos) urls.push(f.blob ? await subirFoto(f.blob) : f.url);
      datos.fotos = urls;

      boton.textContent = "Guardando…";
      const guardado = editando ? await actualizarProducto(producto.id, datos) : await crearProducto(datos);
      if (datos.destacado) await quitarDestacadoAOtros(guardado.id);
      await borrarFotos(originales.filter((u) => !urls.includes(u)));

      toast(editando ? "Cambios guardados." : "Producto agregado.");
      cerrar();
      alCambiar();
    } catch (ex) {
      err.textContent = mensajeError(ex);
      err.hidden = false;
      boton.disabled = false;
      boton.textContent = "Guardar";
    }
  });

  // ---------- Eliminar ----------
  $("f-eliminar")?.addEventListener("click", async () => {
    if (!confirm(`¿Eliminar "${producto.modelo}" definitivamente? Esta acción no se puede deshacer.`)) return;
    try {
      await eliminarProducto(producto.id);
      await borrarFotos(originales);
      toast("Producto eliminado.");
      cerrar();
      alCambiar();
    } catch (ex) {
      toast(mensajeError(ex), "error");
    }
  });

  dialogo.showModal();
}
