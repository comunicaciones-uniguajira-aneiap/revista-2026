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

// Margen lateral de la pieza (MIC pag. 24: 80 px libres a los lados).
const MARGEN_LADO = 80;

// Ningun texto por debajo de 26 px (lista de chequeo, MIC pag. 27).
export const TEXTO_MINIMO = 26;

const BLANCO = "#FFFFFF";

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
  const url = opciones.url ?? urlDelSitio();
  const fondo = COLORES[perfil.color] ?? COLORES.rosado;
  const anchoUtil = TARJETA_ANCHO - MARGEN_LADO * 2;

  const elementos = [
    { tipo: "rect", x: 0, y: 0, w: TARJETA_ANCHO, h: TARJETA_ALTO, color: fondo },
  ];

  let y = MARGEN_SUPERIOR + 40;

  // Bloque de logos sobre forma blanca (MIC pag. 25). Los archivos oficiales
  // llegan en la Tarea 10; hasta entonces se reserva su sitio, que es lo que
  // fija la composicion.
  elementos.push({
    tipo: "rect",
    nombre: "logos",
    x: MARGEN_LADO,
    y,
    w: 420,
    h: 150,
    color: BLANCO,
  });
  y += 150 + 60;

  const texto = (contenido, { tamano, familia, peso, interlineado = 1.3 }) => {
    const lineas = repartirEnLineas(contenido, anchoUtil, tamano, familia);
    const alto = Math.ceil(lineas.length * tamano * interlineado);
    const el = {
      tipo: "texto",
      x: MARGEN_LADO,
      y,
      w: anchoUtil,
      h: alto,
      texto: contenido,
      lineas,
      tamano,
      familia,
      peso,
      interlineado,
      // Sobre los cinco colores de la paleta el negro cumple contraste; el
      // blanco no lo cumple sobre tres de ellos (MIC pag. 15). Negro siempre.
      color: NEGRO,
    };
    elementos.push(el);
    y += alto;
    return el;
  };

  texto("¿Qué tipo de ANEIAPo eres?", {
    tamano: 34,
    familia: "datos",
    peso: 800,
    interlineado: 1.2,
  });
  y += 24;

  texto(perfil.titulo.toUpperCase(), {
    tamano: 84,
    familia: "titulos",
    peso: 800,
    interlineado: 0.95,
  });
  y += 30;

  texto(perfil.frase, {
    tamano: 44,
    familia: "datos",
    peso: 700,
    interlineado: 1.25,
  });
  y += 24;

  texto(perfil.descripcion, {
    tamano: 38,
    familia: "texto",
    peso: 400,
    interlineado: 1.4,
  });

  // Cenefa de tejido: una sola, pegada al borde inferior del area util.
  const baseUtil = TARJETA_ALTO - MARGEN_INFERIOR;
  const pieTamano = 28;
  const pieAlto = Math.ceil(pieTamano * 1.3);
  const cenefaAlto = 44;
  const cenefaY = baseUtil - pieAlto - 28 - cenefaAlto;

  // El bloque (logos, rotulo, titulo, frase y descripcion) se centra entre el
  // margen superior y la cenefa: apoyado arriba deja la mitad de la historia
  // vacia y la pieza se ve a medio hacer.
  const bloque = elementos.slice(1);
  const arriba = Math.min(...bloque.map((el) => el.y));
  const abajo = Math.max(...bloque.map((el) => el.y + el.h));
  const sobra = cenefaY - 32 - abajo;
  if (sobra > 0) {
    const desplazamiento = Math.floor(
      Math.min(sobra, (cenefaY - 32 - (abajo - arriba) - MARGEN_SUPERIOR) / 2),
    );
    if (desplazamiento > 0) {
      for (const el of bloque) el.y += desplazamiento;
    }
  }

  elementos.push({
    tipo: "rect",
    nombre: "cenefa",
    x: 0,
    y: cenefaY,
    w: TARJETA_ANCHO,
    h: cenefaAlto,
    color: BLANCO,
  });

  elementos.push({
    tipo: "texto",
    nombre: "pie",
    x: MARGEN_LADO,
    y: baseUtil - pieAlto,
    w: anchoUtil,
    h: pieAlto,
    texto: url.replace(/^https?:\/\//, ""),
    lineas: [url.replace(/^https?:\/\//, "")],
    tamano: pieTamano,
    familia: "datos",
    peso: 700,
    interlineado: 1.3,
    color: NEGRO,
  });

  return elementos;
}

// ---- Dibujo y entrega (solo navegador) ----------------------------------

const FAMILIA_CSS = {
  titulos: '"Peace Sans", "League Spartan", system-ui, sans-serif',
  datos: '"League Spartan", system-ui, sans-serif',
  texto: '"Barlow", system-ui, sans-serif',
};

/**
 * Dibuja la tarjeta en un canvas y devuelve el PNG.
 *
 * Espera a que las tipografias esten cargadas antes del primer trazo: el
 * canvas no reintenta, y si se dibuja antes, la tarjeta sale con la letra del
 * sistema y ya no hay vuelta atras.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {object} perfil
 * @returns {Promise<Blob>}
 */
export async function dibujarTarjeta(canvas, perfil) {
  if (document.fonts?.ready) await document.fonts.ready;

  const titularCargado =
    document.fonts?.check?.('800 84px "Peace Sans"') ||
    document.fonts?.check?.('800 84px "League Spartan"');

  canvas.width = TARJETA_ANCHO;
  canvas.height = TARJETA_ALTO;
  const ctx = canvas.getContext("2d");
  ctx.textBaseline = "top";

  for (const el of layoutTarjeta(perfil)) {
    if (el.tipo === "rect") {
      ctx.fillStyle = el.color;
      ctx.fillRect(el.x, el.y, el.w, el.h);
      continue;
    }
    // Si la fuente de titulares no llego, se usa League Spartan antes que
    // dejar que el canvas caiga a la del sistema.
    const familia =
      el.familia === "titulos" && !titularCargado
        ? FAMILIA_CSS.datos
        : FAMILIA_CSS[el.familia];
    ctx.fillStyle = el.color;
    ctx.font = `${el.peso} ${el.tamano}px ${familia}`;
    el.lineas.forEach((linea, i) => {
      ctx.fillText(linea, el.x, el.y + i * el.tamano * el.interlineado);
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
