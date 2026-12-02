import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  layoutTarjeta,
  TARJETA_ANCHO,
  TARJETA_ALTO,
  MARGEN_SUPERIOR,
  MARGEN_INFERIOR,
  TEXTO_MINIMO,
  LOGO_ALTO,
  LOGO_ANEIAP,
} from "../assets/js/tarjeta.js";
import { COLORES, NEGRO } from "../assets/js/config.js";

const DATOS = JSON.parse(
  readFileSync(new URL("../data/test.json", import.meta.url), "utf8"),
);

const URL_SITIO = "https://ejemplo.github.io/revista-2026/";
const dibujar = (perfil) => layoutTarjeta(perfil, { url: URL_SITIO });

// Sobre estos tres fondos el blanco no cumple contraste (MIC pag. 15).
const SIN_TEXTO_BLANCO = [
  COLORES.amarillo.toLowerCase(),
  COLORES.azulMar.toLowerCase(),
  COLORES.verdeEsperanza.toLowerCase(),
];

const PALETA = Object.values(COLORES).map((c) => c.toLowerCase());

test("la tarjeta mide 1080 x 1920", () => {
  assert.equal(TARJETA_ANCHO, 1080);
  assert.equal(TARJETA_ALTO, 1920);
  const fondo = dibujar(DATOS.perfiles[0])[0];
  assert.deepEqual(
    { x: fondo.x, y: fondo.y, w: fondo.w, h: fondo.h },
    { x: 0, y: 0, w: 1080, h: 1920 },
  );
});

test("respeta 250 px libres arriba y 340 px abajo", () => {
  for (const perfil of DATOS.perfiles) {
    for (const el of dibujar(perfil).slice(1)) {
      assert.ok(
        el.y >= MARGEN_SUPERIOR,
        `${perfil.letra}: ${el.tipo} invade la franja superior (y=${el.y})`,
      );
      assert.ok(
        el.y + el.h <= TARJETA_ALTO - MARGEN_INFERIOR,
        `${perfil.letra}: ${el.tipo} invade la franja inferior`,
      );
    }
  }
});

test("ningun elemento se sale del lienzo", () => {
  for (const perfil of DATOS.perfiles) {
    for (const el of dibujar(perfil)) {
      assert.ok(el.x >= 0 && el.y >= 0, `${perfil.letra}: ${el.tipo} negativo`);
      assert.ok(el.x + el.w <= TARJETA_ANCHO, `${perfil.letra}: se sale a lo ancho`);
      assert.ok(el.y + el.h <= TARJETA_ALTO, `${perfil.letra}: se sale a lo alto`);
    }
  }
});

test("el fondo usa un color de la paleta", () => {
  for (const perfil of DATOS.perfiles) {
    const fondo = dibujar(perfil)[0];
    assert.ok(
      PALETA.includes(fondo.color.toLowerCase()),
      `${perfil.letra}: fondo ${fondo.color} fuera de la paleta`,
    );
  }
});

test("nunca hay texto blanco sobre amarillo, azul mar ni verde esperanza", () => {
  for (const perfil of DATOS.perfiles) {
    const elementos = dibujar(perfil);
    const fondo = elementos[0].color.toLowerCase();
    if (!SIN_TEXTO_BLANCO.includes(fondo)) continue;
    for (const el of elementos.filter((e) => e.tipo === "texto")) {
      assert.notEqual(
        el.color.toLowerCase(),
        "#ffffff",
        `${perfil.letra}: texto blanco sobre ${fondo}`,
      );
    }
  }
});

test("el titulo del perfil aparece en la tarjeta", () => {
  for (const perfil of DATOS.perfiles) {
    const textos = dibujar(perfil)
      .filter((e) => e.tipo === "texto")
      .map((e) => e.texto.toLowerCase());
    assert.ok(
      textos.some((t) => t.includes(perfil.titulo.toLowerCase())),
      `falta el titulo de ${perfil.letra}`,
    );
  }
});

test("la URL del sitio aparece al pie", () => {
  const textos = dibujar(DATOS.perfiles[0]).filter((e) => e.tipo === "texto");
  const pie = textos[textos.length - 1];
  assert.ok(pie.texto.includes("ejemplo.github.io"));
});

test("ningun texto baja de 26 px", () => {
  assert.equal(TEXTO_MINIMO, 26);
  for (const perfil of DATOS.perfiles) {
    for (const el of dibujar(perfil).filter((e) => e.tipo === "texto")) {
      assert.ok(
        el.tamano >= TEXTO_MINIMO,
        `${perfil.letra}: "${el.texto.slice(0, 20)}…" a ${el.tamano} px`,
      );
    }
  }
});

test("todo texto lleva un color explicito de la paleta o la tinta", () => {
  const permitidos = new Set([...PALETA, NEGRO.toLowerCase(), "#ffffff"]);
  for (const perfil of DATOS.perfiles) {
    for (const el of dibujar(perfil).filter((e) => e.tipo === "texto")) {
      assert.ok(permitidos.has(el.color.toLowerCase()), `color ${el.color}`);
    }
  }
});

test("el texto no se monta sobre la cenefa ni sobre el pie", () => {
  for (const perfil of DATOS.perfiles) {
    const elementos = dibujar(perfil);
    const cenefa = elementos.find((e) => e.nombre === "cenefa");
    const cuerpo = elementos.filter((e) => e.tipo === "texto" && e.nombre !== "pie");
    for (const el of cuerpo) {
      assert.ok(
        el.y + el.h <= cenefa.y,
        `${perfil.letra}: "${el.texto.slice(0, 24)}…" llega a ${el.y + el.h} y la cenefa empieza en ${cenefa.y}`,
      );
    }
  }
});

test("los logos cumplen orden, misma altura y espacio de seguridad A sobre fondo blanco", () => {
  const elementos = dibujar(DATOS.perfiles[0]);
  const fondoLogos = elementos.find((e) => e.nombre === "logos");
  const aneiap = elementos.find((e) => e.nombre === "logo-aneiap");
  const capitular = elementos.find((e) => e.nombre === "logo-capitular");
  const marca = elementos.find((e) => e.nombre === "marca-tejidos");

  assert.ok(fondoLogos && aneiap && capitular, "faltan el bloque blanco o los dos logos");
  assert.equal(fondoLogos.color.toLowerCase(), "#ffffff");
  assert.equal(aneiap.h, LOGO_ALTO);
  assert.equal(capitular.h, aneiap.h, "los dos logos deben tener la misma altura");
  assert.equal(capitular.y, aneiap.y, "los dos logos deben alinearse arriba");
  assert.equal(
    capitular.y + capitular.h,
    aneiap.y + aneiap.h,
    "los dos logos deben alinearse abajo",
  );
  assert.ok(aneiap.x < capitular.x, "ANEIAP debe ir primero y el capitular al lado");

  const espacioA = Math.round((aneiap.h * LOGO_ANEIAP.anchoA) / LOGO_ANEIAP.alto);
  assert.equal(aneiap.x - fondoLogos.x, espacioA, "margen izquierdo igual al ancho de la A");
  assert.equal(
    capitular.x - (aneiap.x + aneiap.w),
    espacioA,
    "separacion entre logos igual al ancho de la A",
  );
  assert.ok(
    fondoLogos.x + fondoLogos.w - (capitular.x + capitular.w) >= espacioA,
    "margen derecho dentro de la cabecera blanca al menos igual al ancho de la A",
  );
  assert.ok(
    !marca || marca.x - (capitular.x + capitular.w) >= espacioA,
    "la marca editorial respeta el espacio de seguridad A a la derecha del logo capitular",
  );
  assert.equal(aneiap.y - fondoLogos.y, espacioA, "margen superior igual al ancho de la A");
  assert.equal(
    fondoLogos.y + fondoLogos.h - (aneiap.y + aneiap.h),
    espacioA,
    "margen inferior igual al ancho de la A",
  );
});
