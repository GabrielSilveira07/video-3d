"""Gera a biblioteca de assets low poly (energia elétrica) e exporta .blend e .glb.

Uso: python3 scripts/build_assets.py
Saída: blender/<nome>.blend (fonte editável) e public/models/<nome>.glb (runtime Three.js/Remotion)
"""
import math
import os

import bpy

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLEND_DIR = os.path.join(ROOT, "blender")          # fontes editáveis
GLB_DIR = os.path.join(ROOT, "public", "models")   # consumido pelo Remotion (staticFile)

# Paleta neutra (preto, cinza, bege, azul marinho, oliva). Trocar aqui se houver manual de marca.
PALETTE = {
    "concreto": (0.62, 0.62, 0.60, 1.0),
    "aco": (0.32, 0.34, 0.36, 1.0),
    "bege": (0.86, 0.82, 0.72, 1.0),
    "marinho": (0.08, 0.14, 0.27, 1.0),
    "oliva": (0.36, 0.38, 0.22, 1.0),
    "preto": (0.06, 0.06, 0.07, 1.0),
}


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = PALETTE[name]
    bsdf.inputs["Roughness"].default_value = 0.8
    return mat


def add(kind, name, mat_name, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), **kw):
    if kind == "cube":
        bpy.ops.mesh.primitive_cube_add(location=loc)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(location=loc, **kw)
    elif kind == "cone":
        bpy.ops.mesh.primitive_cone_add(location=loc, **kw)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.rotation_euler = rot
    obj.data.materials.append(material(mat_name))
    return obj


def join(objs, name, smooth=False):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    obj = bpy.context.active_object
    obj.name = name
    # Origem no mundo (0,0,0) = base do objeto; escala/rotação aplicadas (1,1,1).
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if smooth:
        bpy.ops.object.shade_smooth()
    else:
        bpy.ops.object.shade_flat()
    return obj


def export(name):
    os.makedirs(BLEND_DIR, exist_ok=True)
    os.makedirs(GLB_DIR, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, f"{name}.blend"), compress=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(GLB_DIR, f"{name}.glb"),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
    )


def poste():
    """Poste de concreto octogonal com travessa."""
    parts = [
        add("cyl", "fuste", "concreto", loc=(0, 0, 4.0), scale=(0.18, 0.18, 4.0), vertices=8),
        add("cyl", "topo", "concreto", loc=(0, 0, 8.1), scale=(0.12, 0.12, 0.2), vertices=8),
        add("cube", "travessa", "aco", loc=(0, 0, 7.6), scale=(0.9, 0.06, 0.06)),
    ]
    return join(parts, "poste")


def transformador():
    """Transformador em caixa com duas buchas."""
    parts = [
        add("cube", "corpo", "oliva", loc=(0, 0, 1.2), scale=(0.7, 0.5, 0.9)),
        add("cyl", "bucha_a", "preto", loc=(-0.3, 0, 2.2), scale=(0.07, 0.07, 0.25), vertices=6),
        add("cyl", "bucha_b", "preto", loc=(0.3, 0, 2.2), scale=(0.07, 0.07, 0.25), vertices=6),
    ]
    return join(parts, "transformador")


def torre():
    """Torre de transmissão simplificada: pernas tronco-piramidais e travessas."""
    parts = []
    for i, (x, y) in enumerate([(-1, -1), (1, -1), (1, 1), (-1, 1)]):
        parts.append(add("cube", f"perna_{i}", "aco", loc=(x * 0.5, y * 0.5, 3.0),
                         scale=(0.05, 0.05, 3.0), rot=(0, 0, 0)))
    for z in (1.5, 3.5, 5.2):
        parts.append(add("cube", f"x_{z}", "aco", loc=(0, 0, z), scale=(1.4 - z * 0.16, 0.05, 0.05)))
        parts.append(add("cube", f"y_{z}", "aco", loc=(0, 0, z), scale=(0.05, 1.4 - z * 0.16, 0.05)))
    parts.append(add("cube", "cruzeta", "aco", loc=(0, 0, 6.2), scale=(2.4, 0.06, 0.06)))
    return join(parts, "torre")


def medidor():
    """Medidor de energia: caixa com visor."""
    parts = [
        add("cube", "caixa", "bege", loc=(0, 0, 0.35), scale=(0.25, 0.1, 0.35)),
        add("cube", "visor", "preto", loc=(0, -0.101, 0.42), scale=(0.16, 0.01, 0.1)),
    ]
    return join(parts, "medidor")


def casa():
    """Casa simples: volume e telhado prismático em duas águas."""
    parts = [
        add("cube", "volume", "bege", loc=(0, 0, 1.0), scale=(1.2, 1.0, 1.0)),
        add("cube", "telhado", "marinho", loc=(0, 0, 2.3), scale=(1.35, 1.15, 0.3)),
        add("cube", "porta", "preto", loc=(0, -1.001, 0.6), scale=(0.2, 0.01, 0.4)),
    ]
    return join(parts, "casa")


ASSETS = [poste, transformador, torre, medidor, casa]


def main():
    for build in ASSETS:
        reset_scene()
        build()
        export(build.__name__)
        print("exportado:", build.__name__)


if __name__ == "__main__":
    main()
