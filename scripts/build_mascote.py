"""Personagem cartoon "cabeção" (referência: gorro azul, cara de deboche, cachecol, suéter verde).

Uso: python3 scripts/build_mascote.py
Saída: assets/mascote.blend e assets/mascote.glb
Origem nos pés (0,0,0), virado para -Y. Malha lisa (subdivisão aplicada).
"""
import math
import os
import sys

import bpy
import bmesh  # noqa: E402 (exige bpy carregado antes)
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_assets import export, join, reset_scene  # noqa: E402

COLORS = {
    "pele": (0.98, 0.78, 0.64, 1),
    "branco": (0.98, 0.98, 0.97, 1),
    "preto": (0.04, 0.04, 0.05, 1),
    "cabelo": (0.10, 0.07, 0.05, 1),
    "gorro": (0.10, 0.18, 0.40, 1),
    "gorro_aba": (0.11, 0.18, 0.36, 1),
    "suéter": (0.04, 0.36, 0.20, 1),
    "cachecol": (0.72, 0.09, 0.10, 1),
    "listra": (0.10, 0.42, 0.24, 1),
    "calca": (0.20, 0.22, 0.26, 1),
    "sapato": (0.10, 0.07, 0.05, 1),
    "boca": (0.25, 0.06, 0.06, 1),
}
_mats = {}

HEAD_Z = 1.00
RX, RY, RZ = 0.46, 0.35, 0.34      # cabeça larga, levemente quadrada


def mat(key):
    if key not in _mats:
        m = bpy.data.materials.new(key)
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = COLORS[key]
        b.inputs["Roughness"].default_value = 0.45
        _mats[key] = m
    return _mats[key]


def finish(o, key, name, subsurf=0):
    o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if subsurf:
        m = o.modifiers.new("sub", "SUBSURF")
        m.levels = subsurf
        bpy.ops.object.modifier_apply(modifier=m.name)
    o.data.materials.append(mat(key))
    return o


def sphere(name, key, loc, r, scale=(1, 1, 1), rot=(0, 0, 0), seg=24, rings=14):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, radius=r, segments=seg, ring_count=rings, rotation=rot)
    o = bpy.context.active_object
    o.scale = scale
    return finish(o, key, name)


def capsule(parts, name, key, a, b, r):
    a, b = Vector(a), Vector(b)
    d = b - a
    rot = d.to_track_quat("Z", "Y").to_euler()
    bpy.ops.mesh.primitive_cylinder_add(location=(a + b) / 2, radius=r, depth=d.length, vertices=16, rotation=rot)
    parts.append(finish(bpy.context.active_object, key, name))
    parts.append(sphere(name + "_a", key, a, r, seg=16, rings=10))
    parts.append(sphere(name + "_b", key, b, r, seg=16, rings=10))


def torus(name, key, loc, major, minor, scale=(1, 1, 1), rot=(0, 0, 0), keep=None):
    """keep: função (co) -> bool para manter só parte do anel (ex.: arco da boca)."""
    bpy.ops.mesh.primitive_torus_add(location=loc, major_radius=major, minor_radius=minor,
                                     major_segments=32, minor_segments=12)
    o = bpy.context.active_object
    if keep:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep(v.co)], context="VERTS")
        bm.to_mesh(o.data)
        bm.free()
    o.scale = scale
    o.rotation_euler = rot
    return finish(o, key, name)


def squircle_head():
    """Esfera → cabeça larga, quase quadrada, com bochechas cheias embaixo."""
    bpy.ops.mesh.primitive_uv_sphere_add(location=(0, 0, 0), radius=1, segments=40, ring_count=28)
    o = bpy.context.active_object
    for v in o.data.vertices:
        x, y, z = v.co
        p = 0.78                                    # <1 deixa a forma mais "quadrada"
        x, y, z = (math.copysign(abs(c) ** p, c) for c in (x, y, z))
        n = (x * x + y * y + z * z) ** 0.5
        x, y, z = x / n, y / n, z / n
        if z < 0:                                   # bochechas: alarga embaixo e achata a base
            x *= 1 + 0.10 * (-z)
            z *= 0.92
        v.co = (x * RX, y * RY, z * RZ + HEAD_Z)
    return finish(o, "pele", "cabeca", subsurf=1)


def surface(head, x, z, off=0.0):
    """Ponto na superfície frontal da cabeça em (x, z), recuado/avançado por off."""
    bpy.context.view_layer.update()
    ok, loc, normal, _ = head.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))
    assert ok, (x, z)
    return loc + normal * off


def build():
    reset_scene()
    _mats.clear()
    parts = []
    head = squircle_head()
    parts.append(head)

    # --- Olhos semicerrados (deboche): esclera, pupila olhando para o lado, pálpebra e linha
    for sx in (-1, 1):
        x, z = sx * 0.135, HEAD_Z + 0.02
        c = surface(head, x, z, off=-0.012)
        parts.append(sphere(f"esclera{sx}", "branco", c, 0.10, scale=(1, 0.38, 0.72), seg=24, rings=14))
        parts.append(sphere(f"pupila{sx}", "preto", surface(head, x + 0.03, z - 0.015, off=0.012), 0.04,
                            scale=(1, 0.5, 1.1), seg=16, rings=10))
        parts.append(sphere(f"palpebra{sx}", "pele", surface(head, x, z + 0.04, off=0.0), 0.106,
                            scale=(1.02, 0.45, 0.42), seg=24, rings=14))
        parts.append(sphere(f"linha_palpebra{sx}", "preto", surface(head, x, z + 0.006, off=0.02), 0.106,
                            scale=(1.0, 0.12, 0.07), seg=24, rings=8))
        # Sobrancelhas grossas: a esquerda levantada
        bz = HEAD_Z + (0.135 if sx < 0 else 0.105)
        parts.append(sphere(f"sobrancelha{sx}", "cabelo", surface(head, x, bz, off=0.012), 0.075,
                            scale=(1.1, 0.35, 0.32), rot=(0, sx * (-0.25 if sx < 0 else 0.08), 0), seg=20, rings=10))
        # Orelhas
        parts.append(sphere(f"orelha{sx}", "pele", (sx * (RX + 0.035), 0.02, HEAD_Z - 0.04), 0.07,
                            scale=(0.45, 0.75, 1.0), seg=20, rings=12))
        # Costeletas sob o gorro
        parts.append(sphere(f"costeleta{sx}", "cabelo", (sx * (RX - 0.005), 0.0, HEAD_Z + 0.06), 0.08,
                            scale=(0.35, 0.9, 0.75), seg=20, rings=12))

    # Nariz pequeno
    parts.append(sphere("nariz", "pele", surface(head, 0.01, HEAD_Z - 0.06, off=-0.005), 0.045,
                        scale=(1, 0.5, 0.85), seg=20, rings=12))
    # Boca: arco de sorriso torto, deslocado para a direita
    mc = surface(head, 0.05, HEAD_Z - 0.15, off=0.008)
    parts.append(torus("boca", "boca", mc, 0.065, 0.011, scale=(1.3, 0.55, 1),
                       rot=(math.radians(90), math.radians(-14), 0),
                       keep=lambda co: co.y < -0.02))

    # --- Gorro: casca que acompanha o crânio, cortada na testa, + aba enrolada canelada
    cut = HEAD_Z + 0.11
    bpy.ops.object.select_all(action="DESELECT")
    head.select_set(True)
    bpy.context.view_layer.objects.active = head
    bpy.ops.object.duplicate()
    g = bpy.context.active_object
    bm = bmesh.new()
    bm.from_mesh(g.data)
    for v in bm.verts:
        v.co.x *= 1.06
        v.co.y = v.co.y * 1.07 + 0.006
        v.co.z = HEAD_Z + (v.co.z - HEAD_Z) * 1.28
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < cut], context="VERTS")
    bm.to_mesh(g.data)
    bm.free()
    g.data.materials.clear()
    g.data.materials.append(mat("gorro"))
    g.name = "gorro"
    parts.append(g)
    # Punho dobrado: faixa elíptica com caneluras verticais
    band_z, band_h = cut + 0.04, 0.10
    bpy.ops.mesh.primitive_cylinder_add(location=(0, 0.006, band_z), radius=1, depth=band_h, vertices=48)
    band = bpy.context.active_object
    band.scale = (RX * 1.09, RY * 1.10, 1)
    parts.append(finish(band, "gorro_aba", "gorro_punho", subsurf=0))
    n = 44
    for i in range(n):
        a = 2 * math.pi * i / n
        x, y = math.cos(a) * RX * 1.09, math.sin(a) * RY * 1.10 + 0.006
        parts.append(sphere(f"canelura{i}", "gorro_aba", (x, y, band_z), 0.022, scale=(1, 1, band_h / 0.044),
                            seg=8, rings=6))
    parts.append(torus("punho_borda", "gorro_aba", (0, 0.006, band_z - band_h / 2), 1.0, 0.025,
                       scale=(RX * 1.10, RY * 1.11, 1)))

    # --- Corpo pequeno: suéter, cachecol, braços, pernas
    parts.append(sphere("tronco", "suéter", (0, 0.02, 0.47), 0.22, scale=(1.05, 0.8, 1.1), seg=32, rings=20))
    parts.append(torus("cachecol", "cachecol", (0, 0.01, 0.70), 1.0, 0.075, scale=(0.20, 0.16, 1.0)))
    parts.append(sphere("no_cachecol", "cachecol", (-0.07, -0.17, 0.66), 0.07, scale=(1, 0.8, 0.9)))
    parts.append(sphere("ponta_cachecol", "cachecol", (-0.10, -0.205, 0.52), 0.07, scale=(0.75, 0.3, 1.7)))
    parts.append(sphere("listra_cachecol", "listra", (-0.10, -0.208, 0.46), 0.071, scale=(0.76, 0.3, 0.25)))
    for sx in (-1, 1):
        capsule(parts, f"braco{sx}", "suéter", (sx * 0.20, 0.02, 0.60), (sx * 0.27, 0.0, 0.38), 0.06)
        parts.append(sphere(f"mao{sx}", "pele", (sx * 0.28, -0.01, 0.33), 0.06, seg=20, rings=12))
        capsule(parts, f"perna{sx}", "calca", (sx * 0.10, 0.02, 0.24), (sx * 0.10, 0.02, 0.08), 0.07)
        parts.append(sphere(f"sapato{sx}", "sapato", (sx * 0.10, -0.03, 0.045), 0.075,
                            scale=(1, 1.45, 0.6), seg=20, rings=12))

    obj = join(parts, "mascote", smooth=True)
    d = obj.dimensions
    print(f"mascote: altura={d.z:.2f} largura={d.x:.2f} tris≈{sum(len(p.vertices) - 2 for p in obj.data.polygons)}")
    export("mascote")


if __name__ == "__main__":
    build()
