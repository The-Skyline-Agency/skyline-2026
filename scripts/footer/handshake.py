"""Bakes the figures of the footer scene (part 08a) into one .glb.

Run through `npm run model:handshake` (Blender in the background). It opens
the website Nova (assets/3d/nova/nova-fixed.glb, built by scripts/nova/fix.py),
poses him twice on his own rig and bakes both poses into one static mesh:

- the base shape is the *reach* pose (right arm on its way up),
- the morph target `clasp` is the arm fully out, where the hands meet.

Both poses come from the same mesh, so every vertex exists in both and the
particles sampled on it slide from one pose to the other. No skin, no bones
and no animation are exported: the scene only needs the two shapes.

Nova faces Blender's -Y (glTF +Z), feet at the origin, in his own units
(0.76 tall); the scene places and scales him.

Usage: blender -b --python scripts/footer/handshake.py -- <nova.glb> <out.glb>
"""

import math
import sys

import bpy
from mathutils import Matrix, Vector

NOVA_POSES = {
    # Degrees: swing of the right arm toward his front (around the vertical),
    # then down from there. The rest pose has the arms raised out to the side.
    # He faces the camera, so the arm reaches out to his right side (screen
    # left), only a little forward, where the person stands.
    "reach": {"forward": 15, "down": 50},
    "clasp": {"forward": 25, "down": 28},
}
# His left arm hangs down along his side in both poses.
LEFT_ARM_DOWN = 55


def args():
    argv = sys.argv[sys.argv.index("--") + 1 :]
    if len(argv) != 2:
        raise SystemExit("usage: blender -b --python handshake.py -- <nova.glb> <out.glb>")
    return argv


def rotate_world(armature, bone, axis, degrees):
    """Turns a pose bone around a world axis through its head."""
    pose_bone = armature.pose.bones[bone]
    bpy.context.view_layer.update()
    head = pose_bone.head.copy()
    turn = Matrix.Translation(head) @ Matrix.Rotation(math.radians(degrees), 4, axis) @ Matrix.Translation(-head)
    pose_bone.matrix = turn @ pose_bone.matrix
    bpy.context.view_layer.update()


def pose_nova(armature, forward, down):
    for pose_bone in armature.pose.bones:
        pose_bone.matrix_basis = Matrix.Identity(4)
    bpy.context.view_layer.update()
    rotate_world(armature, "Arm_01.R", Vector((0, 0, 1)), forward)
    arm = armature.pose.bones["Arm_01.R"]
    along = (arm.tail - arm.head).normalized()
    rotate_world(armature, "Arm_01.R", along.cross(Vector((0, 0, 1))).normalized(), down)
    rotate_world(armature, "Arm_01.L", Vector((0, 1, 0)), LEFT_ARM_DOWN)


def evaluated_coords(obj):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mesh = obj.evaluated_get(depsgraph).to_mesh()
    coords = [obj.matrix_world @ v.co for v in mesh.vertices]
    obj.evaluated_get(depsgraph).to_mesh_clear()
    return coords


def bake_nova(path):
    bpy.ops.import_scene.gltf(filepath=path)
    armature = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.parent == armature]
    for obj in bpy.data.objects:
        if obj.type == "MESH" and obj not in meshes:
            bpy.data.objects.remove(obj)

    # One mesh, still skinned, so both poses evaluate on the same vertices.
    bpy.ops.object.select_all(action="DESELECT")
    for obj in meshes:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.join()
    nova = bpy.context.view_layer.objects.active
    nova.name = "Nova"
    nova.data.name = "Nova"

    bpy.context.view_layer.objects.active = armature
    bpy.ops.object.mode_set(mode="POSE")
    shapes = {}
    for name, pose in NOVA_POSES.items():
        pose_nova(armature, **pose)
        shapes[name] = evaluated_coords(nova)
    bpy.ops.object.mode_set(mode="OBJECT")

    # Freeze: no armature, base = reach, morph target = clasp, in world space.
    for modifier in list(nova.modifiers):
        nova.modifiers.remove(modifier)
    nova.parent = None
    nova.matrix_world = Matrix.Identity(4)
    nova.vertex_groups.clear()
    for vertex, co in zip(nova.data.vertices, shapes["reach"]):
        vertex.co = co
    nova.shape_key_add(name="Basis")
    clasp = nova.shape_key_add(name="clasp")
    for point, co in zip(clasp.data, shapes["clasp"]):
        point.co = co
    bpy.data.objects.remove(armature)
    return nova


def main():
    nova_path, out_path = args()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    nova = bake_nova(nova_path)
    bpy.ops.object.select_all(action="DESELECT")
    nova.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        use_selection=True,
        export_format="GLB",
        export_morph=True,
        export_morph_normal=False,
        export_skins=False,
        export_animations=False,
        export_materials="NONE",
        export_texcoords=False,
        export_normals=True,
    )


main()
