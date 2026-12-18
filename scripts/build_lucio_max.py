"""EXPERIMENTAL (não faz parte do padrão): Lúcio "qualidade máxima".
Parte de blender/lucio.blend (gerado por build_lucio.py) e adiciona:
  - oclusão de ambiente assada em cor de vértice (Cycles, CPU): contato em gola, axila, dedos, aba;
  - normal maps de tecido (trama) e do uniforme (costuras, bolsos, zíper em relevo).
Saída: public/models/lucio_max.glb
"""
import os
import bpy
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEX = os.path.join(ROOT, "blender", "texturas")


def normal_de_altura(src, dst, forca):
    a = np.asarray(Image.open(os.path.join(TEX, src)).convert("L"), dtype=np.float32) / 255.0
    gy, gx = np.gradient(a)
    n = np.dstack((-gx * forca, gy * forca, np.ones_like(a)))
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    Image.fromarray(((n * 0.5 + 0.5) * 255).astype(np.uint8)).save(os.path.join(TEX, dst))


normal_de_altura("tecido.png", "tecido_n.png", 6.0)
normal_de_altura("uniforme.png", "uniforme_n.png", 3.0)

bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT, "blender", "lucio.blend"))
for nome, png in (("macacao", "tecido_n.png"), ("uniforme", "uniforme_n.png")):
    m = bpy.data.materials.get(nome)
    nt = m.node_tree
    tx = nt.nodes.new("ShaderNodeTexImage")
    tx.image = bpy.data.images.load(os.path.join(TEX, png))
    tx.image.colorspace_settings.name = "Non-Color"
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(tx.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], nt.nodes["Principled BSDF"].inputs["Normal"])

s = bpy.context.scene
s.render.engine = "CYCLES"
s.cycles.device = "CPU"
s.cycles.samples = 64
s.render.bake.target = "VERTEX_COLORS"
if not s.world:
    s.world = bpy.data.worlds.new("w")
s.world.light_settings.distance = 0.12  # AO só de contato (12 cm), não do corpo inteiro
meshes = [o for o in s.objects if o.type == "MESH"]
for o in meshes:
    o.data.color_attributes.new("ao", "BYTE_COLOR", "CORNER")
    o.data.color_attributes.active_color = o.data.color_attributes["ao"]
bpy.ops.object.select_all(action="DESELECT")
for o in meshes:
    o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.bake(type="AO")
# AO suavizado: 0 -> 0.62 (nunca preto chapado), 1 -> 1
for o in meshes:
    d = o.data.color_attributes["ao"].data
    for c in d:
        v = 0.62 + 0.38 * c.color[0]
        c.color = (v, v, v, 1)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT, "public", "models", "lucio_max.glb"), export_format="GLB",
                          use_selection=True, export_apply=True, export_vertex_color="ACTIVE")
print("ok lucio_max")
