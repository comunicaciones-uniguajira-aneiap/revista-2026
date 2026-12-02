// Tarjeta de resultado del test, para publicar en historias de Instagram.
//
// La geometria (layoutTarjeta) es pura y se prueba con `node --test`: ahi
// viven las reglas del MIC que no se pueden comprobar mirando. El dibujo y el
// compartir necesitan navegador.
//
// Anatomia de historia, MIC pag. 24: 1080 x 1920, 250 px libres arriba y
// 340 px abajo (ahi se pone la interfaz de Instagram).

import { COLORES, NEGRO, urlDelSitio } from "./config.js";

export const TARJETA_ANCHO = 1080;
export const TARJETA_ALTO = 1920;
export const MARGEN_SUPERIOR = 250;
export const MARGEN_INFERIOR = 340;

// Margen lateral de la tarjeta editorial dentro del lienzo de historia.
const MARGEN_TARJETA = 64;
const ANCHO_TARJETA_INTERIOR = TARJETA_ANCHO - MARGEN_TARJETA * 2; // 952
const RADIO_TARJETA = 36;

// Ningun texto por debajo de 26 px (lista de chequeo, MIC pag. 27).
export const TEXTO_MINIMO = 26;

const BLANCO = "#FFFFFF";
const AZUL_MAR = COLORES.azulMar;
const ROSADO = COLORES.rosado;

// Dimensiones de los logos oficiales (MIC pag. 10 y 25).
// El capitular esta recortado al contenido visible (sin margenes vacios) para
// alinear arriba y abajo con el isologo ANEIAP a la misma altura exacta.
export const LOGO_ALTO = 120;
export const LOGO_ANEIAP = {
  src: "assets/brand/logo-aneiap.png",
  ancho: 1346,
  alto: 658,
  anchoA: 214,
};
export const LOGO_CAPITULAR = {
  src: "assets/brand/logo-capitular.png",
  ancho: 2833,
  alto: 4194,
};

// Ancho medio de un caracter respecto al cuerpo de la letra. Sirve para
// repartir el texto en lineas sin medirlo: asi el calculo es puro y se puede
// probar fuera del navegador. El dibujo real usa el mismo reparto.
const ANCHO_CARACTER = {
  titulos: 0.6,
  datos: 0.55,
  texto: 0.48,
};

/**
 * Parte un texto en lineas que caben en `ancho`, sin medir con el navegador.
 * @returns {string[]}
 */
export function repartirEnLineas(texto, ancho, tamano, familia) {
  const porLinea = Math.max(
    1,
    Math.floor(ancho / (tamano * ANCHO_CARACTER[familia])),
  );
  const lineas = [];
  let actual = "";
  for (const palabra of texto.split(/\s+/)) {
    const propuesta = actual ? `${actual} ${palabra}` : palabra;
    if (propuesta.length > porLinea && actual) {
      lineas.push(actual);
      actual = palabra;
    } else {
      actual = propuesta;
    }
  }
  if (actual) lineas.push(actual);
  return lineas;
}

/**
 * Los elementos que componen la tarjeta, en orden de dibujo.
 *
 * @param {{letra: string, numero: string, titulo: string, frase: string,
 *          descripcion: string, color: string}} perfil
 * @param {{url?: string}} [opciones]
 * @returns {Array<object>}
 */
export function layoutTarjeta(perfil, opciones = {}) {
  const url = (opciones.url ?? urlDelSitio()).replace(/^https?:\/\//, "");
  const fondo = COLORES[perfil.color] ?? COLORES.rosado;
  const espacioA = Math.round(
    (LOGO_ALTO * LOGO_ANEIAP.anchoA) / LOGO_ANEIAP.alto,
  );
  const aneiapAncho = Math.round(
    (LOGO_ALTO * LOGO_ANEIAP.ancho) / LOGO_ANEIAP.alto,
  );
  const capitularAncho = Math.round(
    (LOGO_ALTO * LOGO_CAPITULAR.ancho) / LOGO_CAPITULAR.alto,
  );

  // Relleno lateral interior de la tarjeta blanca: >= espacioA para respetar
  // el area de reserva alrededor de los logos y alinear el texto debajo.
  const padX = Math.max(44, espacioA);
  const anchoTexto = ANCHO_TARJETA_INTERIOR - padX * 2;
  const contenidoX = MARGEN_TARJETA + padX;

  const elementos = [
    {
      tipo: "rect",
      nombre: "fondo",
      x: 0,
      y: 0,
      w: TARJETA_ANCHO,
      h: TARJETA_ALTO,
      color: fondo,
      patron: "antajirasu",
    },
  ];

  // Construimos primero la tarjeta blanca empezando en MARGEN_SUPERIOR y al
  // final centramos el conjunto (tarjeta + pildora de URL) en la zona segura.
  const cardY = MARGEN_SUPERIOR;
  let y = cardY;

  // Placeholder de la tarjeta blanca; su altura total se calcula al terminar
  // el contenido interior.
  const tarjeta = {
    tipo: "rect",
    nombre: "tarjeta",
    x: MARGEN_TARJETA,
    y: cardY,
    w: ANCHO_TARJETA_INTERIOR,
    h: 0,
    radio: RADIO_TARJETA,
    sombra: true,
    color: BLANCO,
  };
  elementos.push(tarjeta);

  // Cabecera blanca integrada dentro de la tarjeta: los logos viven sobre la
  // misma superficie blanca del diseño, sin recuadro recortado aparte.
  const headerY = y;
  const headerH = LOGO_ALTO + espacioA * 2;
  elementos.push({
    tipo: "rect",
    nombre: "logos",
    x: MARGEN_TARJETA,
    y: headerY,
    w: ANCHO_TARJETA_INTERIOR,
    h: headerH,
    color: BLANCO,
    radioSuperior: RADIO_TARJETA,
  });

  elementos.push({
    tipo: "imagen",
    nombre: "logo-aneiap",
    src: LOGO_ANEIAP.src,
    x: MARGEN_TARJETA + espacioA,
    y: headerY + espacioA,
    w: aneiapAncho,
    h: LOGO_ALTO,
  });
  elementos.push({
    tipo: "imagen",
    nombre: "logo-capitular",
    src: LOGO_CAPITULAR.src,
    x: MARGEN_TARJETA + espacioA * 2 + aneiapAncho,
    y: headerY + espacioA,
    w: capitularAncho,
    h: LOGO_ALTO,
  });

  // Marca editorial "Tejidos 2026" en el extremo derecho de la cabecera.
  const marcaTamano = 38;
  const subTamano = 26;
  const marcaAlto = Math.ceil(marcaTamano * 1.1);
  const subAlto = Math.ceil(subTamano * 1.1);
  const marcaBloqueAlto = marcaAlto + 6 + subAlto;
  const marcaY = headerY + Math.round((headerH - marcaBloqueAlto) / 2);
  const marcaX = MARGEN_TARJETA + ANCHO_TARJETA_INTERIOR - padX - 270;

  elementos.push({
    tipo: "texto",
    nombre: "marca-tejidos",
    x: marcaX,
    y: marcaY,
    w: 270,
    h: marcaAlto,
    texto: "TEJIDOS 2026",
    lineas: ["TEJIDOS 2026"],
    partes: [
      { texto: "TEJIDOS ", color: NEGRO },
      { texto: "2026", color: ROSADO },
    ],
    alinear: "right",
    tamano: marcaTamano,
    familia: "titulos",
    peso: 800,
    interlineado: 1.1,
    color: NEGRO,
  });

  elementos.push({
    tipo: "texto",
    nombre: "marca-edicion",
    x: marcaX,
    y: marcaY + marcaAlto + 6,
    w: 270,
    h: subAlto,
    texto: "TEST CAPITULAR",
    lineas: ["TEST CAPITULAR"],
    alinear: "right",
    tamano: subTamano,
    familia: "datos",
    peso: 700,
    interlineado: 1.1,
    color: NEGRO,
  });

  y = headerY + headerH;

  // Linea divisoria de acento en el color del perfil.
  elementos.push({
    tipo: "rect",
    nombre: "divisor",
    x: contenidoX,
    y,
    w: anchoTexto,
    h: 4,
    color: fondo,
  });
  y += 4 + 34;

  // Pildora de rotulo con el numero del perfil (p. ej. "03 · ¿QUÉ TIPO DE ANEIAPo ERES?").
  const rotuloTexto = `${perfil.numero ? `${perfil.numero} · ` : ""}¿QUÉ TIPO DE ANEIAPo ERES?`;
  const rotuloTamano = 26;
  const rotuloPadX = 24;
  const rotuloPadY = 14;
  const rotuloH = Math.ceil(rotuloTamano * 1.1) + rotuloPadY * 2;
  const rotuloW = Math.min(
    anchoTexto,
    Math.ceil(rotuloTexto.length * rotuloTamano * ANCHO_CARACTER.datos) +
      rotuloPadX * 2,
  );
  elementos.push({
    tipo: "rect",
    nombre: "pildora-rotulo",
    x: contenidoX,
    y,
    w: rotuloW,
    h: rotuloH,
    radio: Math.floor(rotuloH / 2),
    color: fondo,
  });
  elementos.push({
    tipo: "texto",
    nombre: "rotulo",
    x: contenidoX + rotuloPadX,
    y: y + rotuloPadY,
    w: rotuloW - rotuloPadX * 2,
    h: Math.ceil(rotuloTamano * 1.1),
    texto: rotuloTexto,
    lineas: [rotuloTexto],
    tamano: rotuloTamano,
    familia: "datos",
    peso: 800,
    interlineado: 1.1,
    color: NEGRO,
  });
  y += rotuloH + 30;

  const texto = (
    contenido,
    { nombre, tamano, familia, peso, interlineado = 1.3, x = contenidoX, w = anchoTexto },
  ) => {
    const lineas = repartirEnLineas(contenido, w, tamano, familia);
    const alto = Math.ceil(lineas.length * tamano * interlineado);
    const el = {
      tipo: "texto",
      nombre,
      x,
      y,
      w,
      h: alto,
      texto: contenido,
      lineas,
      tamano,
      familia,
      peso,
      interlineado,
      color: NEGRO,
    };
    elementos.push(el);
    y += alto;
    return el;
  };

  // Titulo principal del perfil.
  texto(perfil.titulo.toUpperCase(), {
    nombre: "titulo",
    tamano: 78,
    familia: "titulos",
    peso: 800,
    interlineado: 0.96,
  });
  y += 26;

  // Bloque destacado de frase con borde lateral en el color del perfil.
  const fraseTamano = 40;
  const fraseInterlineado = 1.25;
  const frasePadV = 22;
  const frasePadIzq = 30;
  const frasePadDer = 24;
  const fraseLineas = repartirEnLineas(
    perfil.frase,
    anchoTexto - frasePadIzq - frasePadDer,
    fraseTamano,
    "datos",
  );
  const fraseTextoAlto = Math.ceil(
    fraseLineas.length * fraseTamano * fraseInterlineado,
  );
  const fraseCajaH = fraseTextoAlto + frasePadV * 2;
  elementos.push({
    tipo: "rect",
    nombre: "caja-frase",
    x: contenidoX,
    y,
    w: anchoTexto,
    h: fraseCajaH,
    radio: 20,
    color: fondo,
    opacidad: 0.14,
  });
  elementos.push({
    tipo: "rect",
    nombre: "borde-frase",
    x: contenidoX,
    y,
    w: 10,
    h: fraseCajaH,
    radioIzquierdo: 20,
    color: fondo,
  });
  elementos.push({
    tipo: "texto",
    nombre: "frase",
    x: contenidoX + frasePadIzq,
    y: y + frasePadV,
    w: anchoTexto - frasePadIzq - frasePadDer,
    h: fraseTextoAlto,
    texto: perfil.frase,
    lineas: fraseLineas,
    tamano: fraseTamano,
    familia: "datos",
    peso: 700,
    interlineado: fraseInterlineado,
    color: NEGRO,
  });
  y += fraseCajaH + 28;

  // Descripcion del perfil.
  texto(perfil.descripcion, {
    nombre: "descripcion",
    tamano: 36,
    familia: "texto",
    peso: 400,
    interlineado: 1.42,
  });
  y += 36;

  // Cenefa de tejido Siwottouya (MIC pag. 20-21): un solo borde al 100 % en
  // azul mar (#13B0BE), integrada al pie de la tarjeta blanca.
  // 9 repeticiones del modulo 96x32 (= 18 rombos completos) encajan exacto de
  // borde a borde en 952 px sin cortar ningun rombo a la mitad.
  const cenefaAlto = 35;
  const cenefaY = y;
  elementos.push({
    tipo: "rect",
    nombre: "cenefa",
    x: MARGEN_TARJETA,
    y: cenefaY,
    w: ANCHO_TARJETA_INTERIOR,
    h: cenefaAlto,
    color: AZUL_MAR,
    patron: "siwottouya",
  });
  y += cenefaAlto + 24;

  tarjeta.h = y - cardY;

  // Pildora de cierre con la URL del sitio debajo de la tarjeta blanca.
  const pieTamano = 26;
  const pieTextoAlto = Math.ceil(pieTamano * 1.15);
  const piePadY = 16;
  const pieCajaH = pieTextoAlto + piePadY * 2;
  const pieY = y + 26;
  const piePadX = 34;
  const pieTextoW = Math.min(
    ANCHO_TARJETA_INTERIOR - piePadX * 2,
    Math.ceil(url.length * pieTamano * ANCHO_CARACTER.datos),
  );
  const pieCajaW = Math.min(
    ANCHO_TARJETA_INTERIOR,
    pieTextoW + piePadX * 2,
  );
  const pieCajaX = Math.round((TARJETA_ANCHO - pieCajaW) / 2);

  elementos.push({
    tipo: "rect",
    nombre: "caja-pie",
    x: pieCajaX,
    y: pieY,
    w: pieCajaW,
    h: pieCajaH,
    radio: Math.floor(pieCajaH / 2),
    sombra: true,
    color: BLANCO,
  });

  elementos.push({
    tipo: "texto",
    nombre: "pie",
    x: pieCajaX + piePadX,
    y: pieY + piePadY,
    w: pieCajaW - piePadX * 2,
    h: pieTextoAlto,
    texto: url,
    lineas: [url],
    alinear: "center",
    tamano: pieTamano,
    familia: "datos",
    peso: 700,
    interlineado: 1.15,
    color: NEGRO,
  });

  // Centramos el conjunto completo (tarjeta blanca + pildora inferior) dentro
  // del area segura vertical de Instagram (250 px arriba, 340 px abajo).
  const baseUtil = TARJETA_ALTO - MARGEN_INFERIOR;
  const bloque = elementos.slice(1);
  const arriba = Math.min(...bloque.map((el) => el.y));
  const abajo = Math.max(...bloque.map((el) => el.y + el.h));
  const sobra = baseUtil - MARGEN_SUPERIOR - (abajo - arriba);
  if (sobra > 0) {
    const desplazamiento = Math.floor(sobra / 2);
    if (desplazamiento > 0) {
      for (const el of bloque) el.y += desplazamiento;
    }
  }

  return elementos;
}

// ---- Dibujo y entrega (solo navegador) ----------------------------------

const FAMILIA_CSS = {
  titulos: '"Peace Sans", "League Spartan", system-ui, sans-serif',
  datos: '"League Spartan", system-ui, sans-serif',
  texto: '"Barlow", system-ui, sans-serif',
};

function cargarImagen(src) {
  return new Promise((resolver) => {
    const img = new Image();
    img.onload = async () => {
      try {
        if (img.decode) await img.decode();
      } catch {
        // Si decode falla tras onload, drawImage igual puede usar la imagen.
      }
      resolver(img);
    };
    img.onerror = () => resolver(null);
    img.src = src;
  });
}

function trazarRectRedondeado(ctx, x, y, w, h, radios) {
  const [tl, tr, br, bl] = Array.isArray(radios)
    ? radios
    : [radios, radios, radios, radios];
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  if (tr > 0) ctx.arcTo(x + w, y, x + w, y + tr, tr);
  else ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - br);
  if (br > 0) ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
  else ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + bl, y + h);
  if (bl > 0) ctx.arcTo(x, y + h, x, y + h - bl, bl);
  else ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + tl);
  if (tl > 0) ctx.arcTo(x, y, x + tl, y, tl);
  else ctx.lineTo(x, y);
  ctx.closePath();
}

function dibujarTramaAntajirasu(ctx, w, h) {
  // Replica exacta de assets/brand/kanaa-antajirasu.svg (mosaico 120 x 120)
  // sin deformar la figura, como marca de agua sutil sobre el color del perfil.
  const tile = 120;
  ctx.save();
  ctx.strokeStyle = BLANCO;
  ctx.globalAlpha = 0.14;
  ctx.lineWidth = 6;
  ctx.lineJoin = "miter";

  for (let ty = 0; ty < h; ty += tile) {
    for (let tx = 0; tx < w; tx += tile) {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.beginPath();
      // Rombo exterior
      ctx.moveTo(60, 10);
      ctx.lineTo(110, 60);
      ctx.lineTo(60, 110);
      ctx.lineTo(10, 60);
      ctx.closePath();
      // Rombo interior
      ctx.moveTo(60, 34);
      ctx.lineTo(86, 60);
      ctx.lineTo(60, 86);
      ctx.lineTo(34, 60);
      ctx.closePath();
      // Uniones de esquina
      ctx.moveTo(0, 0);
      ctx.lineTo(10, 10);
      ctx.moveTo(120, 0);
      ctx.lineTo(110, 10);
      ctx.moveTo(0, 120);
      ctx.lineTo(10, 110);
      ctx.moveTo(120, 120);
      ctx.lineTo(110, 110);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

function dibujarCenefaSiwottouya(ctx, el) {
  // Replica exacta de assets/brand/kanaa-siwottouya.svg (96 x 32 -> 9 modulos
  // = 18 rombos completos) en azul mar (#13B0BE), manteniendo proporcion 3:1.
  const modulos = 9;
  const escala = el.w / (modulos * 96);
  const paso = 96 * escala;
  const yCentrada = el.y + (el.h - 32 * escala) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(el.x, el.y, el.w, el.h);
  ctx.clip();

  for (let i = 0; i < modulos; i++) {
    ctx.save();
    ctx.translate(el.x + i * paso, yCentrada);
    ctx.scale(escala, escala);

    ctx.fillStyle = AZUL_MAR;
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(48, 16);
    ctx.lineTo(24, 32);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.moveTo(72, 0);
    ctx.lineTo(96, 16);
    ctx.lineTo(72, 32);
    ctx.lineTo(48, 16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = BLANCO;
    ctx.beginPath();
    ctx.moveTo(24, 9);
    ctx.lineTo(35, 16);
    ctx.lineTo(24, 23);
    ctx.lineTo(13, 16);
    ctx.closePath();
    ctx.moveTo(72, 9);
    ctx.lineTo(83, 16);
    ctx.lineTo(72, 23);
    ctx.lineTo(61, 16);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
  ctx.restore();
}

/**
 * Dibuja la tarjeta en un canvas y devuelve el PNG.
 *
 * Espera a que las tipografias y los logos esten cargados antes del primer
 * trazo: el canvas no reintenta, y si se dibuja antes, la tarjeta sale con la
 * letra del sistema o sin logos y ya no hay vuelta atras.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {object} perfil
 * @returns {Promise<Blob>}
 */
export async function dibujarTarjeta(canvas, perfil) {
  const elementos = layoutTarjeta(perfil);
  const fuentes = [
    ...new Set(
      elementos.filter((el) => el.tipo === "imagen").map((el) => el.src),
    ),
  ];
  const imagenes = new Map();

  await Promise.all([
    document.fonts?.ready,
    ...fuentes.map(async (src) => {
      imagenes.set(src, await cargarImagen(src));
    }),
  ]);

  const titularCargado =
    document.fonts?.check?.('800 84px "Peace Sans"') ||
    document.fonts?.check?.('800 84px "League Spartan"');

  const fuenteDe = (el) =>
    el.familia === "titulos" && !titularCargado
      ? FAMILIA_CSS.datos
      : FAMILIA_CSS[el.familia];

  canvas.width = TARJETA_ANCHO;
  canvas.height = TARJETA_ALTO;
  const ctx = canvas.getContext("2d");
  ctx.textBaseline = "top";
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Ajusta el ancho real de las pildoras con la medicion tipografica exacta
  // del navegador para que los margenes laterales sean simetricos.
  const tarjetaEl = elementos.find((e) => e.nombre === "tarjeta");
  const rotuloEl = elementos.find((e) => e.nombre === "rotulo");
  const pildoraRotulo = elementos.find((e) => e.nombre === "pildora-rotulo");
  if (rotuloEl && pildoraRotulo && tarjetaEl) {
    ctx.font = `${rotuloEl.peso} ${rotuloEl.tamano}px ${fuenteDe(rotuloEl)}`;
    const padIzq = rotuloEl.x - pildoraRotulo.x;
    const padTarjeta = pildoraRotulo.x - tarjetaEl.x;
    const maxW = tarjetaEl.w - padTarjeta * 2;
    pildoraRotulo.w = Math.min(
      maxW,
      Math.ceil(ctx.measureText(rotuloEl.texto).width) + padIzq * 2,
    );
    rotuloEl.w = pildoraRotulo.w - padIzq * 2;
  }

  const pieEl = elementos.find((e) => e.nombre === "pie");
  const cajaPie = elementos.find((e) => e.nombre === "caja-pie");
  if (pieEl && cajaPie) {
    ctx.font = `${pieEl.peso} ${pieEl.tamano}px ${fuenteDe(pieEl)}`;
    const padX = 34;
    cajaPie.w = Math.min(
      ANCHO_TARJETA_INTERIOR,
      Math.ceil(ctx.measureText(pieEl.texto).width) + padX * 2,
    );
    cajaPie.x = Math.round((TARJETA_ANCHO - cajaPie.w) / 2);
    pieEl.x = cajaPie.x + padX;
    pieEl.w = cajaPie.w - padX * 2;
  }

  for (const el of elementos) {
    if (el.tipo === "rect") {
      if (el.patron === "siwottouya") {
        dibujarCenefaSiwottouya(ctx, el);
        continue;
      }

      ctx.save();
      if (el.opacidad != null) ctx.globalAlpha = el.opacidad;
      if (el.sombra) {
        ctx.shadowColor = "rgba(0, 0, 0, 0.16)";
        ctx.shadowBlur = 32;
        ctx.shadowOffsetY = 12;
      }
      ctx.fillStyle = el.color;

      if (el.radio) {
        trazarRectRedondeado(ctx, el.x, el.y, el.w, el.h, el.radio);
        ctx.fill();
      } else if (el.radioSuperior) {
        trazarRectRedondeado(ctx, el.x, el.y, el.w, el.h, [
          el.radioSuperior,
          el.radioSuperior,
          0,
          0,
        ]);
        ctx.fill();
      } else if (el.radioIzquierdo) {
        trazarRectRedondeado(ctx, el.x, el.y, el.w, el.h, [
          el.radioIzquierdo,
          0,
          0,
          el.radioIzquierdo,
        ]);
        ctx.fill();
      } else {
        ctx.fillRect(el.x, el.y, el.w, el.h);
      }
      ctx.restore();

      if (el.patron === "antajirasu") {
        dibujarTramaAntajirasu(ctx, el.w, el.h);
      }
      continue;
    }

    if (el.tipo === "imagen") {
      const img = imagenes.get(el.src);
      if (img) ctx.drawImage(img, el.x, el.y, el.w, el.h);
      continue;
    }

    // Si la fuente de titulares no llego, se usa League Spartan antes que
    // dejar que el canvas caiga a la del sistema.
    const familia = fuenteDe(el);
    ctx.font = `${el.peso} ${el.tamano}px ${familia}`;

    if (el.partes && el.alinear === "right") {
      const anchoTotal = el.partes.reduce(
        (acc, p) => acc + ctx.measureText(p.texto).width,
        0,
      );
      let cursorX = el.x + el.w - anchoTotal;
      for (const parte of el.partes) {
        ctx.fillStyle = parte.color;
        ctx.fillText(parte.texto, cursorX, el.y);
        cursorX += ctx.measureText(parte.texto).width;
      }
      continue;
    }

    ctx.fillStyle = el.color;
    el.lineas.forEach((linea, i) => {
      let lx = el.x;
      if (el.alinear === "right") {
        lx = el.x + el.w - ctx.measureText(linea).width;
      } else if (el.alinear === "center") {
        lx = el.x + Math.round((el.w - ctx.measureText(linea).width) / 2);
      }
      ctx.fillText(linea, lx, el.y + i * el.tamano * el.interlineado);
    });
  }

  return new Promise((resolver) => canvas.toBlob(resolver, "image/png"));
}

/**
 * Entrega la tarjeta: menu de compartir del telefono si existe, descarga si no.
 *
 * Devuelve siempre, tambien cuando el usuario cancela, para que quien llama
 * pueda devolver el boton a su estado y no dejarlo colgado en "generando".
 *
 * @param {Blob} blob
 * @param {string} nombre
 * @returns {Promise<"compartido"|"descargado"|"cancelado">}
 */
export async function compartirTarjeta(blob, nombre) {
  const archivo = new File([blob], nombre, { type: "image/png" });

  if (navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo] });
      return "compartido";
    } catch (error) {
      if (error?.name === "AbortError") return "cancelado";
      // Cualquier otro fallo del menu cae a la descarga.
    }
  }

  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return "descargado";
}
