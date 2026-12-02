import test from "node:test";
import assert from "node:assert/strict";

import { planPrecarga } from "../assets/js/precarga.js";

test("precarga dos paginas a cada lado", () => {
  assert.deepEqual(planPrecarga(10, 73), [11, 9, 12, 8]);
});

test("no propone paginas por debajo de 1", () => {
  assert.deepEqual(planPrecarga(1, 73), [2, 3]);
});

test("no propone paginas por encima del total", () => {
  assert.deepEqual(planPrecarga(73, 73), [72, 71]);
});

test("no incluye la pagina actual", () => {
  assert.ok(!planPrecarga(10, 73).includes(10));
});

test("un total de 1 pagina no propone nada", () => {
  assert.deepEqual(planPrecarga(1, 1), []);
});

test("el radio es configurable", () => {
  assert.deepEqual(planPrecarga(10, 73, 1), [11, 9]);
});
