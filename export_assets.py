"""Run with Blender in background: blender -b --python export_assets.py -- SOURCE MODELS."""

import math
from pathlib import Path
import sys

import bpy
import bmesh
from mathutils import Vector

source, output = (Path(arg).resolve() for arg in sys.argv[sys.argv.index("--") + 1:])
output.mkdir(parents=True, exist_ok=True)


def material(name, color, roughness=0.76, metallic=0):
    result = bpy.data.materials.new(name)
    result.diffuse_color = (*color, 1)
    result.use_nodes = True
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    return result


def block(name, center, dimensions, surface, parent):
    data = bpy.data.meshes.new(name)
    builder = bmesh.new()
    bmesh.ops.create_cube(builder, size=1)
    for vertex in builder.verts:
        vertex.co = [c * size for c, size in zip(vertex.co, dimensions)]
    builder.to_mesh(data)
    builder.free()
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    obj.location = center
    obj.data.materials.append(surface)
    return obj


def add_windows():
    wood = material("Ulin_Jendela", (0.22, 0.111, 0.051))
    frame = material("Ulin_Kusen", (0.114, 0.048, 0.021))
    iron = material("Besi_Tempa", (0.057, 0.051, 0.041), 0.62, 0.45)
    # Ranges isolate the original opening jambs, excluding the outer wall corners.
    specs = (
        ("Tembok.001", 1, (0.06, 1.76), (5.95, 8.82), -1),
        ("Tembok.001", 1, (-3.85, -2.02), (5.95, 8.82), -1),
        ("TembokSampingKanan", 0, (-9.9, -7.77), (7.70, 10.30), 1),
        ("TembokSampingKiri", 0, (-9.84, -7.76), (7.62, 10.23), -1),
    )
    for old in list(bpy.context.scene.objects):
        if old.name.startswith("Jendela"):
            bpy.data.objects.remove(old, do_unlink=True)
    bottom, top, width = 4.329 + 0.85, 4.329 + 2.55, 1.20
    for number, (name, across, span, height, outer) in enumerate(specs, 1):
        wall = bpy.data.objects[name]
        depth = 1 - across
        world, inverse = wall.matrix_world.copy(), wall.matrix_world.inverted()
        candidates = [(vertex, world @ vertex.co) for vertex in wall.data.vertices]
        jamb = [(vertex, p) for vertex, p in candidates
                if span[0] <= p[across] <= span[1] and height[0] <= p.z <= height[1]]
        if len(jamb) < 8:
            raise RuntimeError(f"Unexpected aperture geometry for {name}: {len(jamb)} vertices")
        low = min(p[across] for _, p in jamb)
        high = max(p[across] for _, p in jamb)
        middle = (low + high) / 2
        z_min, z_max = min(p.z for _, p in jamb), max(p.z for _, p in jamb)
        midpoint = (bottom + top) / 2
        outer_depths = []
        for vertex, p in jamb:
            p[across] = middle + (p[across] - middle) * width / (high - low)
            new_z = bottom + (p.z - z_min) * (top - bottom) / (z_max - z_min)
            # Keep the reveal flush with both faces of each sloped wall.
            inner, thick, slope = [(-13.98, 1.02, -0.074), (-13.98, 1.02, -0.074),
                                   (42.03, 0.79, 0.060), (-23.57, 1.03, -0.078)][number-1]
            outside = (p[depth] - inner - slope * (p.z - 4.3)) * outer > thick / 2
            p[depth] = inner + slope * (new_z - 4.3) + (thick * outer if outside else 0)
            p.z = new_z
            outer_depths.append(p[depth])
            vertex.co = inverse @ p
        wall.data.update()
        depth_at_window = (max(outer_depths) if outer > 0 else min(outer_depths)) + 0.03 * outer
        assembly = bpy.data.objects.new(f"Jendela_Ulin_{number:02}", None)
        bpy.context.scene.collection.objects.link(assembly)
        at = Vector((0, 0, midpoint))
        at[across], at[depth] = middle, depth_at_window
        assembly.location = at
        assembly.rotation_euler.z = (
            -math.pi / 2 if across == 1 else (0 if outer < 0 else math.pi)
        )
        for side in (-1, 1):
            block("Kusen_Ulin_Tegak", (side * 0.563, 0.09, 0), (0.10, 0.31, 1.71), frame, assembly)
            block("Kusen_Ulin_Ambang", (0, 0.09, side * 0.81), (1.28, 0.35, 0.10), frame, assembly)
        for x in (-0.33, -0.11, 0.11, 0.33):
            block("Kisi_Ulin", (x, 0.07, 0), (0.034, 0.052, 1.56), wood, assembly)
        hinge = bpy.data.objects.new(f"Engsel_Jendela_{number:02}", None)
        bpy.context.scene.collection.objects.link(hinge)
        hinge.parent = assembly
        hinge.location = (-0.51, -0.113, 0)
        for index in range(3):
            block("Daun_Papan_Ulin", (0.17 + index * 0.34, 0, 0),
                  (0.337, 0.056, 1.51), wood, hinge)
        for height_on_leaf in (-0.49, 0.49):
            block("Engsel_Besi_Tempa", (0.09, -0.038, height_on_leaf),
                  (0.18, 0.022, 0.052), iron, hinge)
            block("Pengikat_Papan", (0.51, 0.045, height_on_leaf),
                  (0.96, 0.035, 0.085), frame, hinge)
        block("Slot_Jendela", (0.90, 0.043, 0), (0.13, 0.03, 0.028), iron, hinge)


def export(path):
    bpy.ops.wm.open_mainfile(filepath=str(path))
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    name = path.stem
    interior = name.startswith("Interior")
    house = name.startswith("RumahInti")
    if house:
        add_windows()
    if interior:
        timber = material("Kayu_Perabot", (0.29, 0.123, 0.054))
        brass = material("Perunggu_Gong", (0.57, 0.32, 0.104), 0.38, 0.67)
        for obj in bpy.context.scene.objects:
            if obj.type == "MESH":
                obj.data.materials.clear()
                obj.data.materials.append(brass if "gong" in name and
                                          obj.name.startswith(("Sphere", "Cylinder")) else timber)
    for obj in bpy.context.view_layer.objects:
        obj.select_set(False)
    for obj in list(bpy.context.scene.objects):
        skip = house and (obj.name in {"Plane", "Simbol unsure", "Cube.044"} or
                          obj.name.startswith(("Sungai", "Dermaga_Lanting")) or
                          (obj.parent is not None and obj.parent.name.startswith(("Sungai", "Dermaga_Lanting"))))
        skip = skip or (name == "Environment_Patung" and obj.name == "Tanah")
        if not obj.hide_render and not skip and obj.type in {"MESH", "CURVE", "FONT", "EMPTY"}:
            if obj.type == "MESH" and not len(obj.data.vertices):
                continue
            if obj.name in bpy.context.view_layer.objects:
                obj.hide_set(False)
                obj.select_set(True)
    if house:
        # Keep the revised house editable while preserving all original project files.
        bpy.ops.wm.save_as_mainfile(filepath=str(output.parent / "RumahBetang_Jendela_Revisi.blend"))
    bpy.ops.export_scene.gltf(filepath=str(output / f"{name}.glb"), export_format="GLB",
                             use_selection=True, export_apply=True,
                             export_animations=False, export_extras=False,
                             export_cameras=False, export_lights=False)


paths = sorted(source.glob("*.blend"))
for asset in paths:
    export(asset)

