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
