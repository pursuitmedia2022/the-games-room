# Puts Motive's characters (glb files from glb.cjs) into a Blender scene.
import bpy, math, os
from kit import link
GLB = os.environ.get("GLB", "/tmp/w/glb"); _c = {}
def person(id, loc, s=1.0, turn=0, talk=False, tilt=0):
    """loc is where the bottom of the coat stands; the character is about 2 wide and faces the camera (-y)"""
    k = id+("-t" if talk else "")
    if k not in _c:
        old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{GLB}/{k}.glb"); _c[k] = [o for o in bpy.data.objects if o not in old]; obs = _c[k]
    else:
        m = {o: o.copy() for o in _c[k]}; obs = list(m.values())
        for o, n in m.items():
            link(n)
            if o.parent in m: n.parent = m[o.parent]; n.matrix_parent_inverse = o.matrix_parent_inverse.copy()
    e = link(bpy.data.objects.new(k, None))
    for o in obs:
        if o.parent is None or o.parent not in obs: o.parent = e
    e.scale = (s, s, s); e.rotation_euler = (0, tilt, turn); e.location = (loc[0], loc[1], loc[2]+1.62*s); return e
