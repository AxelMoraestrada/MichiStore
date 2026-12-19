// Pruebas de los totales de Egresos. Ejecutar con: node --test
import { test } from "node:test";
import assert from "node:assert/strict";
import { agruparEgresos, mesAnterior, csvEgresos } from "../src/admin/calculos.js";

const gastos = [
  { concepto: "Cargadores", monto: 120.5, fecha: "2026-12-03" },
  { concepto: "Publicidad", monto: 80, fecha: "2026-12-15" },
  { concepto: "Bolsas", monto: "35,25", fecha: "2026-11-28" },
];

test("suma el total de cada mes y el general", () => {
  const g = agruparEgresos(gastos);
  assert.deepEqual(g.meses.map((m) => [m.clave, m.total, m.cantidad]), [["2026-12", 200.5, 2], ["2026-11", 35.25, 1]]);
  assert.equal(g.total, 235.75);
});

test("dentro del mes, el gasto más reciente va primero", () => {
  assert.equal(agruparEgresos(gastos).meses[0].filas[0].concepto, "Publicidad");
});

test("sin gastos, todo es cero", () => {
  assert.deepEqual(agruparEgresos([]), { meses: [], total: 0 });
});

test("mes anterior cruza el cambio de año", () => {
  assert.equal(mesAnterior("2026-12"), "2026-11");
  assert.equal(mesAnterior("2027-01"), "2026-12");
});

test("el CSV trae fecha, concepto y monto", () => {
  const csv = csvEgresos(gastos);
  assert.ok(csv.startsWith('"Fecha","Concepto","Monto (S/)"'));
  assert.ok(csv.includes('"15/12/2026","Publicidad","80"'));
});
