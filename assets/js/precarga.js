// Que paginas conviene tener listas antes de que el lector llegue a ellas.
// Modulo puro: no toca el DOM ni window.

/**
 * Las paginas vecinas a precargar, de la mas cercana a la mas lejana.
 *
 * Se alterna adelante y atras porque lo normal es avanzar, pero volver una
 * pagina tiene que ser igual de instantaneo. No incluye la pagina actual ni se
 * sale del rango 1..total.
 *
 * @param {number} pagina pagina que se esta viendo
 * @param {number} total paginas de la revista
 * @param {number} [radio] cuantas paginas a cada lado
 * @returns {number[]}
 */
export function planPrecarga(pagina, total, radio = 2) {
  const plan = [];
  for (let d = 1; d <= radio; d += 1) {
    const siguiente = pagina + d;
    const anterior = pagina - d;
    if (siguiente <= total) plan.push(siguiente);
    if (anterior >= 1) plan.push(anterior);
  }
  return plan;
}
