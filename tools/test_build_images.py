"""Pruebas del generador de imagenes de la revista.

Usan un PDF sintetico A4 de 3 paginas, no la revista real: deben ser rapidas.
"""

import json
import sys
from pathlib import Path

import pymupdf
import pytest
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))

from build_images import (  # noqa: E402
    TAMANOS,
    construir,
    escribir_manifiesto,
    guardar_webp,
    render_pagina,
    tarjeta_og,
)

A4_ANCHO_PT = 595.28
A4_ALTO_PT = 841.89


@pytest.fixture
def pdf_falso(tmp_path):
    """Un PDF A4 vertical de tres paginas con texto, como la revista."""
    doc = pymupdf.open()
    for n in range(3):
        pagina = doc.new_page(width=A4_ANCHO_PT, height=A4_ALTO_PT)
        pagina.insert_text((72, 144), f"Pagina {n + 1}", fontsize=48)
    ruta = tmp_path / "falsa.pdf"
    doc.save(ruta)
    doc.close()
    return ruta


def test_render_pagina_respeta_el_ancho_y_la_proporcion_a4(pdf_falso):
    img = render_pagina(pymupdf.open(pdf_falso), 0, 760)
    assert img.width == 760
    assert abs(img.height / img.width - A4_ALTO_PT / A4_ANCHO_PT) < 0.01


def test_guardar_webp_escribe_un_webp_legible(tmp_path, pdf_falso):
    img = render_pagina(pymupdf.open(pdf_falso), 0, 160)
    n = guardar_webp(img, tmp_path / "p01.webp")
    assert n > 0
    assert Image.open(tmp_path / "p01.webp").format == "WEBP"


def test_construir_genera_los_tres_tamanos_de_cada_pagina(tmp_path, pdf_falso):
    construir(pdf_falso, tmp_path)
    for tamano in ("thumb", "sm", "lg"):
        nombres = sorted(p.name for p in (tmp_path / "assets/img" / tamano).iterdir())
        assert nombres == ["p01.webp", "p02.webp", "p03.webp"]


def test_construir_numera_con_dos_digitos_desde_01(tmp_path, pdf_falso):
    construir(pdf_falso, tmp_path)
    assert (tmp_path / "assets/img/sm/p01.webp").exists()


def test_manifiesto_declara_el_total_real_de_paginas(tmp_path, pdf_falso):
    construir(pdf_falso, tmp_path)
    assert json.loads((tmp_path / "data/paginas.json").read_text())["total"] == 3


def test_manifiesto_declara_los_anchos_de_los_tres_tamanos(tmp_path):
    ruta = escribir_manifiesto(tmp_path, 73, TAMANOS)
    assert json.loads(ruta.read_text())["tamanos"] == {
        "thumb": 160,
        "sm": 760,
        "lg": 1600,
    }


def test_tarjeta_og_mide_1200x630(tmp_path, pdf_falso):
    ruta = tarjeta_og(pymupdf.open(pdf_falso), tmp_path / "og.png")
    assert Image.open(ruta).size == (1200, 630)


def test_construir_copia_el_pdf_para_descarga(tmp_path, pdf_falso):
    construir(pdf_falso, tmp_path)
    copia = tmp_path / "Revista-Tejidos-2026.pdf"
    assert copia.exists()
    assert pymupdf.open(copia).page_count == 3


def test_construir_es_idempotente(tmp_path, pdf_falso):
    assert construir(pdf_falso, tmp_path) == construir(pdf_falso, tmp_path)
