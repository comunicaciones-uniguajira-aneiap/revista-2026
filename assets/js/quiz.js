// Puntuacion del test "¿Que tipo de ANEIAPo eres?" (paginas 68-70 de la revista).
// Modulo puro: no toca el DOM ni window.

export const LETRAS = ["A", "B", "C", "D", "E"];

/**
 * Cuenta cuantas veces se eligio cada letra. Lo que no sea una letra conocida
 * se ignora, para que una respuesta corrupta no tumbe el resultado.
 *
 * @param {string[]} respuestas
 * @returns {Record<string, number>}
 */
export function puntuar(respuestas) {
  const conteo = {};
  for (const respuesta of respuestas ?? []) {
    if (!LETRAS.includes(respuesta)) continue;
    conteo[respuesta] = (conteo[respuesta] ?? 0) + 1;
  }
  return conteo;
}

/**
 * La letra mas repetida. En empate devuelve todas las empatadas, en orden
 * A->E: la revista dice que entonces "puedes tener una combinacion de
 * personalidades" (pag. 70).
 *
 * @param {Record<string, number>} conteo
 * @returns {string[]}
 */
export function perfilesGanadores(conteo) {
  const maximo = Math.max(0, ...Object.values(conteo ?? {}));
  if (maximo === 0) return [];
  return LETRAS.filter((letra) => conteo[letra] === maximo);
}
