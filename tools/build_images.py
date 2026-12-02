"""Genera las imagenes del sitio de la Revista Capitular "Tejidos" 2026.

Renderiza cada pagina del PDF a WebP en tres tamanos, construye la tarjeta de
vista previa para compartir, escribe el manifiesto que lee el sitio y copia el
PDF para la descarga.

El script es re-ejecutable: volver a correrlo sobre el mismo PDF produce el
mismo resultado. Si llega una edicion corregida de la revista, se corre otra vez
con --pdf apuntando al archivo nuevo.

    python tools/build_images.py
    python tools/build_images.py --pdf ../Inputs/Revista.pdf --calidad 78

PyMuPDF no sabe escribir WebP, asi que se renderiza a Pixmap y Pillow guarda.
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path

import pymupdf
from PIL import Image

# Anchos en pixeles. thumb: tira de miniaturas. sm: vista normal de hojeo.
# lg: zoom a pantalla completa.
TAMANOS: dict[str, int] = {"thumb": 160, "sm": 760, "lg": 1600}

CALIDAD_POR_DEFECTO = 82

# Tarjeta de vista previa al compartir (Open Graph).
OG_ANCHO, OG_ALTO = 1200, 630

NOMBRE_PDF_PUBLICO = "Revista-Tejidos-2026.pdf"

# 72 puntos PostScript por pulgada: asi se convierte un ancho en px a un DPI.
PUNTOS_POR_PULGADA = 72.0


def render_pagina(doc: pymupdf.Document, indice: int, ancho_px: int) -> Image.Image:
    """Renderiza una pagina a una imagen de `ancho_px` de ancho.

    El DPI se deriva del ancho pedido y del ancho real de la pagina, de modo que
    sirve igual si una edicion futura cambia el tamano del papel.
    """
    pagina = doc[indice]
    dpi = ancho_px * PUNTOS_POR_PULGADA / pagina.rect.width
    pixmap = pagina.get_pixmap(dpi=round(dpi), alpha=False)
    img = Image.frombytes("RGB", (pixmap.width, pixmap.height), pixmap.samples)
    if img.width != ancho_px:
        # El redondeo del DPI puede desviar un pixel; se ajusta al ancho exacto.
        alto = round(img.height * ancho_px / img.width)
        img = img.resize((ancho_px, alto), Image.LANCZOS)
    return img


def guardar_webp(img: Image.Image, ruta: Path, calidad: int = CALIDAD_POR_DEFECTO) -> int:
    """Guarda la imagen como WebP y devuelve los bytes escritos."""
    ruta.parent.mkdir(parents=True, exist_ok=True)
    img.save(ruta, format="WEBP", quality=calidad, method=6)
    return ruta.stat().st_size


def tarjeta_og(doc: pymupdf.Document, destino: Path) -> Path:
    """Construye la tarjeta de vista previa de 1200 x 630 con la portada.

    La portada es vertical y la tarjeta horizontal, asi que la pagina se ajusta
    de alto y se centra sobre blanco, sin recortarla ni deformarla.
    """
    portada = render_pagina(doc, 0, TAMANOS["lg"])
    escala = OG_ALTO / portada.height
    ajustada = portada.resize(
        (max(1, round(portada.width * escala)), OG_ALTO), Image.LANCZOS
    )
    lienzo = Image.new("RGB", (OG_ANCHO, OG_ALTO), "white")
    lienzo.paste(ajustada, ((OG_ANCHO - ajustada.width) // 2, 0))
    destino.parent.mkdir(parents=True, exist_ok=True)
    lienzo.save(destino, format="PNG", optimize=True)
    return destino


def escribir_manifiesto(destino: Path, total: int, tamanos: dict[str, int]) -> Path:
    """Escribe data/paginas.json, que el sitio lee para saber cuantas paginas hay."""
    ruta = destino / "data" / "paginas.json"
    ruta.parent.mkdir(parents=True, exist_ok=True)
    ruta.write_text(
        json.dumps({"total": total, "tamanos": tamanos}, indent=2) + "\n",
        encoding="utf-8",
    )
    return ruta


def construir(
    pdf: Path,
    destino: Path,
    tamanos: dict[str, int] = TAMANOS,
    calidad: int = CALIDAD_POR_DEFECTO,
) -> dict:
    """Genera imagenes, tarjeta OG, manifiesto y copia del PDF.

    Devuelve un resumen con el total de paginas y los bytes por tamano.
    """
    pdf, destino = Path(pdf), Path(destino)
    doc = pymupdf.open(pdf)
    try:
        total = doc.page_count
        bytes_por_tamano = {nombre: 0 for nombre in tamanos}
        for indice in range(total):
            for nombre, ancho in tamanos.items():
                img = render_pagina(doc, indice, ancho)
                ruta = destino / "assets" / "img" / nombre / f"p{indice + 1:02d}.webp"
                bytes_por_tamano[nombre] += guardar_webp(img, ruta, calidad)
        tarjeta_og(doc, destino / "assets" / "og" / "portada-og.png")
    finally:
        doc.close()

    escribir_manifiesto(destino, total, tamanos)

    copia = destino / NOMBRE_PDF_PUBLICO
    if copia.resolve() != pdf.resolve():
        shutil.copyfile(pdf, copia)

    return {"total": total, "bytes_por_tamano": bytes_por_tamano}


def main(argv: list[str] | None = None) -> int:
    raiz = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument(
        "--pdf",
        type=Path,
        default=raiz.parent / "Inputs" / "Revista.pdf",
        help="PDF de la revista (por defecto ../Inputs/Revista.pdf)",
    )
    parser.add_argument(
        "--destino",
        type=Path,
        default=raiz,
        help="raiz del sitio donde se escriben las imagenes",
    )
    parser.add_argument(
        "--calidad",
        type=int,
        default=CALIDAD_POR_DEFECTO,
        help=f"calidad WebP 1-100 (por defecto {CALIDAD_POR_DEFECTO})",
    )
    args = parser.parse_args(argv)

    if not args.pdf.exists():
        print(f"No encuentro el PDF: {args.pdf}", file=sys.stderr)
        return 1

    resumen = construir(args.pdf, args.destino, TAMANOS, args.calidad)
    print(f"{resumen['total']} paginas generadas desde {args.pdf.name}")
    for nombre, total_bytes in resumen["bytes_por_tamano"].items():
        print(f"  {nombre:>5}: {total_bytes / 1_048_576:6.2f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
