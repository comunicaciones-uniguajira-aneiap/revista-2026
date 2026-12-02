import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  validarSecciones,
  seccionDePagina,
  paginaDeSeccion,
} from "../assets/js/secciones.js";

const REALES = JSON.parse(
  readFileSync(new URL("../data/secciones.json", import.meta.url), "utf8"),
);
const TOTAL = 73;

test("las once secciones del proyecto son validas", () => {
  assert.deepEqual(validarSecciones(REALES, TOTAL), []);
});

test("detecta rangos solapados", () => {
  const errores = validarSecciones(
    [
      { id: "a", titulo: "A", desde: 1, hasta: 5 },
      { id: "b", titulo: "B", desde: 4, hasta: 9 },
    ],
    9,
  );
  assert.equal(errores.length, 1);
  assert.match(errores[0], /a/);
  assert.match(errores[0], /b/);
});

test("detecta un rango invertido (desde > hasta)", () => {
  const errores = validarSecciones(
    [{ id: "a", titulo: "A", desde: 5, hasta: 2 }],
    9,
  );
  assert.ok(errores.some((e) => /a/.test(e)));
});

test("detecta huecos: la union no cubre 1..total", () => {
  const errores = validarSecciones(
    [
      { id: "a", titulo: "A", desde: 1, hasta: 3 },
      { id: "b", titulo: "B", desde: 6, hasta: 9 },
    ],
    9,
  );
  assert.ok(errores.some((e) => /4/.test(e) && /5/.test(e)));
});

test("detecta una pagina fuera del total", () => {
  const errores = validarSecciones(
    [{ id: "a", titulo: "A", desde: 1, hasta: 80 }],
    TOTAL,
  );
  assert.ok(errores.some((e) => /80/.test(e)));
});

test("detecta ids repetidos", () => {
  const errores = validarSecciones(
    [
      { id: "a", titulo: "A", desde: 1, hasta: 2 },
      { id: "a", titulo: "A otra", desde: 3, hasta: 4 },
    ],
    4,
  );
  assert.ok(errores.some((e) => /repetid/i.test(e)));
});

test("seccionDePagina encuentra la seccion de la pagina 40", () => {
  assert.equal(seccionDePagina(REALES, 40).id, "reconocimientos");
});

test("seccionDePagina devuelve null fuera de rango", () => {
  assert.equal(seccionDePagina(REALES, 99), null);
});

test("paginaDeSeccion devuelve el inicio", () => {
  assert.equal(paginaDeSeccion(REALES, "junta"), 4);
});

test("paginaDeSeccion devuelve null para un id que no existe", () => {
  assert.equal(paginaDeSeccion(REALES, "inexistente"), null);
});
