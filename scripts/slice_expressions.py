"""Recorta o kit de expressões (grade 10x5) em PNGs com fundo transparente.

Uso: python3 scripts/slice_expressions.py [inputs/kit_expressoes.webp]
Saída: public/expressions/eNN_<nome>.png (512x512, pele removida -> só os traços do rosto)
       src/rostos/expressoes.json (catálogo consumido pelo código Remotion/Three.js)
"""
import json
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "inputs", "kit_expressoes.webp")
OUT = os.path.join(ROOT, "public", "expressions")
CATALOG = os.path.join(ROOT, "src", "rostos", "expressoes.json")
SIZE = 512

NAMES = [
    "neutro", "sorriso_leve", "sorriso", "feliz", "rindo", "alegre", "contente", "sereno", "meia_piscada", "convencido",
    "surpreso", "espantado", "preocupado", "assustado", "nervoso", "triste_leve", "aflito", "desconfortavel", "serio", "desconfiado",
    "bravo", "irritado", "furioso", "raiva", "contrariado", "entediado", "cansado", "indiferente", "serio_bravo", "bravo_contido",
    "pensativo", "duvida", "sarcastico", "piscada", "lingua_piscada", "lingua", "apaixonado", "beijo_coracao", "beijo", "envergonhado",
    "choroso", "chorando", "emocionado", "triste", "suando", "exausto", "sonolento", "nocauteado", "tonto", "inexpressivo",
]


def segments(profile, min_len=40):
    on = profile > profile.max() * 0.15
    segs, start = [], None
    for i, v in enumerate(on):
        if v and start is None:
            start = i
        if not v and start is not None:
            if i - start >= min_len:
                segs.append((start, i))
            start = None
    if start is not None:
        segs.append((start, len(on)))
    return segs


def main():
    img = np.asarray(Image.open(SRC).convert("RGB")).astype(np.float32)
    mask = img.mean(axis=2) > 60
    rows = segments(mask.sum(axis=1))
    assert len(rows) == 5, rows
    os.makedirs(OUT, exist_ok=True)
    k = 0
    catalog = []
    for r0, r1 in rows:
        cols = segments(mask[r0:r1].sum(axis=0))
        assert len(cols) == 10, cols
        for c0, c1 in cols:
            cy, cx = (r0 + r1) / 2, (c0 + c1) / 2
            rad = max(r1 - r0, c1 - c0) / 2
            crop = img[int(cy - rad):int(cy + rad), int(cx - rad):int(cx + rad)]
            h, w, _ = crop.shape
            # Cor da pele: mediana de uma faixa da testa
            skin = np.median(crop[int(h * 0.12):int(h * 0.22), int(w * 0.35):int(w * 0.65)].reshape(-1, 3), axis=0)
            dist = np.linalg.norm(crop - skin, axis=2)
            alpha = np.clip((dist - 14) / 40, 0, 1)
            yy, xx = np.mgrid[0:h, 0:w]
            inside = ((yy - h / 2) ** 2 + (xx - w / 2) ** 2) < (min(h, w) / 2 * 0.90) ** 2
            alpha *= inside
            rgba = np.dstack([crop, alpha * 255]).astype(np.uint8)
            name = f"e{k + 1:02d}_{NAMES[k]}.png"
            Image.fromarray(rgba, "RGBA").resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(OUT, name))
            catalog.append({"id": f"e{k + 1:02d}", "nome": NAMES[k], "arquivo": f"expressions/{name}"})
            k += 1
    os.makedirs(os.path.dirname(CATALOG), exist_ok=True)
    with open(CATALOG, "w", encoding="utf-8") as f:
        json.dump(catalog, f, ensure_ascii=False, indent=1)
    print("expressões:", k)


if __name__ == "__main__":
    main()
