# Revista Capitular "Tejidos" 2026 — Capítulo ANEIAP UNIGUAJIRA

Sitio web donde se hojea la Revista Capitular 2026. Es un sitio **estático**: no
hay servidor ni base de datos. Para publicar un cambio basta editar un archivo y
subirlo.

**Dirección del sitio:**
<https://comunicaciones-uniguajira-aneiap.github.io/revista-2026/>

> **Antes de compartir el enlace:** falta subirlo a GitHub y activar Pages.
> Ve a [Publicar por primera vez](#publicar-por-primera-vez).

## Qué hay en cada carpeta

| Carpeta o archivo | Qué es |
|---|---|
| `index.html` | La página. Aquí están el texto de la interfaz y las etiquetas de vista previa. |
| `assets/img/` | Las 73 páginas de la revista en tres tamaños. **Generadas**, no se editan a mano. |
| `assets/css/revista.css` | Colores, tipografías y maquetación. |
| `assets/js/` | El código. `app.js` es el que mueve la página; los demás son piezas sueltas. |
| `assets/brand/` | Logos y figuras del tejido wayuu. |
| `data/secciones.json` | Las secciones del índice y en qué páginas empieza y termina cada una. |
| `data/test.json` | Las preguntas y los resultados del test de personalidad. |
| `Revista-Tejidos-2026.pdf` | La revista completa, para descargar. |
| `tools/` | El generador de imágenes. Solo se usa si cambia el PDF. |
| `tests/` | Pruebas automáticas. No afectan al sitio publicado. |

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

## Cambiar un texto de la interfaz

Los textos que no salen de la revista (botones, títulos, avisos) están en
`index.html` y en `assets/js/app.js`. Las preguntas y los resultados del test
están en `data/test.json`, que se puede editar sin tocar código.

## Si llega una edición corregida de la revista

Las imágenes se generan del PDF con un script. Una sola vez hay que instalar
lo que necesita:

```
pip install -r tools/requirements.txt
```

Y cada vez que cambie el PDF:

```
python tools/build_images.py --pdf ruta/al/Revista.pdf
```

El script vuelve a crear las 73 páginas en los tres tamaños, la imagen de
vista previa y la copia del PDF para descargar, y actualiza
`data/paginas.json`. Se puede correr las veces que haga falta: siempre da el
mismo resultado.

**Si cambia el número de páginas**, hay que revisar `data/secciones.json` a
mano: los números `desde` y `hasta` de cada sección tienen que seguir
cuadrando. `data/paginas.json` se actualiza solo. Para comprobar que quedó
bien:

```
node --test "tests/*.test.js"
```

Si alguna sección no cuadra, la prueba falla y además el sitio lo avisa: el
índice se degrada a una lista de páginas en vez de llevar a sitios
equivocados.

## Publicar por primera vez

1. Entra a GitHub con la cuenta **del capítulo** (no una personal: el sitio
   tiene que poder pasar a la junta siguiente).
2. Crea un repositorio llamado `revista-2026`, público.
3. Sube esta carpeta:

   ```
   git remote add origin https://github.com/comunicaciones-uniguajira-aneiap/revista-2026.git
   git push -u origin main
   ```

4. En el repositorio, entra en **Settings → Pages** y elige la rama `main` y
   la carpeta raíz (`/`).
5. GitHub te dará una dirección como
   `https://comunicaciones-uniguajira-aneiap.github.io/revista-2026/`.
6. Comprueba que al pegar el enlace en WhatsApp aparece la tarjeta con la
   portada.

Las etiquetas `og:url` y `og:image` de `index.html` ya apuntan a esa
dirección. Son el **único** sitio del proyecto donde está escrita a mano, y
hacen falta porque WhatsApp y Facebook no ejecutan JavaScript: sin ellas, al
pegar el enlace no sale la portada. **Si algún día el sitio se mueve, hay que
cambiarlas ahí** — y ten en cuenta que todos los enlaces que ya estén
circulando dejarán de funcionar.

## Si alguna vez mueves el sitio

La dirección está escrita a mano en **tres** sitios. Si cambia la cuenta, el
nombre del repositorio o se añade un dominio propio, hay que tocar los tres:

| Archivo | Qué cambiar |
|---|---|
| `index.html` | `og:url` |
| `index.html` | `og:image` |
| `404.html` | la constante `BASE` y el enlace «Abre la revista» |

Después corre `node --test "tests/*.test.js"`: hay pruebas que comprueban que
los tres coinciden y que ninguno quedó apuntando a `localhost`.

## Publicar un cambio

```
git add -A
git commit -m "describe el cambio"
git push
```

GitHub Pages lo publica solo en un minuto o dos.

## Por qué el sitio no aparece en Google

A propósito. La revista lleva nombres y fotos de asociados, y que queden
indexados es prácticamente irreversible. El sitio se abre con el enlace, pero
`robots.txt` y la etiqueta `noindex` de `index.html` piden a los buscadores que
no lo listen. Las vistas previas al compartir siguen funcionando.

Si algún día la junta decide que sí quiere que aparezca en buscadores: borra
`robots.txt` y la línea `<meta name="robots" content="noindex, nofollow" />`.
Piénsalo despacio, porque al revés ya no hay vuelta atrás real.

**Una advertencia sobre `robots.txt`:** los buscadores solo leen ese archivo en
la raíz del dominio, es decir en
`https://comunicaciones-uniguajira-aneiap.github.io/robots.txt`, no en el de
esta carpeta. Como la revista vive en un subdirectorio, **el `robots.txt` de
aquí no hace nada**. Lo que sí funciona, y es el control más fuerte de los dos,
es la etiqueta `<meta name="robots" content="noindex, nofollow" />` de
`index.html`: esa no se toca.

Si quieres también el `robots.txt`, hay que crear un repositorio aparte llamado
`comunicaciones-uniguajira-aneiap.github.io` con un `robots.txt` en su raíz que
diga `Disallow: /revista-2026/`. No es imprescindible.

## Pasar el repositorio a la junta siguiente

En **Settings → General → Transfer ownership**, o añadiendo a la nueva junta
como administradores en **Settings → Collaborators**. El sitio no se mueve y
la dirección no cambia.

## Pruebas

```
node --test "tests/*.test.js"    # rutas, secciones, test de personalidad, tarjeta
python -m pytest tools/          # generador de imágenes
```

No hacen falta para publicar, pero si vas a cambiar código, córrelas antes y
después.
