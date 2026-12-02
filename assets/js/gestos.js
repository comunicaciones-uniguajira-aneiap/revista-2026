// Clasificacion pura de gestos sobre la revista para separar el toque/clic
// (ampliar la pagina) del desliz (pasar de pagina) sin depender del DOM.

export const UMBRAL_DESLIZ_PX = 20;

/**
 * Clasifica un gesto de puntero a partir del desplazamiento final y del
 * recorrido maximo alcanzado durante la pulsacion.
 *
 * @param {{ dx: number, dy: number, recorridoMax?: number }} gesto
 * @param {number} [umbral]
 * @returns {"toque" | "siguiente" | "anterior" | "ninguno"}
 */
export function clasificarGesto({ dx, dy, recorridoMax }, umbral = UMBRAL_DESLIZ_PX) {
  const recorrido = Math.max(recorridoMax ?? 0, Math.hypot(dx, dy));
  if (recorrido <= umbral) return "toque";
  if (Math.abs(dx) > umbral && Math.abs(dx) > Math.abs(dy)) {
    return dx < 0 ? "siguiente" : "anterior";
  }
  return "ninguno";
}

/**
 * Elige la esquina vertical desde donde inicia el volteo segun el punto de
 * inicio del gesto dentro del libro.
 *
 * @param {number} y
 * @param {{ top: number, height: number }} rect
 * @returns {"top" | "bottom"}
 */
export function esquinaDelGesto(y, rect) {
  return y < rect.top + rect.height / 2 ? "top" : "bottom";
}
