import { formatPrecio, esc } from "../utils/format.js";
import { agruparCostos, nombreMes } from "./calculos.js";
import { mensajeError, esTablaFaltante } from "./ui.js";

/** Módulo "Resumen": ganancia mes a mes, con los datos de Costos y ventas. */
export async function montarResumen(raiz, api) {
  raiz.innerHTML = `
    <div class="ad-cab"><div><h1>Resumen</h1><p class="ad-sub">Cómo va el negocio mes a mes.</p></div></div>
    <div id="r-cuerpo"><p class="ad-vacio">Cargando…</p></div>`;
  const cuerpo = raiz.querySelector("#r-cuerpo");

  let filas;
  try {
    filas = await api.listarCostos();
  } catch (error) {
    cuerpo.innerHTML = esTablaFaltante(error)
      ? `<div class="ad-aviso"><h2>Falta un paso en Supabase</h2><p>Ejecuta <code>supabase/costos.sql</code> en Supabase → SQL Editor y recarga esta página.</p></div>`
      : `<p class="ad-vacio">No se pudo cargar. ${esc(mensajeError(error))}</p>`;
    return;
  }

  const { stock, meses } = agruparCostos(filas);
  const totalGanancia = meses.reduce((s, m) => s + m.ganancia, 0);
  const totalVentas = meses.reduce((s, m) => s + m.ingresos, 0);
  const totalVendidos = meses.reduce((s, m) => s + m.vendidos, 0);
  const mayor = Math.max(1, ...meses.map((m) => Math.abs(m.ganancia)));

  if (!filas.length) {
    cuerpo.innerHTML = `<p class="ad-vacio">Aún no hay datos. Agrega equipos en <b>Costos y ventas</b> y aquí verás el resumen.</p>`;
    return;
  }

  cuerpo.innerHTML = `
    <div class="ad-cifras">
      <div class="ad-cifra ad-cifra-gan"><span>Ganancia total</span><b>${formatPrecio(totalGanancia)}</b><small>${totalVendidos} ${totalVendidos === 1 ? "equipo vendido" : "equipos vendidos"}</small></div>
      <div class="ad-cifra"><span>Ventas totales</span><b>${formatPrecio(totalVentas)}</b><small>suma de precios de venta</small></div>
      <div class="ad-cifra"><span>Invertido en stock</span><b>${formatPrecio(stock.inversion)}</b><small>${stock.filas.length} ${stock.filas.length === 1 ? "equipo" : "equipos"} sin vender</small></div>
    </div>
    <div class="ad-tabla-caja"><table class="ad-tabla ad-tabla-res">
      <thead><tr><th>Mes</th><th>Vendidos</th><th>Ventas</th><th>Costo</th><th>Ganancia</th><th><span class="sr">Gráfico</span></th></tr></thead>
      <tbody>${meses.length ? meses.map((m) => `
        <tr>
          <td class="ad-mes">${esc(nombreMes(m.clave))}</td>
          <td>${m.vendidos}${m.sinPrecio ? ` <em class="ad-tag">${m.sinPrecio} sin precio</em>` : ""}</td>
          <td>${formatPrecio(m.ingresos)}</td>
          <td>${formatPrecio(m.costo)}</td>
          <td class="ad-gan ${m.ganancia < 0 ? "ad-neg" : "ad-pos"}"><b>${formatPrecio(m.ganancia)}</b></td>
          <td class="ad-barra-celda"><i class="ad-barra${m.ganancia < 0 ? " ad-barra-neg" : ""}" style="width:${Math.round((Math.abs(m.ganancia) / mayor) * 100)}%"></i></td>
        </tr>`).join("") : `<tr><td colspan="6" class="ad-vacio">Todavía no hay ventas registradas.</td></tr>`}</tbody>
    </table></div>`;
}
