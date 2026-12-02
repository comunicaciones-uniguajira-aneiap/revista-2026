import test from "node:test";
import assert from "node:assert/strict";

import {
  ENLACES_PAGINA,
  enlaceDePagina,
  enlacesVisibles,
} from "../assets/js/enlaces.js";

test("la pagina 71 apunta al tablero de Padlet Tu voz en tejidos", () => {
  const tablero = enlaceDePagina(71);
  assert.ok(tablero);
  assert.equal(tablero.id, "tablero");
  assert.equal(
    tablero.url,
    "https://padlet.com/comunicaciones_uniguajira/tu-voz-en-tejidos-s025is89ub1lnmxyws6h",
  );
});

test("la pagina 72 apunta al video de bloopers en Drive", () => {
  const bloopers = enlaceDePagina(72);
  assert.ok(bloopers);
  assert.equal(bloopers.id, "bloopers");
  assert.equal(
    bloopers.url,
    "https://drive.google.com/file/d/1GB91gHKQY-HAaSq3qF8J9eIQLMoEEUfV/view?usp=drivesdk",
  );
});

test("otras paginas devuelven null", () => {
  assert.equal(enlaceDePagina(1), null);
  assert.equal(enlaceDePagina(70), null);
  assert.equal(enlaceDePagina(73), null);
});

test("enlacesVisibles recoge enlaces de un pliego sin duplicados", () => {
  assert.deepEqual(enlacesVisibles([70, 71]).map((e) => e.id), ["tablero"]);
  assert.deepEqual(enlacesVisibles([72, 73]).map((e) => e.id), ["bloopers"]);
  assert.deepEqual(enlacesVisibles([71, 71]).map((e) => e.id), ["tablero"]);
  assert.deepEqual(enlacesVisibles([68, 69]), []);
});

test("cada zona queda dentro de la pagina", () => {
  for (const e of ENLACES_PAGINA) {
    assert.ok(e.zona.izquierda >= 0 && e.zona.arriba >= 0);
    assert.ok(e.zona.izquierda + e.zona.ancho <= 100);
    assert.ok(e.zona.arriba + e.zona.alto <= 100);
  }
});
