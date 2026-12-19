import { formatPrecio, esc } from "../utils/format.js";
import { agruparEgresos, claveMes, hoyISO, mesAnterior, nombreMes, num, r2, csvEgresos } from "./calculos.js";
import { toast, mensajeError, esTablaFaltante } from "./ui.js";

/** Valor listo para guardar en la base de datos. */
function aDb(campo, valor) {
  if (campo === "monto") return r2(num(valor));
  if (campo === "concepto") return String(valor ?? "").trim();
  return valor;
}

/** Módulo "Egresos": gastos extras del negocio (lo que compras o pagas aparte de los equipos), con el total por mes. */
export async function montarEgresos(raiz, api) {
  let filas = [];
  let guardadas = new Map(); // id → última copia guardada (para revertir si algo falla)
  let filtroMes = "todos";
  let pendientes = 0;
  let huboError = false;
  let cargado = false;

  raiz.innerHTML = `
    <div class="ad-cab">
      <div><h1>Egresos</h1><p class="ad-sub">Gastos extras del negocio: lo que compras o pagas aparte de los equipos.</p></div>
      <div class="ad-acciones"><button class="ad-btn" id="e-csv" type="button" disabled>Descargar Excel</button></div>
    </div>
    <div class="ad-cifras" id="e-cifras" hidden></div>
    <form class="ad-egreso-nuevo" id="e-form" novalidate>
      <label class="ad-campo e-concepto">¿Qué compraste o pagaste?
        <input id="e-concepto" type="text" maxlength="120" autocomplete="off" placeholder="Ej. Cargadores, publicidad, bolsas, flete…" />
      </label>
      <label class="ad-campo e-monto">Cuánto costó (S/)
        <input id="e-monto" type="number" inputmode="decimal" min="0.01" step="0.01" placeholder="0.00" />
      </label>
      <label class="ad-campo e-fecha">Fecha
        <input id="e-fecha" type="date" />
      </label>
      <button class="ad-btn ad-btn-pri" id="e-agregar" type="submit" disabled>+ Agregar</button>
    </form>
    <p class="ad-error" id="e-error" role="alert" hidden></p>
    <div class="ad-tools">
      <select id="e-mes" aria-label="Ver periodo"></select>
      <span class="ad-guardado" id="e-guardado" role="status" aria-live="polite"></span>
    </div>
    <div id="e-cuerpo"><p class="ad-vacio">Cargando…</p></div>
    <p class="ad-pie">Cada gasto se guarda al salir de la celda. El total de cada mes se suma solo. Para corregir un gasto, edítalo directamente en la tabla. Este módulo es independiente: no se suma ni se resta de la ganancia de Costos y ventas.</p>`;

  const $ = (id) => raiz.querySelector(`#${id}`);
  const porId = (id) => filas.find((f) => f.id === id);
  $("e-fecha").value = hoyISO();

  // ---------- Carga ----------
  async function cargar() {
    try {
      filas = await api.listarEgresos();
      guardadas = new Map(filas.map((f) => [f.id, { ...f }]));
      cargado = true;
      $("e-agregar").disabled = false;
      $("e-csv").disabled = false;
      pintar();
    } catch (error) {
      if (esTablaFaltante(error)) {
        $("e-cuerpo").innerHTML = `<div class="ad-aviso"><h2>Falta un paso en Supabase</h2>
          <p>Este módulo guarda sus datos en una tabla nueva. Abre <b>Supabase → SQL Editor</b>, pega el contenido del archivo <code>supabase/egresos.sql</code> y pulsa <b>Run</b>. Luego recarga esta página.</p></div>`;
      } else {
        $("e-cuerpo").innerHTML = `<p class="ad-vacio">No se pudo cargar. ${esc(mensajeError(error))}</p>`;
      }
    }
  }

  // ---------- Pintado ----------
  const cuenta = (n) => `${n} ${n === 1 ? "gasto" : "gastos"}`;

  function filaHtml(f) {
    return `<tr class="ad-fila-egreso" data-id="${esc(f.id)}">
      <td><input class="ad-celda ad-celda-txt" type="text" maxlength="120" data-campo="concepto" value="${esc(f.concepto)}" aria-label="Concepto" /></td>
      <td><label class="ad-num" data-pre="S/"><input class="ad-celda" type="number" inputmode="decimal" min="0.01" step="0.01" data-campo="monto" value="${esc(f.monto ?? "")}" aria-label="Monto en soles" /></label></td>
      <td><input class="ad-celda ad-celda-fecha" type="date" data-campo="fecha" value="${esc(f.fecha ?? "")}" aria-label="Fecha" /></td>
      <td><button type="button" class="ad-x" data-accion="eliminar" aria-label="Eliminar gasto" title="Eliminar">✕</button></td>
    </tr>`;
  }

  const textoBanda = (m) => `Egresos ${nombreMes(m.clave)} : <b>${formatPrecio(m.total)}</b><span> · ${cuenta(m.cantidad)}</span>`;
  const textoTotal = (g) => `Total de egresos : <b>${formatPrecio(g.total)}</b><span> · ${cuenta(filas.length)}</span>`;

  function opcionesMes(grupos) {
    $("e-mes").innerHTML = [`<option value="todos">Todos los meses</option>`]
      .concat(grupos.meses.map((m) => `<option value="${m.clave}">${nombreMes(m.clave)}</option>`)).join("");
    if (![...$("e-mes").options].some((o) => o.value === filtroMes)) filtroMes = "todos";
    $("e-mes").value = filtroMes;
  }

  function pintarCifras(grupos) {
    const hoy = claveMes(hoyISO());
    const previo = mesAnterior(hoy);
    const actual = grupos.meses.find((m) => m.clave === hoy) ?? { total: 0, cantidad: 0 };
    const anterior = grupos.meses.find((m) => m.clave === previo) ?? { total: 0, cantidad: 0 };
    $("e-cifras").hidden = false;
    $("e-cifras").innerHTML = `
      <div class="ad-cifra ad-cifra-gan"><span>Gastado en ${nombreMes(hoy)}</span><b>${formatPrecio(actual.total)}</b><small>${cuenta(actual.cantidad)}</small></div>
      <div class="ad-cifra"><span>Mes anterior · ${nombreMes(previo)}</span><b>${formatPrecio(anterior.total)}</b><small>${cuenta(anterior.cantidad)}</small></div>
      <div class="ad-cifra"><span>Total de egresos</span><b>${formatPrecio(grupos.total)}</b><small>${cuenta(filas.length)} registrados</small></div>`;
  }

  function pintar() {
    const grupos = agruparEgresos(filas);
    opcionesMes(grupos);
    pintarCifras(grupos);

    if (!filas.length) {
      $("e-cuerpo").innerHTML = `<p class="ad-vacio">Aún no hay gastos. Escribe arriba qué compraste, cuánto costó y pulsa “+ Agregar”.</p>`;
      return;
    }
    const visibles = grupos.meses.filter((m) => filtroMes === "todos" || filtroMes === m.clave);
    const cuerpo = [];
    for (const m of visibles) {
      cuerpo.push(`<tr class="ad-grupo"><td colspan="4" data-grupo="${m.clave}">${textoBanda(m)}</td></tr>`, ...m.filas.map(filaHtml));
    }
    if (filtroMes === "todos" && grupos.meses.length > 1) {
      cuerpo.push(`<tr class="ad-grupo ad-grupo-total"><td colspan="4" data-grupo="total">${textoTotal(grupos)}</td></tr>`);
    }
    $("e-cuerpo").innerHTML = `<div class="ad-tabla-caja"><table class="ad-tabla ad-tabla-egr">
      <thead><tr><th>Concepto</th><th>Monto</th><th>Fecha</th><th><span class="sr">Acciones</span></th></tr></thead>
      <tbody id="e-filas">${cuerpo.join("")}</tbody></table></div>`;
  }

  /** Actualiza solo los totales (sin repintar, para no perder el cursor mientras se escribe). */
  function refrescarTotales() {
    const grupos = agruparEgresos(filas);
    pintarCifras(grupos);
    for (const m of grupos.meses) {
      const celda = raiz.querySelector(`[data-grupo="${m.clave}"]`);
      if (celda) celda.innerHTML = textoBanda(m);
    }
    const total = raiz.querySelector('[data-grupo="total"]');
    if (total) total.innerHTML = textoTotal(grupos);
  }

  // ---------- Guardado ----------
  function marcarEstado() {
    const el = $("e-guardado");
    el.textContent = pendientes > 0 ? "Guardando…" : huboError ? "Hubo un error al guardar" : "Todo guardado";
    el.classList.toggle("ad-guardado-error", pendientes === 0 && huboError);
  }

  async function guardar(f, campo) {
    const input = raiz.querySelector(`tr[data-id="${f.id}"] [data-campo="${campo}"]`);
    const revertir = () => {
      f[campo] = guardadas.get(f.id)[campo];
      if (input) input.value = f[campo] ?? "";
      refrescarTotales();
    };
    const invalido =
      campo === "concepto" ? (String(f.concepto).trim() === "" ? "El gasto necesita un nombre." : "")
      : campo === "monto" ? (num(f.monto) <= 0 ? "El monto debe ser mayor a 0." : "")
      : campo === "fecha" ? (!f.fecha ? "Elige una fecha." : "")
      : "";
    if (invalido) { toast(invalido, "error"); revertir(); return; }

    pendientes += 1;
    marcarEstado();
    try {
      const nuevo = await api.actualizarEgreso(f.id, { [campo]: aDb(campo, f[campo]) });
      guardadas.set(f.id, { ...nuevo });
      huboError = false;
    } catch (error) {
      huboError = true;
      toast(mensajeError(error), "error");
      revertir();
    } finally {
      pendientes -= 1;
      marcarEstado();
    }
  }

  // ---------- Eventos ----------
  $("e-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!cargado) return;
    const concepto = $("e-concepto").value.trim();
    const monto = num($("e-monto").value);
    const fecha = $("e-fecha").value;
    const aviso = !concepto ? "Escribe qué compraste o pagaste." : monto <= 0 ? "Escribe cuánto costó (mayor a 0)." : !fecha ? "Elige la fecha." : "";
    $("e-error").hidden = !aviso;
    $("e-error").textContent = aviso;
    if (aviso) { $(!concepto ? "e-concepto" : monto <= 0 ? "e-monto" : "e-fecha").focus(); return; }

    $("e-agregar").disabled = true;
    try {
      const nuevo = await api.crearEgreso({ concepto, monto: r2(monto), fecha });
      filas.unshift(nuevo);
      guardadas.set(nuevo.id, { ...nuevo });
      if (filtroMes !== "todos" && filtroMes !== claveMes(nuevo.fecha)) filtroMes = "todos";
      $("e-concepto").value = "";
      $("e-monto").value = "";
      pintar();
      $("e-concepto").focus();
      toast("Gasto agregado.");
    } catch (error) {
      toast(mensajeError(error), "error");
    } finally {
      $("e-agregar").disabled = false;
    }
  });

  raiz.addEventListener("input", (e) => {
    const input = e.target.closest("#e-filas [data-campo]");
    if (!input || input.dataset.campo === "fecha") return;
    porId(input.closest("tr").dataset.id)[input.dataset.campo] = input.value;
    if (input.dataset.campo === "monto") refrescarTotales();
  });

  raiz.addEventListener("change", (e) => {
    const input = e.target.closest("#e-filas [data-campo]");
    if (!input) return;
    const f = porId(input.closest("tr").dataset.id);
    const campo = input.dataset.campo;
    if (campo === "fecha") f.fecha = input.value;
    guardar(f, campo).then(() => { if (campo === "fecha") pintar(); }); // al cambiar la fecha, el gasto pasa de mes
  });

  raiz.addEventListener("click", async (e) => {
    const boton = e.target.closest('[data-accion="eliminar"]');
    if (!boton) return;
    const f = porId(boton.closest("tr").dataset.id);
    if (!window.confirm(`¿Eliminar "${f.concepto || "este gasto"}"? No se puede deshacer.`)) return;
    try {
      await api.eliminarEgreso(f.id);
      filas = filas.filter((x) => x.id !== f.id);
      guardadas.delete(f.id);
      pintar();
      toast("Gasto eliminado.");
    } catch (error) {
      toast(mensajeError(error), "error");
    }
  });

  $("e-mes").addEventListener("change", (e) => { filtroMes = e.target.value; pintar(); });

  $("e-csv").addEventListener("click", () => {
    const blob = new Blob(["\ufeff" + csvEgresos(filas)], { type: "text/csv;charset=utf-8" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(blob);
    enlace.download = `egresos-${hoyISO()}.csv`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
  });

  await cargar();
}
