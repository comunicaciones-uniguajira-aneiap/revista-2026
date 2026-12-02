// Secciones de la revista: validacion y busqueda.
// Modulo puro: no toca el DOM ni window, para poder probarlo con `node --test`.

/**
 * @typedef {{id: string, titulo: string, desde: number, hasta: number}} Seccion
 */

/**
 * Comprueba que la tabla de secciones describe la revista sin huecos ni choques.
 *
 * Devuelve la lista de problemas encontrados; vacia significa que todo cuadra.
 * El sitio la usa al arrancar: si hay errores, el indice se degrada en vez de
 * ofrecer saltos a rangos rotos.
 *
 * @param {Seccion[]} secciones
 * @param {number} total paginas que tiene la revista
 * @returns {string[]}
 */
export function validarSecciones(secciones, total) {
  const errores = [];

  if (!Array.isArray(secciones) || secciones.length === 0) {
    return ["La tabla de secciones esta vacia o no es una lista."];
  }

  const vistos = new Set();
  for (const s of secciones) {
    if (vistos.has(s.id)) {
      errores.push(`El id "${s.id}" esta repetido.`);
    }
    vistos.add(s.id);

    if (!Number.isInteger(s.desde) || !Number.isInteger(s.hasta)) {
      errores.push(`La seccion "${s.id}" no tiene paginas enteras.`);
      continue;
    }
    if (s.desde > s.hasta) {
      errores.push(
        `La seccion "${s.id}" tiene el rango invertido: ${s.desde} a ${s.hasta}.`,
      );
    }
    if (s.desde < 1 || s.hasta > total) {
      errores.push(
        `La seccion "${s.id}" sale del rango de la revista (${s.desde} a ${s.hasta}, ` +
          `la revista tiene ${total} paginas).`,
      );
    }
  }

  // Solapes: se comparan los rangos bien formados, dos a dos.
  const sanas = secciones.filter(
    (s) => Number.isInteger(s.desde) && Number.isInteger(s.hasta) && s.desde <= s.hasta,
  );
  for (let i = 0; i < sanas.length; i += 1) {
    for (let j = i + 1; j < sanas.length; j += 1) {
      const a = sanas[i];
      const b = sanas[j];
      if (a.desde <= b.hasta && b.desde <= a.hasta) {
        errores.push(`Las secciones "${a.id}" y "${b.id}" se solapan.`);
      }
    }
  }

  // Huecos: toda pagina de la revista debe pertenecer a alguna seccion.
  const cubiertas = new Set();
  for (const s of sanas) {
    for (let p = Math.max(1, s.desde); p <= Math.min(total, s.hasta); p += 1) {
      cubiertas.add(p);
    }
  }
  const huecos = [];
  for (let p = 1; p <= total; p += 1) {
    if (!cubiertas.has(p)) huecos.push(p);
  }
  if (huecos.length > 0) {
    errores.push(`Sin seccion: paginas ${huecos.join(", ")}.`);
  }

  return errores;
}

/**
 * La seccion a la que pertenece una pagina, o null si ninguna la cubre.
 * @param {Seccion[]} secciones
 * @param {number} pagina
 * @returns {Seccion | null}
 */
export function seccionDePagina(secciones, pagina) {
  return secciones.find((s) => pagina >= s.desde && pagina <= s.hasta) ?? null;
}

/**
 * La primera pagina de una seccion, o null si el id no existe.
 * @param {Seccion[]} secciones
 * @param {string} id
 * @returns {number | null}
 */
export function paginaDeSeccion(secciones, id) {
  return secciones.find((s) => s.id === id)?.desde ?? null;
}
