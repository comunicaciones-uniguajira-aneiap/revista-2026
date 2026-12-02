import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { puntuar, perfilesGanadores } from "../assets/js/quiz.js";

const DATOS = JSON.parse(
  readFileSync(new URL("../data/test.json", import.meta.url), "utf8"),
);

test("seis respuestas iguales dan ese perfil", () => {
  assert.deepEqual(perfilesGanadores(puntuar(["A", "A", "A", "A", "A", "A"])), [
    "A",
  ]);
});

test("cuenta cada letra elegida", () => {
  assert.deepEqual(puntuar(["A", "A", "B"]), { A: 2, B: 1 });
});

test("gana la letra mas repetida", () => {
  const conteo = puntuar(["C", "C", "C", "A", "A", "E"]);
  assert.deepEqual(perfilesGanadores(conteo), ["C"]);
});

test("un empate devuelve todos los empatados en orden A->E", () => {
  const conteo = puntuar(["D", "B", "D", "B", "D", "B"]);
  assert.deepEqual(perfilesGanadores(conteo), ["B", "D"]);
});

test("letras desconocidas se ignoran sin lanzar", () => {
  assert.deepEqual(puntuar(["Z", "A", null, undefined, "a"]), { A: 1 });
});

test("sin respuestas no hay ganador", () => {
  assert.deepEqual(perfilesGanadores({}), []);
  assert.deepEqual(perfilesGanadores(puntuar([])), []);
});

test("data/test.json tiene 6 preguntas de 5 opciones y 5 perfiles", () => {
  assert.equal(DATOS.preguntas.length, 6);
  for (const pregunta of DATOS.preguntas) {
    assert.deepEqual(
      pregunta.opciones.map((o) => o.letra),
      ["A", "B", "C", "D", "E"],
    );
    for (const opcion of pregunta.opciones) {
      assert.ok(opcion.texto.length > 0, `opción vacía en ${pregunta.numero}`);
    }
  }
  assert.equal(DATOS.perfiles.length, 5);
});

test("cada perfil tiene letra, titulo, frase y descripcion", () => {
  const letras = DATOS.perfiles.map((p) => p.letra);
  assert.deepEqual(letras, ["A", "B", "C", "D", "E"]);
  for (const perfil of DATOS.perfiles) {
    for (const campo of ["titulo", "frase", "descripcion"]) {
      assert.ok(perfil[campo]?.length > 0, `${perfil.letra} sin ${campo}`);
    }
  }
});

test("toda letra ganadora tiene un perfil que mostrar", () => {
  const conocidas = new Set(DATOS.perfiles.map((p) => p.letra));
  for (const pregunta of DATOS.preguntas) {
    for (const opcion of pregunta.opciones) {
      assert.ok(conocidas.has(opcion.letra));
    }
  }
});
