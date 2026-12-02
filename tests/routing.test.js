import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { parseHash, formatHash } from "../assets/js/routing.js";

const SECCIONES = JSON.parse(
  readFileSync(new URL("../data/secciones.json", import.meta.url), "utf8"),
);
const TOTAL = 73;

const abrir = (hash) => parseHash(hash, TOTAL, SECCIONES);

test("#p=12 abre la pagina 12 de la revista", () => {
  assert.deepEqual(abrir("#p=12"), { vista: "revista", pagina: 12 });
});

test("#s=actividades abre el inicio de la seccion", () => {
  assert.deepEqual(abrir("#s=actividades"), { vista: "revista", pagina: 55 });
});

test("#test abre la vista del test", () => {
  assert.deepEqual(abrir("#test"), { vista: "test", pagina: 68 });
});

test("hash vacio abre la portada", () => {
  assert.deepEqual(abrir(""), { vista: "revista", pagina: 1 });
});

test("#p=999 se recorta al total de paginas", () => {
  assert.equal(abrir("#p=999").pagina, TOTAL);
});

test("#p=0 y #p=-3 se recortan a la pagina 1", () => {
  assert.equal(abrir("#p=0").pagina, 1);
  assert.equal(abrir("#p=-3").pagina, 1);
});

test("#p=abc cae en la portada sin lanzar", () => {
  assert.deepEqual(abrir("#p=abc"), { vista: "revista", pagina: 1 });
});

test("#s=inexistente cae en la portada sin lanzar", () => {
  assert.deepEqual(abrir("#s=inexistente"), { vista: "revista", pagina: 1 });
});

test("formatHash es la inversa de parseHash", () => {
  for (const estado of [
    { vista: "revista", pagina: 12 },
    { vista: "test", pagina: 68 },
  ]) {
    assert.deepEqual(abrir(formatHash(estado)), estado);
  }
});
