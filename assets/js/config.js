// Configuracion del sitio de la Revista Capitular "Tejidos" 2026.

// La URL del sitio se deduce de donde esta servida la pagina, asi que mover
// el sitio no obliga a tocar este archivo. La unica direccion escrita a mano
// del proyecto esta en las metaetiquetas og: de index.html, porque los
// rastreadores no ejecutan JavaScript.
//
// Es una funcion y no una constante para que el modulo se pueda importar
// tambien fuera del navegador (las pruebas corren en Node, sin window).
export function urlDelSitio() {
  if (typeof window === "undefined") return "";
  return new URL(".", window.location.href).href;
}

// Paleta principal — MIC pag. 12. Los mismos valores que las variables CSS.
export const COLORES = {
  rosado: "#F15A4E",
  azulMar: "#13B0BE",
  amarillo: "#FAA634",
  verdePrimavera: "#23936F",
  verdeEsperanza: "#24B88F",
};

export const NEGRO = "#000000";

export const RUTA_IMG = "assets/img";
