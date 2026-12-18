"""Lúcio, mascote da Copel: eletricista com capacete, óculos de EPI, macacão azul e luvas.

Uso: EXPR=e01_neutro python3 scripts/build_lucio.py
Saída: blender/lucio.blend e public/models/lucio.glb
Origem nos pés (0,0,0), virado para -Y no Blender (= +Z no glTF/Three.js). Reusa helpers de build_mascote.py.

Hierarquia articulada (sem rig): cada parte tem origem no pivô da junta, para animação procedural.
  lucio (raiz, pés)
  ├── tronco (pivô: quadril)
  │   ├── cabeca   (pivô: pescoço)  — inclui malha "rosto" (material "rosto" = expressão trocável)
  │   ├── braco_esq (pivô: ombro)    — lado esquerdo do personagem (+X no Blender)
  │   └── braco_dir (pivô: ombro)
  ├── perna_esq (pivô: quadril)
  └── perna_dir (pivô: quadril)
"""
import math
import os
import sys

import bpy
import bmesh  # noqa: E402
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_mascote as bm_  # noqa: E402
from build_assets import export, join, reset_scene  # noqa: E402
from build_mascote import capsule, finish, mat, sphere, torus  # noqa: E402

bm_.COLORS.update({
    "pele_lucio": (0.92, 0.58, 0.34, 1),
    "nariz": (0.88, 0.50, 0.28, 1),
    "iris": (0.22, 0.45, 0.80, 1),
    "capacete": (0.97, 0.97, 0.95, 1),
    "logo": (0.95, 0.42, 0.10, 1),
    "lente": (0.85, 0.92, 0.97, 1),
    "macacao": (0.10, 0.30, 0.68, 1),
    "refletivo": (0.86, 0.90, 0.30, 1),
    "camiseta": (0.97, 0.97, 0.97, 1),
    "luva": (0.96, 0.95, 0.90, 1),
    "punho": (0.60, 0.60, 0.62, 1),
    "lingua": (0.85, 0.20, 0.30, 1),
    "bota": (0.06, 0.06, 0.07, 1),
})

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXPR = os.environ.get("EXPR", "e01_neutro")   # nome do PNG em public/expressions/
FACE_W = 0.34          # meia-largura do decalque (cobre a frente da cabeça)
HEAD_Z = 1.30
RX, RY, RZ = 0.38, 0.36, 0.42
FACE_ZC = HEAD_Z - 0.07  # centro vertical do decalque


def head_shell(head, sx, sy, sz, keep, key, name):
    """Cópia escalada da cabeça, mantendo só os vértices em keep(co): capacete, viseira."""
    bpy.ops.object.select_all(action="DESELECT")
    head.select_set(True)
    bpy.context.view_layer.objects.active = head
    bpy.ops.object.duplicate()
    o = bpy.context.active_object
    b = bmesh.new()
    b.from_mesh(o.data)
    for v in b.verts:
        v.co.x *= sx
        v.co.y *= sy
        v.co.z = HEAD_Z + (v.co.z - HEAD_Z) * sz
    bmesh.ops.delete(b, geom=[v for v in b.verts if not keep(v.co)], context="VERTS")
    b.to_mesh(o.data)
    b.free()
    o.data.materials.clear()
    o.data.materials.append(mat(key))
    o.name = name
    return o


def _ponto_oculos(z, ang, folga):
    """Ponto na superfície da cabeça (elipsoide) na altura z e ângulo ang (0 = frente, -Y), afastado por folga."""
    f = math.sqrt(max(0.0, 1 - ((z - HEAD_Z) / RZ) ** 2))
    return ((RX * f + folga) * math.sin(ang), -(RY * f + folga) * math.cos(ang), z)


def oculos(zc, meia, abertura=math.radians(62), folga=0.035, n=40, linhas=8):
    """Óculos de proteção envolventes: lente paramétrica + aro contínuo exatamente na borda da lente."""
    import bmesh as _bm
    # Lente
    me = bpy.data.meshes.new("viseira")
    b = _bm.new()
    grade = [[b.verts.new(_ponto_oculos(zc - meia + 2 * meia * j / linhas, -abertura + 2 * abertura * i / n, folga))
              for i in range(n + 1)] for j in range(linhas + 1)]
    for j in range(linhas):
        for i in range(n):
            b.faces.new((grade[j][i], grade[j][i + 1], grade[j + 1][i + 1], grade[j + 1][i]))
    b.to_mesh(me)
    lente = bpy.data.objects.new("viseira", me)
    bpy.context.collection.objects.link(lente)
    bpy.ops.object.select_all(action="DESELECT")
    lente.select_set(True)
    bpy.context.view_layer.objects.active = lente
    bpy.ops.object.shade_smooth()
    lente = finish(lente, "lente", "viseira", 0)
    # Aro: contorno fechado (topo, lateral, base, lateral)
    topo = [_ponto_oculos(zc + meia, -abertura + 2 * abertura * i / n, folga) for i in range(n + 1)]
    base = [_ponto_oculos(zc - meia, abertura - 2 * abertura * i / n, folga) for i in range(n + 1)]
    pts = topo + base
    cu = bpy.data.curves.new("aro", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 0.008
    cu.bevel_resolution = 4
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p, co in zip(sp.points, pts):
        p.co = (*co, 1)
    sp.use_cyclic_u = True
    aro = bpy.data.objects.new("aro", cu)
    bpy.context.collection.objects.link(aro)
    bpy.ops.object.select_all(action="DESELECT")
    aro.select_set(True)
    bpy.context.view_layer.objects.active = aro
    bpy.ops.object.convert(target="MESH")
    aro = finish(aro, "preto", "aro", 0)
    return [lente, aro]


def face_decal(head, expr):
    """Casca frontal da cabeça com UV planar (x,z) e a textura da expressão (PNG com alpha).
    Trocar a expressão = trocar a imagem do material "rosto" (nó Image Texture)."""
    o = head_shell(head, 1.004, 1.004, 1.0,
                   lambda co: co.y < -0.02 and abs(co.x) < FACE_W * 1.05
                   and abs(co.z - FACE_ZC) < FACE_W * 1.05, "pele_lucio", "rosto")
    b = bmesh.new()
    b.from_mesh(o.data)
    uv = b.loops.layers.uv.verify()  # sobrescreve o UV padrão da esfera (é o que o GLB exporta)
    for f in b.faces:
        for lp in f.loops:
            co = lp.vert.co
            lp[uv].uv = (co.x / (2 * FACE_W) + 0.5, (co.z - FACE_ZC) / (2 * FACE_W) + 0.5)
    b.to_mesh(o.data)
    b.free()
    m = bpy.data.materials.new("rosto")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.45
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(os.path.join(ROOT, "public", "expressions", expr + ".png"))
    tex.extension = "CLIP"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
    m.surface_render_method = "BLENDED"
    o.data.materials.clear()
    o.data.materials.append(m)
    return o


def surf(head, x, z, off=0.0):
    bpy.context.view_layer.update()
    ok, loc, n, _ = head.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))
    assert ok, (x, z)
    return loc + n * off


# Pivôs das juntas (coordenadas Blender: X lateral, -Y frente, Z cima)
PIVOTS = {
    "tronco": (0, 0.02, 0.42),
    "cabeca": (0, 0.01, 0.88),
    "braco_esq": (0.24, 0.02, 0.80),
    "braco_dir": (-0.24, 0.02, 0.80),
    "antebraco_esq": (0.305, 0.03, 0.575),
    "antebraco_dir": (-0.305, 0.03, 0.575),
    "perna_esq": (0.11, 0.02, 0.40),
    "perna_dir": (-0.11, 0.02, 0.40),
}
PARENT = {"cabeca": "tronco", "braco_esq": "tronco", "braco_dir": "tronco",
          "antebraco_esq": "braco_esq", "antebraco_dir": "braco_dir",
          "tronco": "lucio", "perna_esq": "lucio", "perna_dir": "lucio"}


def side(sx):
    """sx=+1 é o lado esquerdo do personagem (ele olha para -Y)."""
    return "esq" if sx > 0 else "dir"


def build():
    reset_scene()
    bm_._mats.clear()
    g = {k: [] for k in PIVOTS}

    # --- Cabeça lisa (ovo, mandíbula cheia) + decalque do rosto
    bpy.ops.mesh.primitive_uv_sphere_add(location=(0, 0, 0), radius=1, segments=48, ring_count=32)
    head = bpy.context.active_object
    for v in head.data.vertices:
        x, y, z = v.co
        if z < 0:
            x *= 1 + 0.06 * (-z)           # bochecha/mandíbula levemente mais larga
        v.co = Vector((x * RX, y * RY, z * RZ + HEAD_Z))
    head = finish(head, "pele_lucio", "cabeca")
    g["cabeca"].append(head)
    g["cabeca"].append(face_decal(head, EXPR))
    # Altura dos olhos no decal (linhas ~220-300 de 512 no kit): z = FACE_ZC + (0.5 - linha/512) * 2 * FACE_W
    eye_z = FACE_ZC + (0.5 - 262 / 512) * 2 * FACE_W

    # --- Capacete: casca seguindo o crânio + aba larga + emblema
    cut = HEAD_Z + 0.15
    g["cabeca"].append(head_shell(head, 1.07, 1.08, 1.10, lambda co: co.z >= cut, "capacete", "capacete"))
    g["cabeca"].append(torus("aba", "capacete", (0, -0.02, cut + 0.005), 1.0, 0.03, scale=(RX * 1.22, RY * 1.30, 0.9)))
    g["cabeca"].append(sphere("aba_disco", "capacete", (0, -0.02, cut + 0.005), 1.0,
                              scale=(RX * 1.24, RY * 1.32, 0.022), seg=40, rings=12))
    g["cabeca"].append(sphere("emblema", "logo", surf(head, 0, HEAD_Z + 0.30, 0.03), 0.06,
                              scale=(1.5, 0.25, 0.9), seg=20, rings=12))
    # Jugular preta: arco das laterais do capacete passando sob o queixo
    g["cabeca"].append(torus("jugular", "preto", (0, -0.02, HEAD_Z + 0.04), 1.0, 0.012,
                             scale=(RX * 1.06, RZ * 1.08, 1), rot=(math.radians(90 + 28), 0, 0),
                             keep=lambda co: co.y < 0.32))
    # Óculos de proteção: lente envolvente na altura dos olhos, afastada do rosto e do capacete,
    # com aro fino em volta e elástico preto contornando a cabeça.
    eye_c = eye_z + 0.008
    g["cabeca"].extend(oculos(eye_c, 0.082))
    lente = mat("lente")
    lente.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.12
    lente.surface_render_method = "BLENDED"
    # sem elástico: cruzava com a jugular e formava um "X" na lateral da cabeça

    # --- Tronco: macacão azul + gola branca
    g["tronco"].append(sphere("tronco", "macacao", (0, 0.02, 0.62), 0.25, scale=(1.0, 0.75, 1.3), seg=32, rings=20))
    g["tronco"].append(torus("gola", "camiseta", (0, 0.01, 0.88), 1.0, 0.035, scale=(0.13, 0.11, 1)))

    for sx in (-1, 1):
        arm, fore, leg = g[f"braco_{side(sx)}"], g[f"antebraco_{side(sx)}"], g[f"perna_{side(sx)}"]
        # Braço relaxado ao lado do corpo, com cotovelo (antebraço é peça própria, pivô no cotovelo)
        sh, el, wr = (sx * 0.24, 0.02, 0.80), (sx * 0.305, 0.03, 0.575), (sx * 0.325, 0.0, 0.37)
        capsule(arm, f"braco{sx}", "macacao", sh, el, 0.07)
        arm.append(sphere(f"cotovelo{sx}", "macacao", el, 0.066, seg=20, rings=12))
        capsule(fore, f"antebraco{sx}", "macacao", el, wr, 0.064)
        mid = (Vector(sh) + Vector(el)) / 2
        arm.append(torus(f"faixa_braco{sx}", "refletivo", mid, 0.072, 0.012, rot=(0, math.radians(sx * 14), 0)))
        # Luva relaxada: mão fechada arredondada (palma para dentro) e polegar junto, à frente
        punho = Vector(wr) + Vector((sx * 0.003, 0, -0.01))
        fore.append(sphere(f"punho{sx}", "punho", punho, 0.074, scale=(1, 1, 0.65), seg=20, rings=12))
        mao = Vector((sx * 0.33, -0.005, 0.29))
        fore.append(sphere(f"luva{sx}", "luva", mao + Vector((0, 0, -0.015)), 0.092, scale=(0.72, 0.95, 1.12), seg=24, rings=16))
        capsule(fore, f"polegar{sx}", "luva", mao + Vector((-sx * 0.02, -0.075, 0.03)),
                mao + Vector((-sx * 0.012, -0.09, -0.02)), 0.03)
        # Perna com faixa refletiva e bota
        capsule(leg, f"perna{sx}", "macacao", (sx * 0.11, 0.02, 0.40), (sx * 0.11, 0.02, 0.10), 0.085)
        leg.append(torus(f"faixa_perna{sx}", "refletivo", (sx * 0.11, 0.02, 0.22), 0.087, 0.012))
        leg.append(sphere(f"bota{sx}", "bota", (sx * 0.11, -0.04, 0.05), 0.09, scale=(1, 1.5, 0.65),
                          seg=24, rings=14))

    # --- Junta cada grupo, põe a origem no pivô e monta a hierarquia
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0))
    root = bpy.context.active_object
    root.name = "lucio"
    objs = {"lucio": root}
    for name, items in g.items():
        o = join(items, name, smooth=True)
        bpy.context.scene.cursor.location = PIVOTS[name]
        bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
        objs[name] = o
    for name, parent in PARENT.items():
        child = objs[name]
        child.parent = objs[parent]
        child.matrix_parent_inverse = objs[parent].matrix_world.inverted()
    bpy.context.view_layer.update()
    zmax = max((o.matrix_world @ Vector(c)).z for o in objs.values() if o.type == "MESH" for c in o.bound_box)
    print(f"lucio: altura={zmax:.2f} partes={[n for n in objs if n != 'lucio']}")
    export("lucio")


if __name__ == "__main__":
    build()
