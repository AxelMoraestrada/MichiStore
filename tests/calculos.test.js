// Pruebas del cálculo de costos y ventas. Ejecutar con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { calcularFila, agruparCostos, num } from "../src/admin/calculos.js";

test("replica la fila del Excel: $605 → S/ 2,120 → total S/ 2,396 → ganancia S/ 404", () => {
  const c = calcularFila({ usd: 605, tipo_cambio: 3.5041322, impuestos: 256, modificacion: 20, precio_venta: 2800 });
  assert.equal(c.importacion, 2120);
  assert.equal(c.total, 2396);
  assert.equal(c.ganancia, 404);
});

test("sin precio de venta no hay ganancia; con pérdida sale negativa", () => {
  assert.equal(calcularFila({ usd: 100, tipo_cambio: 3.5, impuestos: 0, modificacion: 0, precio_venta: "" }).ganancia, null);
  assert.equal(calcularFila({ usd: 100, tipo_cambio: 3.5, impuestos: 10, modificacion: 0, precio_venta: 300 }).ganancia, -60);
});

test("acepta coma decimal y trata vacíos como 0", () => {
  assert.equal(num("3,5"), 3.5);
  assert.equal(num(""), 0);
  assert.equal(num(null), 0);
});

test("agrupa por mes y deja en stock lo que no tiene fecha de venta", () => {
  const base = { tipo_cambio: 3.5, modificacion: 0 };
  const g = agruparCostos([
    { ...base, usd: 500, impuestos: 200, precio_venta: 2500, fecha_venta: "2026-12-20" },
    { ...base, usd: 400, impuestos: 150, precio_venta: 2000, fecha_venta: "2026-11-05" },
    { ...base, usd: 300, impuestos: 100, precio_venta: "", fecha_venta: null },
  ]);
  assert.deepEqual(g.meses.map((m) => m.clave), ["2026-12", "2026-11"]);
  assert.equal(g.meses[0].ganancia, 550);
  assert.equal(g.stock.inversion, 1150);
});
