// Rutas del sitio, basadas en el hash de la URL.
// Modulo puro: no toca el DOM ni window.
//
//   #p=12            -> pagina 12 de la revista
//   #s=actividades   -> primera pagina de esa seccion
//   #test            -> la vista del test de personalidad
//   cualquier otra cosa -> la portada
//
// El hash se eligio sobre rutas reales porque funciona igual en GitHub Pages y
// en Cloudflare Pages sin configurar el servidor.

import { paginaDeSeccion } from "./secciones.js";

const PORTADA = 1;
const ID_SECCION_TEST = "test";

/**
 * @typedef {"revista" | "test"} Vista
 * @typedef {{vista: Vista, pagina: number}} Estado
 */

function recortar(pagina, total) {
  if (!Number.isFinite(pagina)) return PORTADA;
  return Math.min(Math.max(Math.trunc(pagina), PORTADA), Math.max(total, PORTADA));
}

/**
 * Lee el hash y decide que mostrar. Nunca lanza: lo que no reconoce es la portada.
 *
 * @param {string} hash el location.hash, con o sin "#"
 * @param {number} total paginas de la revista
 * @param {import("./secciones.js").Seccion[]} secciones
 * @returns {Estado}
 */
export function parseHash(hash, total, secciones = []) {
  const portada = { vista: "revista", pagina: PORTADA };
  if (typeof hash !== "string") return portada;

  const limpio = hash.replace(/^#/, "").trim();
  if (limpio === "") return portada;

  if (limpio === ID_SECCION_TEST) {
    const inicio = paginaDeSeccion(secciones, ID_SECCION_TEST);
    return { vista: "test", pagina: recortar(inicio ?? PORTADA, total) };
  }

  const pagina = limpio.match(/^p=(-?\d+)$/);
  if (pagina) {
    return { vista: "revista", pagina: recortar(Number(pagina[1]), total) };
  }

  const seccion = limpio.match(/^s=(.+)$/);
  if (seccion) {
    const inicio = paginaDeSeccion(secciones, decodeURIComponent(seccion[1]));
    if (inicio === null) return portada;
    return { vista: "revista", pagina: recortar(inicio, total) };
  }

  return portada;
}

/**
 * El hash que corresponde a un estado. Inversa de parseHash.
 * @param {Estado} estado
 * @returns {string}
 */
export function formatHash({ vista, pagina }) {
  if (vista === "test") return `#${ID_SECCION_TEST}`;
  return `#p=${pagina}`;
}
