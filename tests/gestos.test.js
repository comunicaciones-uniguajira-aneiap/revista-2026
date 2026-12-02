import test from "node:test";
import assert from "node:assert/strict";

import {
  UMBRAL_DESLIZ_PX,
  clasificarGesto,
  esquinaDelGesto,
} from "../assets/js/gestos.js";

test("un clic quieto o con temblor leve se clasifica como toque", () => {
  assert.equal(clasificarGesto({ dx: 0, dy: 0, recorridoMax: 0 }), "toque");
  assert.equal(clasificarGesto({ dx: 8, dy: 10, recorridoMax: 13 }), "toque");
  assert.equal(
    clasificarGesto({ dx: UMBRAL_DESLIZ_PX, dy: 0, recorridoMax: UMBRAL_DESLIZ_PX }),
    "toque",
  );
});

test("deslizar a la izquierda pide la pagina siguiente", () => {
  assert.equal(
    clasificarGesto({ dx: -(UMBRAL_DESLIZ_PX + 1), dy: 0, recorridoMax: UMBRAL_DESLIZ_PX + 1 }),
    "siguiente",
  );
  assert.equal(clasificarGesto({ dx: -90, dy: 45, recorridoMax: 101 }), "siguiente");
});

test("deslizar a la derecha pide la pagina anterior", () => {
  assert.equal(
    clasificarGesto({ dx: UMBRAL_DESLIZ_PX + 1, dy: 0, recorridoMax: UMBRAL_DESLIZ_PX + 1 }),
    "anterior",
  );
  assert.equal(clasificarGesto({ dx: 80, dy: -30, recorridoMax: 85 }), "anterior");
});

test("un arrastre vertical o arrepentido no amplia ni voltea la pagina", () => {
  assert.equal(clasificarGesto({ dx: 10, dy: 60, recorridoMax: 61 }), "ninguno");
  assert.equal(clasificarGesto({ dx: -30, dy: 50, recorridoMax: 58 }), "ninguno");
  assert.equal(clasificarGesto({ dx: 25, dy: 25, recorridoMax: 36 }), "ninguno");
  assert.equal(clasificarGesto({ dx: 2, dy: 1, recorridoMax: 45 }), "ninguno");
});

test("esquinaDelGesto distingue mitad superior e inferior", () => {
  const rect = { top: 100, height: 400 };
  assert.equal(esquinaDelGesto(150, rect), "top");
  assert.equal(esquinaDelGesto(299, rect), "top");
  assert.equal(esquinaDelGesto(300, rect), "bottom");
  assert.equal(esquinaDelGesto(450, rect), "bottom");
});
