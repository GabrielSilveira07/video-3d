import sys, os, bpy, math
assets, names, out = sys.argv[-3], sys.argv[-2].split(","), sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
for i, n in enumerate(names):
    bpy.ops.import_scene.gltf(filepath=os.path.join(assets, n + ".glb"))
    for o in bpy.context.selected_objects:
        o.location.x += (i - (len(names)-1)/2) * 0.9
bpy.ops.mesh.primitive_plane_add(size=20)
bpy.ops.object.light_add(type="SUN", location=(3, -5, 8), rotation=(math.radians(40), math.radians(15), math.radians(20)))
bpy.context.active_object.data.energy = 4
w = bpy.data.worlds.new("w"); bpy.context.scene.world = w
w.use_nodes = True; w.node_tree.nodes["Background"].inputs[1].default_value = 0.6
bpy.ops.object.camera_add(location=(0, -5.2, 1.4), rotation=(math.radians(88), 0, 0))
cam = bpy.context.active_object; cam.data.lens = 40
bpy.context.scene.camera = cam
s = bpy.context.scene
s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = 24
s.render.resolution_x, s.render.resolution_y = 1200, 700
s.view_settings.view_transform = "Standard"
s.render.filepath = out
bpy.ops.render.render(write_still=True)
