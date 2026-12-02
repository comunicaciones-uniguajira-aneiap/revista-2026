# Revista Capitular "Tejidos" 2026 — Capítulo ANEIAP UNIGUAJIRA

Sitio web donde se hojea la Revista Capitular 2026. Es un sitio **estático**: no
hay servidor ni base de datos. Para publicar un cambio basta editar un archivo y
subirlo.

## Ver el sitio en tu computador

```
python -m http.server 8000
```

Luego abre <http://localhost:8000>.

## Tipografías

Las tres tipografías del manual (UG-GC-M-01, pág. 16) con sus archivos
autoalojados en `assets/fonts/`:

| Uso | Tipografía | Archivo | Origen y licencia |
|---|---|---|---|
| Subtítulos, datos, botones | League Spartan 700–800 | `LeagueSpartan-700-800.woff2` | Google Fonts, subconjunto latin. SIL Open Font License 1.1 |
| Texto corrido | Barlow 400 | `Barlow-400.woff2` | Google Fonts, subconjunto latin. SIL Open Font License 1.1 |
| Texto corrido en negrilla | Barlow 700 | `Barlow-700.woff2` | Google Fonts, subconjunto latin. SIL Open Font License 1.1 |
| Titulares | **Peace Sans — no incluida** | — | El archivo del MIC viene incrustado en el PDF como subconjunto y no sirve para web. Mientras no llegue el archivo original con licencia que cubra uso como *webfont*, los titulares usan League Spartan 800 |

Para añadir Peace Sans: copiar el `.woff2` a `assets/fonts/`, añadir su
`@font-face` en `assets/css/revista.css` y anotar aquí su licencia. La variable
`--fuente-titulos` ya la prefiere, así que no hay que tocar nada más.

## Dónde está la URL del sitio

En `assets/js/config.js`, constante `SITE_URL`. Es el único lugar donde aparece.

## Librerías de terceros

Guardadas dentro del repositorio, no se cargan desde ningún CDN: así el sitio
no depende de un servicio ajeno dentro de cinco años.

| Librería | Versión | Archivo | Licencia |
|---|---|---|---|
| StPageFlip (`page-flip`) | 2.0.7 | `assets/js/vendor/page-flip.browser.js` | MIT |
| Panzoom (`@panzoom/panzoom`) | 4.6.2 | `assets/js/vendor/panzoom.min.js` | MIT |

Para actualizar una: descargar la versión nueva encima del archivo, probar el
hojeo en computador y en celular, y anotar aquí la versión.

## Archivos provisionales — reemplazar cuando lleguen los oficiales

| Archivo | Qué falta |
|---|---|
| `assets/brand/kanaa-antajirasu.svg` | Figura oficial del kanaa **Antajirasu** (MIC pág. 20, archivo `trama`). El dibujo actual es geométrico propio. |
| `assets/brand/kanaa-siwottouya.svg` | Figura oficial del kanaa **Siwottouya** (MIC pág. 20, archivo `cadena-rombos`). |
| `assets/brand/kanaa-zigzag.svg` | Cenefa en **zigzag** oficial (MIC pág. 21). |
| `assets/brand/logo-aneiap.svg` | **No existe todavía.** Logo de ANEIAP, de la carpeta MIC CAPITULAR. |
| `assets/brand/logo-capitular.svg` | **No existe todavía.** Logo del Capítulo, de la carpeta MIC CAPITULAR. |

Los tres kanaas llevan un comentario `PROVISIONAL` dentro del propio SVG. Para
cambiarlos basta sobrescribir el archivo conservando el nombre y el `viewBox`;
no hay que tocar el CSS.

El bloque de logos está reservado en `index.html` con el comentario
`<!-- LOGOS: pendiente archivos oficiales -->` y ya ocupa los 120 px de alto
mínimos que exige el manual (pág. 10), para que al llegar los archivos no haya
que recolocar nada. Reglas al montarlos (MIC pág. 25): ANEIAP primero y el
capitular segundo, los dos a la misma altura, con una separación y un margen
iguales al ancho de la «A» de ANEIAP, sobre forma blanca.

## Reglas de marca que el código ya cumple

- Un solo color de tejido por vista: azul mar `#13B0BE`.
- Trama al 15 % de opacidad (el manual permite 15–25 %), cenefa en un solo
  borde al 100 %.
- Ninguna figura estirada: se repiten con `background-repeat`, nunca se escalan
  de forma no uniforme.
- Todo el texto cumple el contraste de la pág. 15 del manual. Las medidas
  coinciden con las publicadas allí: negro sobre blanco 21:1, sobre amarillo
  desierto 10,6:1, sobre verde esperanza 8,3:1, sobre azul mar 8:1, sobre
  rosado flamenco 6,3:1 y sobre verde primavera 5,5:1; blanco sobre rosado
  flamenco 3,3:1, solo en rótulos en negrilla.
- Ni azul rey `#0D62AE` ni azul noche `#0B1D49` aparecen en ninguna regla.
