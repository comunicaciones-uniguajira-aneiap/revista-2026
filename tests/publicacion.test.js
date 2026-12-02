// Comprobaciones sobre los archivos del sitio que solo fallan una vez
// publicado, cuando la revista vive en un subdirectorio como /revista-2026/.
// En localhost el sitio esta en la raiz y estos errores son invisibles.

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8");

const HTML_404 = leer("404.html");
const INDEX = leer("index.html");
const CSS = leer("assets/css/revista.css");

test("404.html no redirige a la raiz del dominio", () => {
  // En GitHub Pages el sitio cuelga de /revista-2026/, no de /. Redirigir a
  // "/" lleva al 404 del propio GitHub, justo lo contrario de lo que
  // pretende este archivo.
  assert.doesNotMatch(
    HTML_404,
    /location\.replace\(\s*["']\/["']\s*\+/,
    '404.html redirige a "/" + hash: en el subdirectorio publicado eso sale del sitio',
  );
  assert.doesNotMatch(
    HTML_404,
    /href="\/"/,
    '404.html enlaza a "/": en el subdirectorio publicado eso sale del sitio',
  );
});

test("404.html y las etiquetas og: coinciden en la base del sitio", () => {
  const og = INDEX.match(/property="og:url" content="([^"]+)"/)[1];
  const base = new URL(og).pathname; // p. ej. /revista-2026/
  assert.ok(
    HTML_404.includes(base),
    `404.html no menciona la base ${base} que declara og:url`,
  );
});

test("ninguna etiqueta og: apunta a localhost", () => {
  assert.doesNotMatch(
    INDEX,
    /property="og:[^"]*" content="https?:\/\/localhost/,
    "las etiquetas de vista previa siguen apuntando a localhost",
  );
});

// --- Contraste (MIC pag. 15) -------------------------------------------------

const luminancia = (hex) => {
  const [r, g, b] = hex.replace("#", "").match(/\w\w/g).map((h) => {
    const c = parseInt(h, 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a, b) => {
  const [hi, lo] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** El bloque de reglas de un selector, sin comentarios. */
function reglas(selector) {
  const limpio = CSS.replace(/\/\*[\s\S]*?\*\//g, "");
  const re = new RegExp(`(^|\\n)\\s*${selector.replace(/[.#]/g, "\\$&")}\\s*\\{([^}]*)\\}`);
  return limpio.match(re)?.[2] ?? "";
}

const valor = (bloque, propiedad) =>
  bloque.match(new RegExp(`${propiedad}:\\s*([^;]+);`))?.[1].trim() ?? null;

test("el texto blanco solo se usa donde cumple contraste", () => {
  // Blanco sobre rosado flamenco da 3,3:1: el MIC solo lo permite en rotulos
  // en negrilla de 24 px o mas. .boton es texto de 16 px.
  const boton = reglas(".boton");
  const color = valor(boton, "color");
  const fondo = valor(boton, "background");
  const tamano = valor(boton, "font-size");

  if (color === "var(--blanco)" && fondo === "var(--rosado-flamenco)") {
    const px = parseFloat(tamano) * (tamano.includes("rem") ? 16 : 1);
    assert.ok(
      px >= 24,
      `.boton usa blanco sobre rosado flamenco (${contraste("#FFFFFF", "#F15A4E").toFixed(1)}:1) ` +
        `a ${px} px; el MIC lo permite solo desde 24 px en negrilla`,
    );
  }
});

test("el texto de .boton cumple 4,5:1 sobre su fondo", () => {
  const boton = reglas(".boton");
  const color = valor(boton, "color") === "var(--blanco)" ? "#FFFFFF" : "#000000";
  const fondo = "#F15A4E"; // var(--rosado-flamenco)
  const r = contraste(color, fondo);
  assert.ok(r >= 4.5, `.boton: ${r.toFixed(1)}:1 sobre rosado flamenco, hace falta 4,5:1`);
});

// --- Peso de la primera pantalla ---------------------------------------------

test("las paginas 2 y 3 no se cargan de forma anticipada", () => {
  const app = leer("assets/js/app.js");
  // loading="eager" en las primeras paginas gasta ~140 KB en hojas que en
  // doble pagina no estan siquiera a la vista.
  assert.doesNotMatch(
    app,
    /img\.loading\s*=\s*pagina\s*<=\s*\d+\s*\?\s*["']eager["']/,
    "varias paginas se piden con loading=eager; la primera pantalla se pasa del presupuesto",
  );
});

test("las miniaturas se abren bajo demanda desde un control accesible", () => {
  const control = INDEX.match(/<button\b[^>]*aria-controls="miniaturas"[^>]*>/)?.[0];
  assert.ok(control, "falta el control para abrir las miniaturas");
  assert.match(control, /aria-expanded="false"/);
  assert.match(INDEX, /<nav\b[^>]*id="miniaturas"[^>]*\bhidden\b/);
});
