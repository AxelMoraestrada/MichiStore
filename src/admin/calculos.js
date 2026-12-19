// Cálculos del módulo "Costos y ventas". Funciones puras, sin DOM ni Supabase.

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** Redondea a 2 decimales (soles/dólares). */
export const r2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

/** Convierte lo que escribe el usuario en número ("3,5" y "3.5" valen igual). Vacío o inválido = 0. */
export function num(valor) {
  const n = typeof valor === "number" ? valor : parseFloat(String(valor ?? "").trim().replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

const sinPrecio = (v) => v === null || v === undefined || String(v).trim() === "";

/**
 * Calcula lo que sale solo en cada fila:
 *   importación (S/) = dólares × tipo de cambio
 *   precio total     = importación + impuestos + modificación en Perú
 *   ganancia         = precio de venta − precio total (solo si ya hay precio de venta)
 */
export function calcularFila(fila) {
  const importacion = r2(num(fila.usd) * num(fila.tipo_cambio));
  const total = r2(importacion + num(fila.impuestos) + num(fila.modificacion));
  const venta = sinPrecio(fila.precio_venta) ? null : r2(num(fila.precio_venta));
  const ganancia = venta === null ? null : r2(venta - total);
  return { importacion, total, venta, ganancia, vendido: Boolean(fila.fecha_venta) };
}

/** "2026-12-12" → "2026-12" */
export const claveMes = (fechaIso) => String(fechaIso).slice(0, 7);

/** "2026-12" → "diciembre 2026" */
export function nombreMes(clave) {
  const [anio, mes] = clave.split("-");
  return `${MESES[Number(mes) - 1] ?? clave} ${anio}`;
}

/** "2026-12-12" → "12/12/2026" */
export function fechaCorta(fechaIso) {
  if (!fechaIso) return "";
  const [a, m, d] = String(fechaIso).slice(0, 10).split("-");
  return `${d}/${m}/${a}`;
}

/** Fecha de hoy (hora local) como "AAAA-MM-DD". */
export function hoyISO(fecha = new Date()) {
  const dos = (n) => String(n).padStart(2, "0");
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}

/** $605.00 */
export const formatUsd = (n) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Separa los equipos en "en stock" (sin fecha de venta) y ventas por mes.
 * Los totales del mes solo cuentan filas con precio de venta; las demás se avisan en `sinPrecio`.
 */
export function agruparCostos(filas) {
  const stock = { filas: [], inversion: 0 };
  const meses = new Map();

  for (const fila of filas) {
    const c = calcularFila(fila);
    if (!fila.fecha_venta) {
      stock.filas.push(fila);
      stock.inversion = r2(stock.inversion + c.total);
      continue;
    }
    const clave = claveMes(fila.fecha_venta);
    if (!meses.has(clave)) {
      meses.set(clave, { clave, nombre: nombreMes(clave), filas: [], vendidos: 0, sinPrecio: 0, ingresos: 0, costo: 0, ganancia: 0 });
    }
    const mes = meses.get(clave);
    mes.filas.push(fila);
    mes.vendidos += 1;
    if (c.venta === null) {
      mes.sinPrecio += 1;
    } else {
      mes.ingresos = r2(mes.ingresos + c.venta);
      mes.costo = r2(mes.costo + c.total);
      mes.ganancia = r2(mes.ganancia + c.ganancia);
    }
  }

  const porFechaDesc = (a, b) => String(b.fecha_venta).localeCompare(String(a.fecha_venta));
  const lista = [...meses.values()].sort((a, b) => b.clave.localeCompare(a.clave));
  lista.forEach((m) => m.filas.sort(porFechaDesc));
  return { stock, meses: lista };
}

/** Texto para una celda CSV (comillas dobles escapadas). */
const csv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

/** Tabla completa como CSV (se abre en Excel). */
export function csvCostos(filas) {
  const cab = ["Modelo", "Importación (USD)", "Tipo de cambio", "Importación (S/)", "Impuestos (S/)", "Modificación en Perú (S/)", "Precio total (S/)", "Precio de venta (S/)", "Ganancia (S/)", "Fecha de venta"];
  const lineas = filas.map((f) => {
    const c = calcularFila(f);
    return [
      f.modelo, r2(num(f.usd)), num(f.tipo_cambio), c.importacion, r2(num(f.impuestos)), r2(num(f.modificacion)),
      c.total, c.venta ?? "", c.ganancia ?? "", fechaCorta(f.fecha_venta),
    ];
  });
  return [cab, ...lineas].map((l) => l.map(csv).join(",")).join("\r\n");
}

// ---------- Egresos (gastos extras) ----------

/** "2026-12" → "2026-11" */
export function mesAnterior(clave) {
  const [anio, mes] = clave.split("-").map(Number);
  const d = new Date(anio, mes - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Agrupa los gastos por mes (el más reciente primero) y suma el total de cada mes y el general. */
export function agruparEgresos(filas) {
  const mapa = new Map();
  for (const f of filas) {
    const clave = claveMes(f.fecha);
    if (!mapa.has(clave)) mapa.set(clave, { clave, nombre: nombreMes(clave), filas: [], cantidad: 0, total: 0 });
    const mes = mapa.get(clave);
    mes.filas.push(f);
    mes.cantidad += 1;
    mes.total = r2(mes.total + num(f.monto));
  }
  const meses = [...mapa.values()].sort((a, b) => b.clave.localeCompare(a.clave));
  meses.forEach((m) => m.filas.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))));
  return { meses, total: r2(meses.reduce((suma, m) => suma + m.total, 0)) };
}

/** Egresos como CSV (se abre en Excel). */
export function csvEgresos(filas) {
  const lineas = [...filas]
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
    .map((f) => [fechaCorta(f.fecha), f.concepto, r2(num(f.monto))]);
  return [["Fecha", "Concepto", "Monto (S/)"], ...lineas].map((l) => l.map(csv).join(",")).join("\r\n");
}
