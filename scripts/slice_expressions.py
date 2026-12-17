"""Recorta o kit de expressões (grade 10x5) em PNGs com fundo transparente.

Uso: python3 scripts/slice_expressions.py [inputs/kit_expressoes.webp]
Saída: public/expressions/eNN_<nome>.png (512x512, pele removida -> só os traços do rosto)
       src/rostos/expressoes.json (catálogo consumido pelo código Remotion/Three.js)
"""
import json
import os
import sys

import numpy as np
from scipy import ndimage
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
            # Amplia ANTES de recortar a pele (bicúbico: sem o anel claro do Lanczos) e calcula o alpha
            # já em 512 px: bordas suaves de verdade, sem serrilhado.
            crop = np.asarray(Image.fromarray(crop.astype(np.uint8)).resize((SIZE, SIZE), Image.BICUBIC)).astype(np.float32)
            h, w, _ = crop.shape
            # Cor da pele: mediana de uma faixa da testa
            skin = np.median(crop[int(h * 0.12):int(h * 0.22), int(w * 0.35):int(w * 0.65)].reshape(-1, 3), axis=0)
            dist = np.linalg.norm(crop - skin, axis=2)
            alpha = np.clip((dist - 18) / 70, 0, 1)
            yy, xx = np.mgrid[0:h, 0:w]
            inside = ((yy - h / 2) ** 2 + (xx - w / 2) ** 2) < (min(h, w) / 2 * 0.90) ** 2
            alpha *= inside
            # Contorno claro do kit (halo branco em volta dos traços): pixels claros e pouco saturados
            # ligados à pele "de fora" saem. Brancos internos (olhos, dentes) ficam: estão cercados de traço escuro.
            lum = crop.mean(axis=2)
            escuro = lum < skin.mean() - 25
            regioes, _ = ndimage.label(~escuro)
            fora = regioes == regioes[int(h * 0.17), int(w * 0.5)]
            claro = (lum > skin.mean() + 4) & ((crop.max(axis=2) - crop.min(axis=2)) < 70)
            # só o que é FINO (contorno); áreas brancas grossas (branco do olho) sobrevivem à abertura
            claro_fora = fora & claro
            grosso = ndimage.binary_dilation(ndimage.binary_opening(claro_fora, iterations=4), iterations=2) & claro_fora
            halo = ndimage.binary_dilation(claro_fora & ~grosso, iterations=1) & fora & ~grosso
            alpha = np.where(halo, 0, alpha)
            alpha = ndimage.gaussian_filter(alpha, 0.6)  # borda limpa e macia
            # Descontamina: tira a mistura com a pele da borda (C = a*F + (1-a)*pele → F).
            # Sem isso a borda semitransparente carrega pele clara e vira halo.
            a = np.maximum(alpha, 1e-3)[..., None]
            cor = np.clip((crop - (1 - a) * skin) / a, 0, 255)
            cor = np.where(alpha[..., None] > 0, cor, skin)
            rgba = np.dstack([cor, alpha * 255]).astype(np.uint8)
            name = f"e{k + 1:02d}_{NAMES[k]}.png"
            Image.fromarray(rgba, "RGBA").save(os.path.join(OUT, name))
            catalog.append({"id": f"e{k + 1:02d}", "nome": NAMES[k], "arquivo": f"expressions/{name}"})
            k += 1
    os.makedirs(os.path.dirname(CATALOG), exist_ok=True)
    with open(CATALOG, "w", encoding="utf-8") as f:
        json.dump(catalog, f, ensure_ascii=False, indent=1)
    print("expressões:", k)


if __name__ == "__main__":
    main()
