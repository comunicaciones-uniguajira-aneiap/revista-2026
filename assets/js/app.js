// Arranque del sitio de la Revista Capitular "Tejidos" 2026.
// Aqui vive todo lo que toca el DOM; la logica pura esta en los otros modulos.

import { RUTA_IMG, COLORES } from "./config.js";
import { parseHash, formatHash } from "./routing.js";
import { seccionDePagina, validarSecciones } from "./secciones.js";
import { enlaceDePagina, enlacesVisibles } from "./enlaces.js";
import { planPrecarga } from "./precarga.js";
import { puntuar, perfilesGanadores } from "./quiz.js";
import { dibujarTarjeta, compartirTarjeta } from "./tarjeta.js";
import { UMBRAL_DESLIZ_PX, clasificarGesto, esquinaDelGesto } from "./gestos.js";

// A4 vertical: la proporcion de la revista. StPageFlip necesita una medida
// base y escala desde ahi.
const BASE_ANCHO = 550;
const BASE_ALTO = 778;

// Por debajo de este ancho se lee una pagina a la vez (MIC: el celular manda).
const ANCHO_DOBLE_PAGINA = 1024;

// Alto / ancho de una pagina A4. El libro se dimensiona por el alto disponible
// para que quepa entero en la ventana sin que haya que desplazarse.
const PROPORCION_A4 = BASE_ALTO / BASE_ANCHO;

// Duracion del volteo. Quien pide menos movimiento recibe un cambio seco.
const VOLTEO_MS = 700;
const VOLTEO_MS_SIN_MOVIMIENTO = 1;


const estado = {
  total: 0,
  secciones: [],
  libro: null,
  // La pagina en la que esta el lector: la que manda para el hash, el indice
  // y las miniaturas.
  pagina: 1,
  // Hoja izquierda del pliego que muestra StPageFlip. En doble pagina, pedir
  // la 15 abre el pliego 14-15: la 15 se ve, pero la hoja izquierda es la 14.
  hoja: 1,
  // Ultima pagina pedida de forma explicita (enlace, indice, miniatura).
  solicitada: 1,
};

const $ = (id) => document.getElementById(id);

async function leerJSON(ruta) {
  const respuesta = await fetch(ruta);
  if (!respuesta.ok) throw new Error(`${ruta}: ${respuesta.status}`);
  return respuesta.json();
}

function rutaPagina(tamano, pagina) {
  return `${RUTA_IMG}/${tamano}/p${String(pagina).padStart(2, "0")}.webp`;
}

function textoAlternativo(pagina) {
  const seccion = seccionDePagina(estado.secciones, pagina);
  return seccion
    ? `Página ${pagina} — ${seccion.titulo}`
    : `Página ${pagina} de la revista`;
}

/**
 * Una hoja del libro: marco de posicion, imagen y, si la imagen no llega,
 * un aviso con boton de reintento. Nunca se queda un rectangulo blanco mudo.
 */
function crearHoja(pagina) {
  const hoja = document.createElement("div");
  hoja.className = "hoja";
  hoja.dataset.pagina = String(pagina);

  const img = document.createElement("img");
  img.className = "hoja__img";
  img.alt = textoAlternativo(pagina);
  // Todas diferidas: en doble pagina solo la portada esta a la vista, asi que
  // pedir las paginas 2 y 3 de entrada son ~140 KB en hojas que nadie mira.
  // La portada ya va precargada desde index.html.
  img.loading = "lazy";
  img.decoding = "async";
  img.draggable = false;
  img.src = rutaPagina("sm", pagina);

  const aviso = document.createElement("div");
  aviso.className = "hoja__aviso";
  aviso.hidden = true;
  aviso.innerHTML =
    '<p class="hoja__aviso-texto">No se pudo cargar esta página.</p>';

  const reintentar = document.createElement("button");
  reintentar.type = "button";
  reintentar.className = "boton boton--reintentar";
  reintentar.textContent = "Reintentar";
  reintentar.addEventListener("click", (evento) => {
    evento.stopPropagation();
    aviso.hidden = true;
    img.hidden = false;
    // El parametro corta la cache del navegador, que ya guardo el fallo.
    img.src = `${rutaPagina("sm", pagina)}?reintento=${Date.now()}`;
  });
  aviso.append(reintentar);

  img.addEventListener("error", () => {
    img.hidden = true;
    aviso.hidden = false;
  });
  img.addEventListener("load", () => {
    aviso.hidden = true;
    img.hidden = false;
  });

  hoja.append(img, aviso);

  const enlace = enlaceDePagina(pagina);
  if (enlace) {
    const acceso = document.createElement("a");
    acceso.className = "hoja__enlace";
    acceso.href = enlace.url;
    acceso.target = "_blank";
    acceso.rel = "noopener noreferrer";
    acceso.setAttribute("aria-label", enlace.ariaLabel);
    acceso.title = enlace.rotulo;
    acceso.style.left = `${enlace.zona.izquierda}%`;
    acceso.style.top = `${enlace.zona.arriba}%`;
    acceso.style.width = `${enlace.zona.ancho}%`;
    acceso.style.height = `${enlace.zona.alto}%`;

    const etiqueta = document.createElement("span");
    etiqueta.className = "hoja__enlace-etiqueta";
    etiqueta.textContent = `${enlace.rotuloCorto} ↗`;
    acceso.append(etiqueta);
    acceso.draggable = false;

    hoja.append(acceso);
  }

  return hoja;
}

function precargar(pagina) {
  for (const vecina of planPrecarga(pagina, estado.total)) {
    const img = new Image();
    img.src = rutaPagina("sm", vecina);
  }
}

/** Las paginas que el lector tiene delante ahora mismo. */
function paginasVisibles(hojaIzquierda = estado.hoja) {
  const enDoble = estado.libro?.getOrientation() === "landscape";
  if (!enDoble) return [hojaIzquierda];
  if (hojaIzquierda === 1 || hojaIzquierda === estado.total) {
    return [hojaIzquierda];
  }
  return [hojaIzquierda, Math.min(hojaIzquierda + 1, estado.total)];
}

function actualizarContador() {
  const visibles = paginasVisibles();
  $("contador").textContent =
    visibles.length === 1
      ? `Página ${visibles[0]} de ${estado.total}`
      : `Páginas ${visibles[0]}–${visibles[1]} de ${estado.total}`;
  $("libro").classList.toggle("libro--portada", visibles[0] === 1 && estado.libro?.getOrientation() === "landscape");
  actualizarLimites("anterior", "siguiente", visibles[0], visibles.at(-1));
}

function actualizarLimites(idAnterior, idSiguiente, primera, ultima) {
  const anterior = $(idAnterior);
  const siguiente = $(idSiguiente);
  const foco = document.activeElement;
  anterior.disabled = primera <= 1;
  siguiente.disabled = ultima >= estado.total;
  if (foco === anterior && anterior.disabled) siguiente.focus();
  if (foco === siguiente && siguiente.disabled) anterior.focus();
}

function marcarMiniatura(pagina) {
  const visibles = paginasVisibles();
  const tira = $("miniaturas");
  for (const boton of tira.querySelectorAll(".miniatura")) {
    const numero = Number(boton.dataset.pagina);
    const activa = numero === pagina;
    boton.classList.toggle("miniatura--visible", visibles.includes(numero));
    boton.classList.toggle("miniatura--activa", activa);
    boton.setAttribute("aria-current", activa ? "page" : "false");
    if (activa && !tira.hidden) {
      boton.scrollIntoView({ block: "nearest", inline: "center" });
    }
  }
}

function alCambiarPagina(hojaIzquierda) {
  estado.hoja = hojaIzquierda;
  // Si la pagina que se pidio esta en el pliego, es esa la que cuenta: pedir
  // la 15 no debe dejar el enlace y el indice en la 14.
  const visibles = paginasVisibles(hojaIzquierda);
  estado.pagina = visibles.includes(estado.solicitada)
    ? estado.solicitada
    : hojaIzquierda;
  actualizarContador();
  marcarMiniatura(estado.pagina);
  marcarSeccionActiva();
  actualizarAccionesPagina();
  precargar(estado.pagina);
  const hash = formatHash({ vista: "revista", pagina: estado.pagina });
  if (location.hash !== hash) {
    history.replaceState(null, "", hash);
  }
}

function irA(pagina, { animar = true } = {}) {
  const destino = Math.min(Math.max(pagina, 1), estado.total);
  estado.solicitada = destino;
  if (paginasVisibles().includes(destino)) {
    // StPageFlip no emite flip al seleccionar la otra hoja del mismo pliego.
    alCambiarPagina(estado.hoja);
  } else if (animar) estado.libro.flip(destino - 1);
  else estado.libro.turnToPage(destino - 1);
}

function construirMiniaturas() {
  const lista = $("miniaturas-lista");
  const fragmento = document.createDocumentFragment();

  for (let pagina = 1; pagina <= estado.total; pagina += 1) {
    const item = document.createElement("li");
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "miniatura";
    boton.dataset.pagina = String(pagina);
    boton.setAttribute("aria-label", `Ir a la página ${pagina}`);

    const img = document.createElement("img");
    img.src = rutaPagina("thumb", pagina);
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";

    const numero = document.createElement("span");
    numero.className = "miniatura__numero";
    numero.textContent = String(pagina);

    boton.append(img, numero);
    boton.addEventListener("click", () => irA(pagina));
    item.append(boton);
    fragmento.append(item);
  }
  lista.append(fragmento);
}

/**
 * Da al libro el ancho que hace que su alto quepa en el espacio libre.
 *
 * StPageFlip deriva el alto del ancho del contenedor, asi que para que la
 * revista entre entera en la ventana —sin desplazamiento, que es lo que mata
 * la sensacion de hojear— hay que ir al reves: partir del alto disponible.
 */
let midiendo = false;
let medicionPedida = 0;

/** Agrupa las mediciones en un solo cuadro: el resize se dispara en rafagas. */
function pedirMedida() {
  cancelAnimationFrame(medicionPedida);
  medicionPedida = requestAnimationFrame(ajustarMedidas);
}

function ajustarMedidas() {
  const lector = $("lector");
  const libro = $("libro");
  if (!lector || !estado.libro) return;
  // Con el test abierto el lector esta oculto y mide 0: medir ahi da un ancho
  // minimo absurdo y mueve un libro que nadie ve.
  if (lector.hidden) return;
  // update() puede cambiar la orientacion, que vuelve a llamar aqui.
  if (midiendo) return;
  midiendo = true;
  try {
    medir(libro);
  } finally {
    midiendo = false;
  }
}

function medir(libro) {
  const dobles = window.innerWidth >= ANCHO_DOBLE_PAGINA ? 2 : 1;
  const marco = libro.parentElement;
  const estilo = getComputedStyle(marco);
  const altoLibre =
    marco.clientHeight -
    parseFloat(estilo.paddingTop) -
    parseFloat(estilo.paddingBottom);
  const anchoLibre = marco.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
  let ancho = Math.max(1, Math.min(anchoLibre, altoLibre / PROPORCION_A4 * dobles));

  // StPageFlip pasa a dos hojas cuando el libro mide al menos 2 × minWidth.
  // Una tableta angosta puede tener espacio para una sola hoja de más de 480 px.
  const ajuste = estado.libro.getSettings();
  ajuste.minWidth = dobles === 2 ? 1 : Math.floor(ancho / 2) + 1;

  // update() de StPageFlip vuelve a la primera pagina, asi que hay que
  // devolver al lector donde estaba. Sin esto, girar el telefono o abrir un
  // enlace #p=12 te deja en la portada.
  const paginaAntes = estado.pagina;
  const hojaAntes = estado.hoja;

  libro.style.width = `${Math.floor(ancho)}px`;
  estado.libro.update();

  // StPageFlip anade sombra y margenes propios, asi que el alto real puede
  // pasarse de la cuenta. Se mide lo que de verdad ocupa y se corrige una vez.
  const altoReal = libro.getBoundingClientRect().height;
  if (altoReal > altoLibre && altoReal > 0) {
    ancho = Math.max(1, ancho * (altoLibre / altoReal));
    libro.style.width = `${Math.floor(ancho)}px`;
    estado.libro.update();
  }

  if (estado.libro.getCurrentPageIndex() !== hojaAntes - 1) {
    estado.libro.turnToPage(paginaAntes - 1);
  }
  estado.pagina = paginaAntes;
  estado.hoja = estado.libro.getCurrentPageIndex() + 1;
  actualizarContador();
  marcarMiniatura(paginaAntes);
  actualizarAccionesPagina();
}

// ---- Zoom a pantalla completa -------------------------------------------
//
// La vista normal usa la imagen `sm`, que basta para hojear. Para leer de
// verdad en un celular hace falta la `lg`, y solo se baja al abrir el zoom.

const ZOOM_ACERCADO = 2;

const zoom = {
  panzoom: null,
  pagina: null,
  abridor: null,
};

function zoomEstaAbierto() {
  return !$("zoom").hidden;
}

function actualizarZoomContador() {
  $("zoom-contador").textContent = `Página ${zoom.pagina} de ${estado.total}`;
  actualizarLimites("zoom-anterior", "zoom-siguiente", zoom.pagina, zoom.pagina);
}

function mostrarPaginaEnZoom(pagina, { cortarCache = false } = {}) {
  if (pagina < 1 || pagina > estado.total) return;
  if (pagina === zoom.pagina && !cortarCache) return;
  zoom.pagina = pagina;
  const img = $("zoom-img");
  const ruta = rutaPagina("lg", zoom.pagina);

  $("zoom-aviso").hidden = true;
  $("zoom-espera").hidden = false;
  img.alt = textoAlternativo(zoom.pagina);
  img.src = cortarCache ? `${ruta}?reintento=${Date.now()}` : ruta;
  zoom.panzoom?.reset({ animate: false });
  actualizarZoomContador();
  actualizarAccionesZoom();
}

function abrirZoom(pagina, abridor = document.activeElement) {
  const capa = $("zoom");
  zoom.abridor = abridor;
  capa.hidden = false;

  if (!zoom.panzoom) {
    zoom.panzoom = window.Panzoom($("zoom-img"), {
      maxScale: 5,
      minScale: 1,
      startScale: 1,
      // Sin `contain`: la pagina es A4 y la pantalla es mas ancha, asi que
      // "outside" exigiria una escala minima de ~2,7 (nunca se veria la
      // pagina entera) e "inside" impediria acercarse. En su lugar se
      // desactiva el arrastre mientras la pagina esta ajustada, que es lo
      // unico que `contain` aportaba aqui.
      disablePan: true,
      cursor: "grab",
    });

    $("zoom-img").addEventListener("panzoomchange", (evento) => {
      const acercada = evento.detail.scale > 1.05;
      zoom.panzoom.setOptions({ disablePan: !acercada });
      $("zoom-ayuda").hidden = !acercada;
      $("zoom-img").style.cursor = acercada ? "grab" : "zoom-in";
    });
  }

  mostrarPaginaEnZoom(pagina);
  $("zoom-cerrar").focus();
}

function cerrarZoom({ saltarAlLibro = true } = {}) {
  const ultima = zoom.pagina;
  $("zoom").hidden = true;
  $("zoom-img").removeAttribute("src");
  zoom.pagina = null;
  // En celular el zoom ES el modo de lectura: si alguien avanza de la 10 a la
  // 35 ahi dentro, la revista tiene que quedarse donde el lector se quedo.
  if (saltarAlLibro && ultima && ultima !== estado.pagina) irA(ultima, { animar: false });
  zoom.abridor?.focus?.();
}

/**
 * Separa el toque/clic que amplía del desliz que pasa la página.
 * Se gobierna con Pointer Events propios (y useMouseEvents: false en StPageFlip)
 * para que las esquinas no volteen al hacer clic y deslizar con ratón o dedo
 * gire la hoja sin depender de la mitad ni del ancho de la página.
 */
function separarToqueDeDesliz(libro, alDeslizar) {
  let gesto = null;
  let suprimirClic = false;

  const limpiarPuntero = () => {
    window.removeEventListener("pointermove", seguir);
    window.removeEventListener("pointerup", soltar);
    window.removeEventListener("pointercancel", cancelar);
    libro.classList.remove("libro--deslizando");
  };

  const seguir = (evento) => {
    if (!gesto || evento.pointerId !== gesto.id) return;
    const dx = evento.clientX - gesto.x;
    const dy = evento.clientY - gesto.y;
    gesto.recorridoMax = Math.max(gesto.recorridoMax, Math.hypot(dx, dy));
    if (gesto.recorridoMax > UMBRAL_DESLIZ_PX && Math.abs(dx) > Math.abs(dy)) {
      libro.classList.add("libro--deslizando");
    }
  };

  const soltar = (evento) => {
    if (!gesto || evento.pointerId !== gesto.id) return;
    const dx = evento.clientX - gesto.x;
    const dy = evento.clientY - gesto.y;
    const recorridoMax = Math.max(gesto.recorridoMax, Math.hypot(dx, dy));
    const yInicio = gesto.y;
    gesto = null;
    limpiarPuntero();

    const accion = clasificarGesto({ dx, dy, recorridoMax });
    if (accion === "toque") return;

    suprimirClic = true;
    if (accion === "siguiente" || accion === "anterior") {
      alDeslizar(accion, yInicio);
    }
  };

  const cancelar = (evento) => {
    if (!gesto || evento.pointerId !== gesto.id) return;
    if (gesto.recorridoMax > UMBRAL_DESLIZ_PX) suprimirClic = true;
    gesto = null;
    limpiarPuntero();
  };

  libro.addEventListener(
    "pointerdown",
    (evento) => {
      if (!evento.isPrimary) return;
      if (evento.pointerType === "mouse" && evento.button !== 0) return;
      if (evento.target instanceof Element && evento.target.closest(".boton--reintentar")) {
        return;
      }
      suprimirClic = false;
      gesto = {
        id: evento.pointerId,
        x: evento.clientX,
        y: evento.clientY,
        recorridoMax: 0,
      };
      window.addEventListener("pointermove", seguir);
      window.addEventListener("pointerup", soltar);
      window.addEventListener("pointercancel", cancelar);
    },
    true,
  );

  // Evita que arrastrar sobre enlaces o imagenes dispare el arrastre nativo.
  libro.addEventListener("dragstart", (evento) => evento.preventDefault());

  // Si el puntero se solto fuera de #libro, el click llega a otro ancestro;
  // limpiar aqui en burbuja asegura que suprimirClic no quede pegado.
  window.addEventListener("click", () => {
    suprimirClic = false;
  });

  return {
    consumirSiFueDesliz(evento) {
      if (evento.detail === 0 && !evento.pointerType) return false;
      if (!suprimirClic) return false;
      suprimirClic = false;
      return true;
    },
  };
}

function conectarZoom() {
  const lienzo = $("zoom-lienzo");
  const img = $("zoom-img");
  const gestoLectura = separarToqueDeDesliz($("libro"), (direccion, yInicio) => {
    const esquina = esquinaDelGesto(yInicio, $("libro").getBoundingClientRect());
    estado.solicitada = null;
    if (direccion === "siguiente") estado.libro.flipNext(esquina);
    else estado.libro.flipPrev(esquina);
  });

  $("ampliar-pagina").addEventListener("click", (evento) =>
    abrirZoom(estado.pagina, evento.currentTarget),
  );
  $("libro").addEventListener("click", (evento) => {
    if (gestoLectura.consumirSiFueDesliz(evento)) {
      evento.preventDefault();
      return;
    }
    if (estado.libro?.getState?.() === "flipping") return;
    const hoja = evento.target.closest(".hoja");
    if (!hoja) return;
    if (evento.target.closest(".boton--reintentar, .hoja__enlace")) return;
    abrirZoom(Number(hoja.dataset.pagina), $("ampliar-pagina"));
  });

  $("zoom-cerrar").addEventListener("click", () => cerrarZoom());
  $("zoom-hacer-test").addEventListener("click", () => {
    cerrarZoom();
    abrirTest().catch((error) => {
      console.error("No se pudo abrir el test:", error);
      avisar("No se pudo abrir el test. Inténtalo de nuevo.");
    });
  });

  // La imagen `lg` pesa 3-4 veces mas que la de hojeo: es la que mas puede
  // tardar o fallar, y sin aviso el zoom se ve como un rectangulo negro mudo.
  img.addEventListener("load", () => {
    $("zoom-espera").hidden = true;
    $("zoom-aviso").hidden = true;
    img.hidden = false;
  });
  img.addEventListener("error", () => {
    $("zoom-espera").hidden = true;
    $("zoom-aviso").hidden = false;
    img.hidden = true;
  });
  $("zoom-reintentar").addEventListener("click", () => {
    img.hidden = false;
    mostrarPaginaEnZoom(zoom.pagina, { cortarCache: true });
  });
  $("zoom-anterior").addEventListener("click", () =>
    mostrarPaginaEnZoom(zoom.pagina - 1),
  );
  $("zoom-siguiente").addEventListener("click", () =>
    mostrarPaginaEnZoom(zoom.pagina + 1),
  );

  const animar = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("zoom-acercar").addEventListener("click", () => zoom.panzoom.zoomIn({ animate: animar() }));
  $("zoom-alejar").addEventListener("click", () => zoom.panzoom.zoomOut({ animate: animar() }));
  $("zoom-ajustar").addEventListener("click", () => zoom.panzoom.reset({ animate: animar() }));
  $("zoom").addEventListener("keydown", atraparFoco);

  // Doble toque / doble clic: alterna ajustada y acercada.
  img.addEventListener("dblclick", (evento) => {
    evento.preventDefault();
    const escala = zoom.panzoom.getScale();
    if (escala > 1.05) zoom.panzoom.reset({ animate: animar() });
    else zoom.panzoom.zoom(ZOOM_ACERCADO, { animate: animar() });
  });

  // Pellizco con dos dedos.
  lienzo.addEventListener("wheel", (evento) => {
    if (!evento.ctrlKey) return;
    zoom.panzoom.zoomWithWheel(evento);
  });

  // Con la imagen ajustada, el gesto horizontal pasa de pagina; con la imagen
  // acercada, panzoom se queda el gesto para arrastrar.
  let inicio = null;
  lienzo.addEventListener(
    "touchstart",
    (evento) => {
      inicio = evento.touches.length === 1 && zoom.panzoom.getScale() <= 1.05
        ? evento.touches[0]
        : null;
    },
    { passive: true },
  );
  lienzo.addEventListener("touchcancel", () => {
    inicio = null;
  });
  lienzo.addEventListener(
    "touchend",
    (evento) => {
      if (!inicio) return;
      const fin = evento.changedTouches[0];
      const dx = fin.clientX - inicio.clientX;
      const dy = fin.clientY - inicio.clientY;
      inicio = null;
      if (zoom.panzoom.getScale() > 1.05) return;

      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
        mostrarPaginaEnZoom(zoom.pagina + (dx < 0 ? 1 : -1));
      }
    },
    { passive: true },
  );
}

// ---- Indice de secciones -------------------------------------------------

const indice = {
  degradado: false,
};

function indiceEstaAbierto() {
  return !$("indice").hidden;
}

function elementosEnfocables(raiz) {
  return [
    ...raiz.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((el) => !el.disabled && !el.hidden && el.offsetParent !== null);
}

function atraparFoco(evento) {
  if (evento.key !== "Tab") return;
  const enfocables = elementosEnfocables(evento.currentTarget);
  const primero = enfocables[0];
  const ultimo = enfocables.at(-1);
  const borde = evento.shiftKey ? primero : ultimo;
  if (!borde || document.activeElement !== borde) return;
  evento.preventDefault();
  (evento.shiftKey ? ultimo : primero).focus();
}

function abrirIndice() {
  $("indice").hidden = false;
  $("abrir-indice").setAttribute("aria-expanded", "true");
  const numero = $("numero-pagina");
  numero.value = "";
  numero.placeholder = String(estado.pagina);
  marcarSeccionActiva();
  $("indice-lista").querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
  elementosEnfocables($("indice"))[0]?.focus();
}

function cerrarIndice() {
  $("indice").hidden = true;
  $("abrir-indice").setAttribute("aria-expanded", "false");
  $("abrir-indice").focus();
}

function marcarSeccionActiva() {
  const actual = seccionDePagina(estado.secciones, estado.pagina);
  for (const boton of document.querySelectorAll(".panel__enlace")) {
    const activa = boton.dataset.seccion === actual?.id;
    boton.classList.toggle("panel__enlace--activa", activa);
    boton.setAttribute("aria-current", activa ? "true" : "false");
  }
}

/**
 * Salta a una pagina desde el indice: deja marca en el historial para que
 * "atras" devuelva al punto de salto, no una pagina atras.
 */
function saltarA(pagina, hash) {
  if (testEstaAbierto()) cerrarTest({ desdeHash: true });
  history.pushState(null, "", hash);
  irA(pagina, { animar: false });
  cerrarIndice();
}

function construirIndice(errores) {
  const lista = $("indice-lista");
  lista.textContent = "";

  if (errores.length > 0) {
    // Los rangos no son de fiar: se ofrece una lista de paginas en vez de
    // saltos que podrian no llevar a ninguna parte.
    indice.degradado = true;
    const aviso = document.createElement("p");
    aviso.className = "panel__aviso";
    aviso.textContent =
      "El índice de secciones no cuadra con la revista, así que aquí van las páginas una a una.";
    lista.before(aviso);

    for (let pagina = 1; pagina <= estado.total; pagina += 1) {
      lista.append(
        itemIndice(`Página ${pagina}`, String(pagina), null, pagina, `#p=${pagina}`),
      );
    }
    return;
  }

  for (const seccion of estado.secciones) {
    const paginas =
      seccion.desde === seccion.hasta
        ? `${seccion.desde}`
        : `${seccion.desde}–${seccion.hasta}`;
    lista.append(
      itemIndice(
        seccion.titulo,
        paginas,
        seccion.id,
        seccion.desde,
        `#s=${seccion.id}`,
      ),
    );
  }
}

function itemIndice(titulo, paginas, id, pagina, hash) {
  const item = document.createElement("li");
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "panel__enlace";
  if (id) boton.dataset.seccion = id;

  const nombre = document.createElement("span");
  nombre.textContent = titulo;

  const rango = document.createElement("span");
  rango.className = "panel__paginas";
  rango.textContent = paginas;

  boton.append(nombre, rango);
  boton.addEventListener("click", () => saltarA(pagina, hash));
  item.append(boton);
  return item;
}

function conectarIndice() {
  $("abrir-indice").addEventListener("click", abrirIndice);
  $("indice-cerrar").addEventListener("click", cerrarIndice);
  $("indice-fondo").addEventListener("click", cerrarIndice);
  $("indice").addEventListener("keydown", atraparFoco);

  const entrada = $("numero-pagina");
  entrada.max = estado.total;
  $("saltar-pagina").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const pagina = entrada.valueAsNumber;
    saltarA(pagina, formatHash({ vista: "revista", pagina }));
  });
}

/** El hash manda: al cargar y cada vez que cambia (boton atras incluido). */
function atenderHash() {
  const destino = parseHash(location.hash, estado.total, estado.secciones);
  if (zoomEstaAbierto()) cerrarZoom({ saltarAlLibro: false });
  if (indiceEstaAbierto()) cerrarIndice();

  if (destino.vista === "test") {
    if (!testEstaAbierto()) abrirTest();
    return;
  }
  if (testEstaAbierto()) cerrarTest({ desdeHash: true });
  if (destino.pagina !== estado.pagina) {
    irA(destino.pagina, { animar: false });
  }
}

/** Mensaje breve al pie de la pantalla. */
function avisar(mensaje) {
  const aviso = $("aviso-copia");
  aviso.textContent = mensaje;
  aviso.hidden = false;
  clearTimeout(avisar.reloj);
  avisar.reloj = setTimeout(() => {
    aviso.hidden = true;
    aviso.textContent = "";
  }, 5000);
}

/** Copia la direccion actual, con su hash, para pegarla donde sea. */
async function copiarEnlace() {
  const aviso = $("aviso-copia");
  const enlace = window.location.href;
  try {
    await navigator.clipboard.writeText(enlace);
    aviso.textContent = "Enlace copiado";
  } catch {
    // Sin permiso de portapapeles: se deja seleccionado para copiar a mano.
    const campo = document.createElement("input");
    campo.value = enlace;
    campo.className = "campo-respaldo";
    aviso.textContent = "Copia el enlace: ";
    aviso.append(campo);
    campo.select();
  }
  aviso.hidden = false;
  clearTimeout(copiarEnlace.reloj);
  copiarEnlace.reloj = setTimeout(() => {
    aviso.hidden = true;
    aviso.textContent = "";
  }, 4000);
}

// ---- Test "¿Que tipo de ANEIAPo eres?" -----------------------------------

const prueba = {
  datos: null,
  indice: 0,
  respuestas: [],
};

function testEstaAbierto() {
  return !$("test").hidden;
}

async function cargarDatosTest() {
  if (!prueba.datos) prueba.datos = await leerJSON("data/test.json");
  return prueba.datos;
}

async function abrirTest() {
  await cargarDatosTest();
  prueba.indice = 0;
  prueba.respuestas = [];

  $("lector").hidden = true;
  $("miniaturas").hidden = true;
  // Si se queda visible encima del test, tocarlo reinicia las respuestas.
  $("acciones-pagina").hidden = true;
  $("hacer-test").hidden = true;
  $("test").hidden = false;

  $("test-titulo").textContent = prueba.datos.titulo;
  $("test-subtitulo").textContent = prueba.datos.subtitulo;

  if (location.hash !== "#test") history.pushState(null, "", "#test");
  pintarPregunta();
}

/**
 * @param {{desdeHash?: boolean}} [opciones] cuando el cierre lo provoca el
 *   boton "atras" del navegador, el hash YA es el correcto: empujar otra
 *   entrada se come la pulsacion siguiente y hay que darle a atras dos veces.
 */
function cerrarTest({ desdeHash = false } = {}) {
  $("test").hidden = true;
  $("lector").hidden = false;
  $("miniaturas").hidden = $("alternar-miniaturas").getAttribute("aria-expanded") !== "true";

  if (!desdeHash) {
    history.pushState(
      null,
      "",
      formatHash({ vista: "revista", pagina: estado.pagina }),
    );
  }
  actualizarAccionesPagina();
  ajustarMedidas();
  const destino = $("hacer-test").hidden ? $("ampliar-pagina") : $("hacer-test");
  destino.focus();
}

function pintarPregunta() {
  const cuerpo = $("test-cuerpo");
  cuerpo.textContent = "";

  if (prueba.indice === 0) {
    const intro = document.createElement("p");
    intro.className = "test__intro";
    intro.textContent = prueba.datos.instrucciones;
    cuerpo.append(intro);
  }

  const pregunta = prueba.datos.preguntas[prueba.indice];
  const total = prueba.datos.preguntas.length;

  const avance = document.createElement("p");
  avance.className = "test__avance";
  avance.setAttribute("role", "status");
  avance.textContent = `${prueba.indice + 1} de ${total}`;

  const barra = document.createElement("div");
  barra.className = "test__barra";
  const relleno = document.createElement("div");
  relleno.className = "test__barra-relleno";
  relleno.style.width = `${((prueba.indice + 1) / total) * 100}%`;
  barra.append(relleno);

  const enunciado = document.createElement("h3");
  enunciado.className = "test__pregunta";
  enunciado.textContent = pregunta.enunciado;

  const lista = document.createElement("ul");
  lista.className = "test__opciones";
  for (const opcion of pregunta.opciones) {
    const item = document.createElement("li");
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "test__opcion";
    boton.dataset.letra = opcion.letra;

    const letra = document.createElement("span");
    letra.className = "test__letra";
    letra.textContent = opcion.letra;

    const texto = document.createElement("span");
    texto.textContent = opcion.texto;

    boton.append(letra, texto);
    boton.addEventListener("click", () => responder(opcion.letra));
    item.append(boton);
    lista.append(item);
  }

  cuerpo.append(avance, barra, enunciado, lista);

  if (prueba.indice > 0) {
    const atras = document.createElement("button");
    atras.type = "button";
    atras.className = "boton boton--secundario";
    atras.textContent = "Pregunta anterior";
    atras.addEventListener("click", () => {
      prueba.indice -= 1;
      prueba.respuestas.pop();
      pintarPregunta();
    });
    cuerpo.append(atras);
  }

  cuerpo.querySelector(".test__opcion")?.focus();
}

function responder(letra) {
  prueba.respuestas[prueba.indice] = letra;
  if (prueba.indice + 1 < prueba.datos.preguntas.length) {
    prueba.indice += 1;
    pintarPregunta();
  } else {
    pintarResultado();
  }
}

function pintarResultado() {
  const cuerpo = $("test-cuerpo");
  cuerpo.textContent = "";

  const ganadoras = perfilesGanadores(puntuar(prueba.respuestas));
  const perfiles = prueba.datos.perfiles.filter((p) =>
    ganadoras.includes(p.letra),
  );

  if (perfiles.length > 1) {
    const empate = document.createElement("p");
    empate.className = "resultado__empate";
    empate.textContent = prueba.datos.notaEmpate;
    cuerpo.append(empate);
  }

  for (const perfil of perfiles) {
    const caja = document.createElement("article");
    caja.className = "resultado";
    caja.style.background = COLORES[perfil.color] ?? COLORES.rosado;

    const etiqueta = document.createElement("p");
    etiqueta.className = "resultado__etiqueta";
    etiqueta.textContent = `Resultado ${perfil.numero}`;

    const titulo = document.createElement("h3");
    titulo.className = "resultado__titulo";
    titulo.textContent = perfil.titulo;

    const frase = document.createElement("p");
    frase.className = "resultado__frase";
    frase.textContent = perfil.frase;

    const descripcion = document.createElement("p");
    descripcion.className = "resultado__descripcion";
    descripcion.textContent = perfil.descripcion;

    caja.append(etiqueta, titulo, frase, descripcion);
    cuerpo.append(caja);
  }

  const cierre = document.createElement("p");
  cierre.className = "resultado__cierre";
  cierre.textContent = prueba.datos.cierre;

  const acciones = document.createElement("div");
  acciones.className = "resultado__acciones";

  const nombreTarjeta = `aneiapo-${perfiles[0].titulo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z]+/g, "-")
    .replace(/^-|-$/g, "")}.png`;

  // La tarjeta se dibuja en cuanto aparece el resultado, no al pulsar.
  // Safari exige que navigator.share() se llame con la activacion del gesto
  // todavia viva, y esperar a `document.fonts.ready` y al codificado del PNG
  // la consume: el usuario de iPhone acabaria con una descarga en vez del
  // menu de Instagram, que es justo lo que esta funcion existe para dar.
  let tarjetaLista = null;
  const tarjetaEnCurso = dibujarTarjeta(document.createElement("canvas"), perfiles[0])
    .then((blob) => {
      tarjetaLista = blob;
      return blob;
    })
    .catch((error) => {
      console.error("No se pudo generar la tarjeta:", error);
      return null;
    });

  const compartir = document.createElement("button");
  compartir.type = "button";
  compartir.className = "boton";
  const rotuloCompartir = "Compartir en historias";
  compartir.textContent = rotuloCompartir;

  const entregar = (resultado) => {
    if (resultado === "descargado") {
      avisar(
        "Imagen descargada. En el celular, mantén presionada la imagen para guardarla.",
      );
    }
    compartir.disabled = false;
    compartir.textContent = rotuloCompartir;
  };

  compartir.addEventListener("click", () => {
    if (tarjetaLista) {
      // Sin `await` por delante: la llamada a share() conserva el gesto.
      compartirTarjeta(tarjetaLista, nombreTarjeta).then(entregar, (error) => {
        console.error("No se pudo compartir la tarjeta:", error);
        avisar("No se pudo compartir la imagen. Inténtalo de nuevo.");
        entregar();
      });
      return;
    }

    // Todavia se esta dibujando: se espera, y si el menu de compartir ya no
    // acepta la llamada, compartirTarjeta cae a la descarga.
    compartir.disabled = true;
    compartir.textContent = "Generando…";
    tarjetaEnCurso.then(async (blob) => {
      if (!blob) {
        avisar("No se pudo generar la imagen. Inténtalo de nuevo.");
        entregar();
        return;
      }
      entregar(await compartirTarjeta(blob, nombreTarjeta));
    });
  });
  acciones.append(compartir);

  const repetir = document.createElement("button");
  repetir.type = "button";
  repetir.className = "boton boton--secundario";
  repetir.textContent = "Repetir el test";
  repetir.addEventListener("click", () => {
    prueba.indice = 0;
    prueba.respuestas = [];
    pintarPregunta();
  });
  acciones.append(repetir);

  cuerpo.append(cierre, acciones);
  cuerpo.querySelector(".resultado__titulo")?.focus?.();
}

function crearBotonEnlace(enlace) {
  const boton = document.createElement("a");
  boton.className = "boton boton--secundario";
  boton.href = enlace.url;
  boton.target = "_blank";
  boton.rel = "noopener noreferrer";
  boton.setAttribute("aria-label", enlace.ariaLabel);
  boton.textContent = enlace.rotulo;

  const flecha = document.createElement("span");
  flecha.setAttribute("aria-hidden", "true");
  flecha.textContent = "↗";
  boton.append(flecha);
  return boton;
}

let claveEnlacesActivos = "";

/** Barra de acciones sobre el lector: boton del test y enlaces de pagina. */
function actualizarAccionesPagina() {
  const barra = $("acciones-pagina");
  const botonTest = $("hacer-test");
  const contenedorEnlaces = $("enlaces-pagina");
  if (!barra || !botonTest || !contenedorEnlaces) return;

  const estabaOculta = barra.hidden;

  if (testEstaAbierto()) {
    barra.hidden = true;
    botonTest.hidden = true;
    if (claveEnlacesActivos !== "") {
      contenedorEnlaces.textContent = "";
      claveEnlacesActivos = "";
    }
    return;
  }

  const visibles = paginasVisibles();
  const mostrarTest = visibles.some(
    (p) => seccionDePagina(estado.secciones, p)?.id === "test",
  );
  const enlaces = enlacesVisibles(visibles);
  const clave = enlaces.map((e) => e.id).join(",");

  if (clave !== claveEnlacesActivos) {
    contenedorEnlaces.textContent = "";
    for (const enlace of enlaces) {
      contenedorEnlaces.append(crearBotonEnlace(enlace));
    }
    claveEnlacesActivos = clave;
  }

  botonTest.hidden = !mostrarTest;
  barra.hidden = !mostrarTest && enlaces.length === 0;

  if (estabaOculta !== barra.hidden) {
    pedirMedida();
  }
}

/** Acciones contextuales dentro de la vista ampliada (zoom). */
function actualizarAccionesZoom() {
  const barra = $("zoom-acciones");
  const botonTest = $("zoom-hacer-test");
  const contenedorEnlaces = $("zoom-enlaces");
  if (!barra || !botonTest || !contenedorEnlaces) return;

  const mostrarTest =
    seccionDePagina(estado.secciones, zoom.pagina)?.id === "test";
  const enlace = enlaceDePagina(zoom.pagina);

  botonTest.hidden = !mostrarTest;
  contenedorEnlaces.textContent = "";
  if (enlace) {
    contenedorEnlaces.append(crearBotonEnlace(enlace));
  }
  barra.hidden = !mostrarTest && !enlace;
}

function conectarControles() {
  $("alternar-miniaturas").addEventListener("click", (evento) => {
    const tira = $("miniaturas");
    tira.hidden = !tira.hidden;
    evento.currentTarget.setAttribute("aria-expanded", String(!tira.hidden));
    marcarMiniatura(estado.pagina);
    pedirMedida();
  });
  $("copiar-enlace").addEventListener("click", copiarEnlace);
  $("hacer-test").addEventListener("click", () => {
    abrirTest().catch((error) => {
      console.error("No se pudo abrir el test:", error);
      avisar("No se pudo abrir el test. Inténtalo de nuevo.");
    });
  });
  $("test-volver").addEventListener("click", cerrarTest);
  $("anterior").addEventListener("click", () => estado.libro.flipPrev());
  $("siguiente").addEventListener("click", () => estado.libro.flipNext());

  document.addEventListener("keydown", (evento) => {
    if (indiceEstaAbierto()) {
      if (evento.key === "Escape") cerrarIndice();
      return;
    }

    const destino = evento.target;
    if (destino instanceof Element && destino.closest("input, textarea")) return;

    // Con el test abierto las flechas no deben mover el libro de atras: eso
    // reescribia el hash a #p=69 en mitad de una pregunta.
    if (testEstaAbierto()) return;

    if (zoomEstaAbierto()) {
      if (evento.shiftKey && evento.key.startsWith("Arrow") && zoom.panzoom.getScale() > 1.05) {
        evento.preventDefault();
        const lienzo = $("zoom-lienzo").getBoundingClientRect();
        const img = $("zoom-img").getBoundingClientRect();
        const escala = zoom.panzoom.getScale();
        const paso = 80;
        const avance = {
          ArrowLeft: [Math.min(paso, Math.max(0, lienzo.left - img.left)), 0],
          ArrowRight: [-Math.min(paso, Math.max(0, img.right - lienzo.right)), 0],
          ArrowUp: [0, Math.min(paso, Math.max(0, lienzo.top - img.top))],
          ArrowDown: [0, -Math.min(paso, Math.max(0, img.bottom - lienzo.bottom))],
        }[evento.key];
        if (avance) zoom.panzoom.pan(avance[0] / escala, avance[1] / escala, { relative: true });
        return;
      }
      if (evento.key === "Escape") cerrarZoom();
      if (evento.key === "ArrowLeft") mostrarPaginaEnZoom(zoom.pagina - 1);
      if (evento.key === "ArrowRight") mostrarPaginaEnZoom(zoom.pagina + 1);
      return;
    }

    if (evento.key === "ArrowLeft") estado.libro.flipPrev();
    if (evento.key === "ArrowRight") estado.libro.flipNext();
  });

  // Rueda horizontal (trackpad): pasar de pagina.
  let ruedaOcupada = false;
  $("libro").addEventListener(
    "wheel",
    (evento) => {
      if (Math.abs(evento.deltaX) <= Math.abs(evento.deltaY)) return;
      if (ruedaOcupada) return;
      ruedaOcupada = true;
      setTimeout(() => {
        ruedaOcupada = false;
      }, 400);
      if (evento.deltaX > 0) estado.libro.flipNext();
      else estado.libro.flipPrev();
    },
    { passive: true },
  );

  window.addEventListener("resize", pedirMedida);
  window.addEventListener("orientationchange", pedirMedida);

  if (typeof ResizeObserver !== "undefined") {
    let ultimoAncho = 0;
    let ultimoAlto = 0;
    const observador = new ResizeObserver((entradas) => {
      const { width, height } = entradas[0].contentRect;
      if (Math.abs(width - ultimoAncho) < 2 && Math.abs(height - ultimoAlto) < 2) {
        return;
      }
      ultimoAncho = width;
      ultimoAlto = height;
      pedirMedida();
    });
    observador.observe($("lector"));
  }
}

function montarLibro() {
  const contenedor = $("libro");
  const libro = new window.St.PageFlip(contenedor, {
    width: BASE_ANCHO,
    height: BASE_ALTO,
    size: "stretch",
    minWidth: 1,
    maxWidth: 820,
    minHeight: 1,
    maxHeight: 1160,
    showCover: true,
    usePortrait: true,
    autoSize: true,
    flippingTime: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? VOLTEO_MS_SIN_MOVIMIENTO
      : VOLTEO_MS,
    maxShadowOpacity: 0.3,
    mobileScrollSupport: true,
    // Los gestos propios gobiernan el clic y el desliz: asi las esquinas no
    // voltean al hacer clic ni se rompe flipPrev() en modo de una pagina.
    useMouseEvents: false,
    showPageCorners: false,
    disableFlipByClick: false,
    swipeDistance: UMBRAL_DESLIZ_PX,
  });

  const hojas = [];
  for (let pagina = 1; pagina <= estado.total; pagina += 1) {
    hojas.push(crearHoja(pagina));
  }
  libro.loadFromHTML(hojas);

  libro.on("flip", (evento) => alCambiarPagina(evento.data + 1));
  for (const control of ["anterior", "siguiente"]) {
    $(control).addEventListener("click", () => {
      estado.solicitada = null;
    });
  }
  libro.on("changeOrientation", pedirMedida);

  return libro;
}

async function iniciar() {
  try {
    // Solo paginas.json es imprescindible. secciones.json es opcional por
    // diseno —el indice ya sabe degradarse— y ademas es el archivo que el
    // README invita a editar a la proxima junta: un error de edicion ahi no
    // puede dejar la revista entera sin abrir.
    const manifiesto = await leerJSON("data/paginas.json");
    estado.total = manifiesto.total;

    let secciones = [];
    let errores = [];
    try {
      secciones = await leerJSON("data/secciones.json");
      errores = validarSecciones(secciones, estado.total);
    } catch (error) {
      console.warn("No se pudo leer data/secciones.json:", error);
      errores = ["No se pudo leer el archivo de secciones."];
      secciones = [];
    }
    estado.secciones = secciones;
    if (errores.length > 0) {
      console.warn("data/secciones.json tiene problemas:", errores);
    }

    $("cargando").hidden = true;
    $("lector").hidden = false;

    estado.libro = montarLibro();
    construirMiniaturas();
    conectarControles();
    conectarZoom();
    construirIndice(errores);
    conectarIndice();
    window.addEventListener("hashchange", atenderHash);

    // La pagina inicial se fija ANTES de medir: ajustarMedidas() la conserva.
    const inicial = parseHash(location.hash, estado.total, secciones);
    estado.pagina = inicial.pagina;
    estado.hoja = inicial.pagina;
    estado.solicitada = inicial.pagina;
    if (inicial.pagina !== 1) {
      estado.libro.turnToPage(inicial.pagina - 1);
    }
    ajustarMedidas();
    alCambiarPagina(estado.hoja);

    if (inicial.vista === "test") await abrirTest();

    // Para la verificacion manual desde la consola del navegador.
    window.__revista = {
      irA,
      abrirZoom,
      cerrarZoom,
      zoomAbierto: zoomEstaAbierto,
      paginaEnZoom: () => zoom.pagina,
      escalaZoom: () => zoom.panzoom?.getScale() ?? 1,
      abrirIndice,
      cerrarIndice,
      abrirTest,
      cerrarTest,
      testAbierto: testEstaAbierto,
      tarjetaDe: async (letra) => {
        const datos = await cargarDatosTest();
        const perfil = datos.perfiles.find((p) => p.letra === letra);
        return dibujarTarjeta(document.createElement("canvas"), perfil);
      },
      responderTest: (letras) => {
        for (const letra of letras) responder(letra);
      },
      indiceAbierto: indiceEstaAbierto,
      paginaActual: () => estado.pagina,
      hojaActual: () => estado.hoja,
      visibles: () => paginasVisibles(),
      total: () => estado.total,
      orientacion: () => estado.libro.getOrientation(),
    };
  } catch (error) {
    console.error("No se pudo abrir la revista:", error);
    $("cargando").hidden = true;
    $("lector").hidden = true;
    $("miniaturas").hidden = true;
    $("acciones-pagina").hidden = true;
    $("abrir-indice").hidden = true;
    $("fallo-total").hidden = false;
  }
}

// El ancho de corte vive tambien en CSS; aqui solo documenta la intencion.
export { ANCHO_DOBLE_PAGINA };

iniciar();
