import { formatPrecio, esc } from "../utils/format.js";
import { calcularFila, agruparCostos, nombreMes, claveMes, hoyISO, num, csvCostos } from "./calculos.js";
import { toast, mensajeError, esTablaFaltante } from "./ui.js";

const CAMPOS_NUM = ["usd", "tipo_cambio", "impuestos", "modificacion", "precio_venta"];

/** Valor listo para guardar en la base de datos. */
function aDb(campo, valor) {
  if (campo === "precio_venta") return String(valor ?? "").trim() === "" ? null : num(valor);
  if (CAMPOS_NUM.includes(campo)) return num(valor);
  if (campo === "fecha_venta") return valor || null;
  return String(valor ?? "").trim();
}

/** Módulo "Costos y ventas": tu Excel de importación, con el cálculo automático. */
export async function montarCostos(raiz, api) {
  let filas = [];
  let guardadas = new Map(); // id → copia de lo último guardado (para revertir si falla)
  let tcDefecto = 3.5;
  let filtroMes = "todos";
  let pendientes = 0;
  let huboError = false;

  raiz.innerHTML = `
    <div class="ad-cab">
      <div><h1>Costos y ventas</h1><p class="ad-sub">Escribe el precio en dólares y lo demás se calcula solo. Las celdas grises son automáticas.</p></div>
      <div class="ad-acciones">
        <button class="ad-btn" id="c-csv" type="button" disabled>Descargar Excel</button>
        <button class="ad-btn ad-btn-pri" id="c-nuevo" type="button" disabled>+ Agregar equipo</button>
      </div>
    </div>
    <div class="ad-cifras" id="c-cifras" hidden></div>
    <div class="ad-tools">
      <select id="c-mes" aria-label="Ver periodo"></select>
      <span class="ad-guardado" id="c-guardado" role="status" aria-live="polite"></span>
    </div>
    <div id="c-cuerpo"><p class="ad-vacio">Cargando…</p></div>
    <p class="ad-pie"><b>Importación (S/)</b> = dólares × tipo de cambio. <b>Precio total</b> = importación + impuestos + modificación en Perú. <b>Ganancia</b> = precio de venta − precio total. Un equipo sin fecha de venta cuenta como <b>en stock</b>.</p>`;

  const $ = (id) => raiz.querySelector(`#${id}`);
  const porId = (id) => filas.find((f) => f.id === id);

  // ---------- Carga ----------
  async function cargar() {
    try {
      const [datos, ajustes] = await Promise.all([api.listarCostos(), api.obtenerAjustes()]);
      filas = datos;
      guardadas = new Map(datos.map((f) => [f.id, { ...f }]));
      if (num(ajustes.tipo_cambio) > 0) tcDefecto = num(ajustes.tipo_cambio);
      $("c-nuevo").disabled = false;
      $("c-csv").disabled = false;
      pintar();
    } catch (error) {
      if (esTablaFaltante(error)) {
        $("c-cuerpo").innerHTML = `<div class="ad-aviso"><h2>Falta un paso en Supabase</h2>
          <p>Este módulo guarda sus datos en dos tablas nuevas. Abre <b>Supabase → SQL Editor</b>, pega el contenido del archivo <code>supabase/costos.sql</code> y pulsa <b>Run</b>. Luego recarga esta página.</p></div>`;
      } else {
        $("c-cuerpo").innerHTML = `<p class="ad-vacio">No se pudo cargar. ${esc(mensajeError(error))}</p>`;
      }
    }
  }

  // ---------- Pintado ----------
  function celdaNum(f, campo, etiqueta, { paso = "0.01", min = "0", pre = "" } = {}) {
    return `<td><label class="ad-num"${pre ? ` data-pre="${pre}"` : ""}><input class="ad-celda" type="number" inputmode="decimal" min="${min}" step="${paso}" data-campo="${campo}" value="${esc(f[campo] ?? "")}" aria-label="${etiqueta}" /></label></td>`;
  }

  function filaHtml(f) {
    const c = calcularFila(f);
    return `<tr class="ad-fila-costo${c.vendido ? " ad-vendido" : ""}" data-id="${esc(f.id)}">
      <td><input class="ad-celda ad-celda-txt" type="text" data-campo="modelo" value="${esc(f.modelo)}" placeholder="Ej. iPhone 15 Pro Max 512 GB Black" aria-label="Modelo" /></td>
      ${celdaNum(f, "usd", "Importación en dólares", { pre: "$" })}
      ${celdaNum(f, "tipo_cambio", "Tipo de cambio", { paso: "0.0001", min: "0.0001" })}
      <td class="ad-auto" data-calc="importacion">${formatPrecio(c.importacion)}</td>
      ${celdaNum(f, "impuestos", "Impuestos en soles", { pre: "S/" })}
      ${celdaNum(f, "modificacion", "Modificación en Perú en soles", { pre: "S/" })}
      <td class="ad-auto ad-total" data-calc="total">${formatPrecio(c.total)}</td>
      ${celdaNum(f, "precio_venta", "Precio de venta en soles", { pre: "S/" })}
      <td class="ad-auto ad-gan" data-calc="ganancia">${textoGanancia(c)}</td>
      <td><input class="ad-celda ad-celda-fecha" type="date" data-campo="fecha_venta" value="${esc(f.fecha_venta ?? "")}" aria-label="Fecha de venta" /></td>
      <td><button type="button" class="ad-x" data-accion="eliminar" aria-label="Eliminar equipo" title="Eliminar">✕</button></td>
    </tr>`;
  }

  const textoGanancia = (c) => (c.ganancia === null ? "—" : formatPrecio(c.ganancia));

  function bandaStock(g) {
    return `<tr class="ad-grupo ad-grupo-stock"><td colspan="11" data-grupo="stock">${textoBandaStock(g)}</td></tr>`;
  }
  const textoBandaStock = (g) => `En stock (sin vender) · ${g.filas.length} ${g.filas.length === 1 ? "equipo" : "equipos"} · Invertido: <b>${formatPrecio(g.inversion)}</b>`;

  function bandaMes(m) {
    return `<tr class="ad-grupo"><td colspan="11" data-grupo="${m.clave}">${textoBandaMes(m)}</td></tr>`;
  }
  const textoBandaMes = (m) =>
    `Ganancia ${nombreMes(m.clave)} : <b>${formatPrecio(m.ganancia)}</b><span> · ${m.vendidos} ${m.vendidos === 1 ? "vendido" : "vendidos"} · Ventas ${formatPrecio(m.ingresos)}${m.sinPrecio ? ` · <em>falta precio en ${m.sinPrecio}</em>` : ""}</span>`;

  function opcionesMes(grupos) {
    const opciones = [`<option value="todos">Todo</option>`, `<option value="stock">Solo en stock</option>`]
      .concat(grupos.meses.map((m) => `<option value="${m.clave}">${nombreMes(m.clave)}</option>`));
    $("c-mes").innerHTML = opciones.join("");
    if (![...$("c-mes").options].some((o) => o.value === filtroMes)) filtroMes = "todos";
    $("c-mes").value = filtroMes;
  }

  function pintarCifras(grupos) {
    const hoy = claveMes(hoyISO());
    const mes = grupos.meses.find((m) => m.clave === hoy) ?? { ingresos: 0, ganancia: 0, vendidos: 0 };
    $("c-cifras").hidden = false;
    $("c-cifras").innerHTML = `
      <div class="ad-cifra"><span>Invertido en stock</span><b data-cifra="stock">${formatPrecio(grupos.stock.inversion)}</b><small>${grupos.stock.filas.length} ${grupos.stock.filas.length === 1 ? "equipo" : "equipos"} sin vender</small></div>
      <div class="ad-cifra"><span>Ventas de ${nombreMes(hoy)}</span><b data-cifra="ventas">${formatPrecio(mes.ingresos)}</b><small>${mes.vendidos} ${mes.vendidos === 1 ? "equipo vendido" : "equipos vendidos"}</small></div>
      <div class="ad-cifra ad-cifra-gan"><span>Ganancia de ${nombreMes(hoy)}</span><b data-cifra="ganancia">${formatPrecio(mes.ganancia)}</b><small>ventas − costo total</small></div>`;
  }

  function pintar() {
    const grupos = agruparCostos(filas);
    opcionesMes(grupos);
    pintarCifras(grupos);

    if (!filas.length) {
      $("c-cuerpo").innerHTML = `<p class="ad-vacio">Aún no hay equipos. Pulsa “+ Agregar equipo” y empieza por el modelo y el precio en dólares.</p>`;
      return;
    }

    const verStock = filtroMes === "todos" || filtroMes === "stock";
    const mesesVisibles = grupos.meses.filter((m) => filtroMes === "todos" || filtroMes === m.clave);
    const cuerpo = [];
    if (verStock && grupos.stock.filas.length) cuerpo.push(bandaStock(grupos.stock), ...grupos.stock.filas.map(filaHtml));
    for (const m of mesesVisibles) cuerpo.push(bandaMes(m), ...m.filas.map(filaHtml));

    $("c-cuerpo").innerHTML = `<div class="ad-tabla-caja"><table class="ad-tabla">
      <thead><tr>
        <th>Modelos</th><th>Importación (USD)</th><th>Tipo de cambio</th><th>Importación (S/)</th><th>Impuestos</th>
        <th class="ad-rojo">Modificación en Perú</th><th>Precio total</th><th>Precio de venta</th><th>Ganancia</th><th>Fecha de venta</th><th><span class="sr">Acciones</span></th>
      </tr></thead>
      <tbody id="c-filas">${cuerpo.join("") || `<tr><td colspan="11" class="ad-vacio">No hay equipos en este periodo.</td></tr>`}</tbody>
    </table></div>`;
  }

  /** Actualiza solo los números (sin repintar, para no perder el cursor mientras se escribe). */
  function refrescarCalculos(tr, f) {
    const c = calcularFila(f);
    tr.querySelector('[data-calc="importacion"]').textContent = formatPrecio(c.importacion);
    tr.querySelector('[data-calc="total"]').textContent = formatPrecio(c.total);
    const gan = tr.querySelector('[data-calc="ganancia"]');
    gan.textContent = textoGanancia(c);
    gan.classList.toggle("ad-pos", c.ganancia !== null && c.ganancia > 0);
    gan.classList.toggle("ad-neg", c.ganancia !== null && c.ganancia < 0);
    tr.classList.toggle("ad-vendido", c.vendido);
  }

  function refrescarTotales() {
    const grupos = agruparCostos(filas);
    pintarCifras(grupos);
    const stock = raiz.querySelector('[data-grupo="stock"]');
    if (stock) stock.innerHTML = textoBandaStock(grupos.stock);
    for (const m of grupos.meses) {
      const celda = raiz.querySelector(`[data-grupo="${m.clave}"]`);
      if (celda) celda.innerHTML = textoBandaMes(m);
    }
  }

  // ---------- Guardado ----------
  function marcarEstado() {
    const el = $("c-guardado");
    if (pendientes > 0) el.textContent = "Guardando…";
    else el.textContent = huboError ? "Hubo un error al guardar" : "Todo guardado";
    el.classList.toggle("ad-guardado-error", pendientes === 0 && huboError);
  }

  async function guardar(f, campo) {
    const input = raiz.querySelector(`tr[data-id="${f.id}"] [data-campo="${campo}"]`);
    if (campo === "tipo_cambio" && num(f.tipo_cambio) <= 0) {
      toast("El tipo de cambio debe ser mayor a 0.", "error");
      f.tipo_cambio = guardadas.get(f.id).tipo_cambio;
      if (input) input.value = f.tipo_cambio;
      refrescarCalculos(input.closest("tr"), f);
      refrescarTotales();
      return;
    }
    pendientes += 1;
    marcarEstado();
    try {
      const nuevo = await api.actualizarCosto(f.id, { [campo]: aDb(campo, f[campo]) });
      guardadas.set(f.id, { ...nuevo });
      huboError = false;
    } catch (error) {
      huboError = true;
      toast(mensajeError(error), "error");
      f[campo] = guardadas.get(f.id)[campo]; // vuelve a lo último guardado
      if (input) input.value = f[campo] ?? "";
      const tr = input?.closest("tr");
      if (tr) refrescarCalculos(tr, f);
      refrescarTotales();
    } finally {
      pendientes -= 1;
      marcarEstado();
    }
  }

  // ---------- Eventos ----------
  raiz.addEventListener("input", (e) => {
    const input = e.target.closest("#c-filas [data-campo]");
    if (!input) return;
    const tr = input.closest("tr");
    const f = porId(tr.dataset.id);
    f[input.dataset.campo] = input.value;
    refrescarCalculos(tr, f);
    refrescarTotales();
  });

  raiz.addEventListener("change", (e) => {
    const input = e.target.closest("#c-filas [data-campo]");
    if (!input) return;
    const f = porId(input.closest("tr").dataset.id);
    const campo = input.dataset.campo;
    guardar(f, campo).then(() => {
      if (campo === "fecha_venta") pintar(); // al cambiar la fecha, el equipo pasa de grupo
    });
  });

  raiz.addEventListener("click", async (e) => {
    const boton = e.target.closest('[data-accion="eliminar"]');
    if (!boton) return;
    const f = porId(boton.closest("tr").dataset.id);
    if (!window.confirm(`¿Eliminar "${f.modelo || "este equipo"}"? No se puede deshacer.`)) return;
    try {
      await api.eliminarCosto(f.id);
      filas = filas.filter((x) => x.id !== f.id);
      guardadas.delete(f.id);
      pintar();
      toast("Equipo eliminado.");
    } catch (error) {
      toast(mensajeError(error), "error");
    }
  });

  $("c-nuevo").addEventListener("click", async () => {
    $("c-nuevo").disabled = true;
    try {
      const nuevo = await api.crearCosto({ modelo: "", usd: 0, tipo_cambio: tcDefecto, impuestos: 0, modificacion: 0 });
      filas.unshift(nuevo);
      guardadas.set(nuevo.id, { ...nuevo });
      filtroMes = "todos";
      pintar();
      raiz.querySelector(`tr[data-id="${nuevo.id}"] [data-campo="modelo"]`)?.focus();
    } catch (error) {
      toast(mensajeError(error), "error");
    } finally {
      $("c-nuevo").disabled = false;
    }
  });

  $("c-mes").addEventListener("change", (e) => { filtroMes = e.target.value; pintar(); });

  $("c-csv").addEventListener("click", () => {
    const blob = new Blob(["\ufeff" + csvCostos(filas)], { type: "text/csv;charset=utf-8" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = `costos-y-ventas-${hoyISO()}.csv`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
  });

  await cargar();
}
