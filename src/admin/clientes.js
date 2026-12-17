import { esc } from "../utils/format.js";
import { prepararImagen } from "./imagenes.js";
import { toast, mensajeError, esTablaFaltante } from "./ui.js";

const MAX_POR_VEZ = 20;
const AVISO_SQL = "Falta un paso en Supabase: ejecuta supabase/clientes.sql en el SQL Editor y recarga esta página.";
const textoError = (error) => (esTablaFaltante(error) ? AVISO_SQL : mensajeError(error));

/** Módulo "Clientes": fotos de referencia que se muestran en la sección Clientes de la tienda. */
export async function montarClientes(raiz, api) {
  let fotos = [];

  raiz.innerHTML = `
    <div class="ad-cab">
      <div><h1>Clientes</h1><p id="c-stats" class="ad-sub">Cargando…</p></div>
      <div class="ad-acciones">
        <button class="ad-btn ad-btn-pri" id="c-agregar" type="button">+ Agregar fotos</button>
        <input id="c-archivos" type="file" accept="image/*" multiple hidden />
      </div>
    </div>
    <div class="ad-aviso" id="c-aviso" hidden><h2>Falta un paso en Supabase</h2><p>Ejecuta el archivo <code>supabase/clientes.sql</code> en el <b>SQL Editor</b> de Supabase y recarga esta página.</p></div>
    <div class="ad-zona" id="c-zona"><ul class="ad-clientes" id="c-lista" aria-live="polite"></ul></div>
    <p class="ad-pie">Estas fotos aparecen en la sección <b>Clientes</b> de la tienda (las más recientes primero). Puedes arrastrar varias fotos aquí. Solo se muestran las que están <b>visibles</b>.</p>`;
  const $ = (id) => raiz.querySelector(`#${id}`);

  function pintar() {
    const visibles = fotos.filter((f) => f.visible).length;
    $("c-stats").textContent = `${fotos.length} ${fotos.length === 1 ? "foto" : "fotos"} · ${visibles} ${visibles === 1 ? "visible" : "visibles"}`;
    $("c-lista").innerHTML = fotos.length
      ? fotos.map((f) => `
        <li class="ad-cl${f.visible ? "" : " ad-oculto"}" data-id="${esc(f.id)}">
          <div class="ad-cl-foto"><img src="${esc(f.foto)}" alt="${esc(f.titulo || "Foto de cliente")}" loading="lazy" />${f.visible ? "" : '<em class="ad-tag">Oculta</em>'}</div>
          <p class="ad-cl-titulo">${f.titulo ? esc(f.titulo) : "<span>Sin descripción</span>"}</p>
          <div class="ad-cl-pie">
            <label class="ad-switch"><input type="checkbox" data-accion="visible" ${f.visible ? "checked" : ""} /><i></i><span>Visible</span></label>
            <button type="button" class="ad-btn" data-accion="editar">Editar</button>
          </div>
        </li>`).join("")
      : '<li class="ad-vacio ad-cl-vacio">Aún no hay fotos de clientes. Pulsa “+ Agregar fotos” o arrástralas aquí.</li>';
  }

  async function cargar() {
    try {
      fotos = await api.listarClientes();
      $("c-aviso").hidden = true;
      pintar();
    } catch (error) {
      $("c-stats").textContent = "No se pudo cargar.";
      if (esTablaFaltante(error)) $("c-aviso").hidden = false;
      else toast(textoError(error), "error");
    }
  }

  // ---------- Subir varias fotos ----------
  async function subir(archivos) {
    const lista = [...archivos].filter((a) => a.type.startsWith("image/")).slice(0, MAX_POR_VEZ);
    if (!lista.length) {
      toast("Elige fotos en formato JPG, PNG o WebP.", "error");
      return;
    }
    const boton = $("c-agregar");
    boton.disabled = true;
    let subidas = 0;
    for (const [i, archivo] of lista.entries()) {
      boton.textContent = `Subiendo ${i + 1} de ${lista.length}…`;
      let url = null;
      let creada = false;
      try {
        url = await api.subirFoto(await prepararImagen(archivo, 1200), "clientes");
        await api.crearCliente({ foto: url, titulo: "", visible: true });
        creada = true;
        subidas++;
      } catch (error) {
        if (url && !creada) await api.borrarFotos([url]).catch(() => {});
        toast(`No se pudo subir "${archivo.name}": ${textoError(error)}`, "error");
      }
    }
    boton.disabled = false;
    boton.textContent = "+ Agregar fotos";
    if (subidas) toast(subidas === 1 ? "Foto agregada." : `${subidas} fotos agregadas.`);
    await cargar();
  }

  $("c-agregar").addEventListener("click", () => $("c-archivos").click());
  $("c-archivos").addEventListener("change", (e) => {
    const archivos = [...e.target.files];
    e.target.value = "";
    subir(archivos);
  });

  const zona = $("c-zona");
  zona.addEventListener("dragover", (e) => { e.preventDefault(); zona.classList.add("ad-zona-sobre"); });
  zona.addEventListener("dragleave", (e) => { if (!zona.contains(e.relatedTarget)) zona.classList.remove("ad-zona-sobre"); });
  zona.addEventListener("drop", (e) => {
    e.preventDefault();
    zona.classList.remove("ad-zona-sobre");
    subir(e.dataTransfer.files);
  });

  // ---------- Visible y editar ----------
  async function cambiarVisible(id, visible) {
    const f = fotos.find((x) => x.id === id);
    const antes = f.visible;
    f.visible = visible;
    pintar();
    try {
      Object.assign(f, await api.actualizarCliente(id, { visible }));
    } catch (error) {
      f.visible = antes;
      toast(textoError(error), "error");
    }
    pintar();
  }

  $("c-lista").addEventListener("change", (e) => {
    if (e.target.dataset.accion === "visible") cambiarVisible(e.target.closest("li").dataset.id, e.target.checked);
  });
  $("c-lista").addEventListener("click", (e) => {
    const boton = e.target.closest("[data-accion=editar]");
    if (boton) abrirEdicion(fotos.find((x) => x.id === boton.closest("li").dataset.id));
  });

  function abrirEdicion(item) {
    let nueva = null; // { blob, vista }
    const dialogo = document.createElement("dialog");
    dialogo.className = "ad-dlg ad-dlg-chico";
    document.body.appendChild(dialogo);
    dialogo.innerHTML = `
      <form class="ad-form" novalidate>
        <div class="ad-form-cab"><h2>Editar foto</h2><button type="button" class="ad-btn" data-cerrar>Cancelar</button></div>
        <div class="ad-cl-edit">
          <img id="e-img" src="${esc(item.foto)}" alt="Vista previa de la foto" />
          <button type="button" class="ad-btn" id="e-cambiar">Cambiar foto</button>
          <input id="e-archivo" type="file" accept="image/*" hidden />
        </div>
        <label class="ad-campo">Descripción (opcional)
          <input id="e-titulo" type="text" maxlength="80" value="${esc(item.titulo ?? "")}" placeholder="Ej. Carlos · iPhone 15 Pro · Lima" />
          <small>Se muestra al abrir la foto en la tienda.</small>
        </label>
        <label class="ad-check"><input id="e-visible" type="checkbox" ${item.visible ? "checked" : ""} /> Visible en la tienda</label>
        <p class="ad-error" id="e-error" role="alert" hidden></p>
        <div class="ad-form-pie">
          <button type="button" class="ad-btn ad-btn-peligro" id="e-eliminar">Eliminar</button>
          <button type="submit" class="ad-btn ad-btn-pri" id="e-guardar">Guardar</button>
        </div>
      </form>`;
    const $e = (id) => dialogo.querySelector(`#${id}`);

    const cerrar = () => {
      if (nueva) URL.revokeObjectURL(nueva.vista);
      dialogo.close();
      dialogo.remove();
    };
    dialogo.querySelector("[data-cerrar]").addEventListener("click", cerrar);
    dialogo.addEventListener("cancel", (e) => { e.preventDefault(); cerrar(); });

    $e("e-cambiar").addEventListener("click", () => $e("e-archivo").click());
    $e("e-archivo").addEventListener("change", async (e) => {
      const archivo = e.target.files[0];
      e.target.value = "";
      if (!archivo) return;
      try {
        const blob = await prepararImagen(archivo, 1200);
        if (nueva) URL.revokeObjectURL(nueva.vista);
        nueva = { blob, vista: URL.createObjectURL(blob) };
        $e("e-img").src = nueva.vista;
      } catch {
        toast(`No se pudo leer "${archivo.name}". Prueba con una foto JPG o PNG.`, "error");
      }
    });

    dialogo.querySelector("form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const boton = $e("e-guardar");
      $e("e-error").hidden = true;
      boton.disabled = true;
      boton.textContent = "Guardando…";
      try {
        const foto = nueva ? await api.subirFoto(nueva.blob, "clientes") : item.foto;
        await api.actualizarCliente(item.id, { foto, titulo: $e("e-titulo").value.trim(), visible: $e("e-visible").checked });
        if (nueva) await api.borrarFotos([item.foto]);
        toast("Cambios guardados.");
        cerrar();
        cargar();
      } catch (error) {
        $e("e-error").textContent = textoError(error);
        $e("e-error").hidden = false;
        boton.disabled = false;
        boton.textContent = "Guardar";
      }
    });

    $e("e-eliminar").addEventListener("click", async () => {
      if (!confirm("¿Eliminar esta foto definitivamente? Esta acción no se puede deshacer.")) return;
      try {
        await api.eliminarCliente(item.id);
        await api.borrarFotos([item.foto]);
        toast("Foto eliminada.");
        cerrar();
        cargar();
      } catch (error) {
        toast(textoError(error), "error");
      }
    });

    dialogo.showModal();
  }

  cargar();
}
