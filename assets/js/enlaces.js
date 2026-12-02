// Enlaces directos de paginas interactivas de la revista.
// Modulo puro: no toca el DOM ni window.

/**
 * @typedef {{
 *   pagina: number,
 *   id: string,
 *   rotulo: string,
 *   rotuloCorto: string,
 *   ariaLabel: string,
 *   url: string,
 *   zona: {izquierda: number, arriba: number, ancho: number, alto: number}
 * }} EnlacePagina
 */

/** @type {EnlacePagina[]} */
export const ENLACES_PAGINA = [
  {
    pagina: 71,
    id: "tablero",
    rotulo: "Abrir tablero — Tu voz en tejidos",
    rotuloCorto: "Abrir tablero",
    ariaLabel:
      "Abrir tablero Tu voz en tejidos en Padlet (se abre en una pestaña nueva)",
    url: "https://padlet.com/comunicaciones_uniguajira/tu-voz-en-tejidos-s025is89ub1lnmxyws6h",
    // Zona de la tarjeta con el QR dentro de la pagina 71 (en porcentajes).
    zona: { izquierda: 57, arriba: 28, ancho: 39, alto: 38 },
  },
  {
    pagina: 72,
    id: "bloopers",
    rotulo: "Ver bloopers",
    rotuloCorto: "Ver bloopers",
    ariaLabel:
      "Ver video de bloopers en Google Drive (se abre en una pestaña nueva)",
    url: "https://drive.google.com/file/d/1GB91gHKQY-HAaSq3qF8J9eIQLMoEEUfV/view?usp=drivesdk",
    // Zona del QR central dentro de la pagina 72 (en porcentajes).
    zona: { izquierda: 15, arriba: 22, ancho: 70, alto: 49 },
  },
];

/**
 * Devuelve el enlace directo asociado a una pagina, o null si no tiene.
 * @param {number} pagina
 * @returns {EnlacePagina | null}
 */
export function enlaceDePagina(pagina) {
  return ENLACES_PAGINA.find((e) => e.pagina === pagina) ?? null;
}

/**
 * Devuelve los enlaces unicos correspondientes a las paginas visibles.
 * @param {number[]} paginas
 * @returns {EnlacePagina[]}
 */
export function enlacesVisibles(paginas) {
  const vistos = new Set();
  const resultado = [];
  for (const pagina of paginas) {
    const enlace = enlaceDePagina(pagina);
    if (enlace && !vistos.has(enlace.id)) {
      vistos.add(enlace.id);
      resultado.push(enlace);
    }
  }
  return resultado;
}
