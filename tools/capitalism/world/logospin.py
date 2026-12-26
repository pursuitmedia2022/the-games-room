# The ruby logo moving: python logospin.py <turn|light> <folder> <samples> <scale %> <frames> [first] [step]   (env WORD, BOLD, BAR, LEAF as for logo.py)
#   turn: the stone rocks slowly from side to side, so its facets flash one after another. light: the stone is still and a light travels round it. Both loop.
import sys, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); how, folder, spp, scale, N = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]); first = int(sys.argv[6]) if len(sys.argv) > 6 else 0; hop = int(sys.argv[7]) if len(sys.argv) > 7 else 1
os.makedirs(folder, exist_ok=True); folder = os.path.abspath(folder); sys.argv = ["logo.py", "emerald", folder + "/x.png", spp, scale]
src = open(HERE + "/logo.py").read().replace("bpy.ops.render.render(write_still=True)", "")
exec(compile(src, HERE + "/logo.py", "exec"))
stone = [o for o in S.objects if o.type not in ("LIGHT", "CAMERA") and o.parent is None]; lamps = [(o, o.location.copy()) for o in S.objects if o.type == "LIGHT"]
root = link(bpy.data.objects.new("root", None))
for o in stone: o.parent = root
DOT = next(n for n in RED.node_tree.nodes if n.type == "VECT_MATH"); S.render.use_persistent_data = True
for i in range(first, N, hop):
    a = 2*math.pi*i/N
    if how == "turn": root.rotation_euler = (math.radians(7)*math.sin(a + .9), 0, math.radians(15)*math.sin(a))
    v = Vector((-.12 + .75*math.sin(a), -.3, .9 - .25*(1-math.cos(a)))) if how == "light" else Vector((-.12, -.3, .9)); DOT.inputs[1].default_value = v.normalized()
    if how == "light":
        for o, p in lamps: o.location = (p.x + 5*math.sin(a), p.y, p.z + 1.2*math.cos(a) - 1.2); o.rotation_euler = (-o.location).to_track_quat("-Z", "Y").to_euler()
    S.render.filepath = f"{folder}/{i:03d}.png"; bpy.ops.render.render(write_still=True)
