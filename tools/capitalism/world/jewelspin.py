# The Welcome to Greedwich jewel rocking, as logospin.py turn: python jewelspin.py <designs.json> <number> <folder> <samples> <scale %> <frames>
import sys, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); file, num, folder, spp, scale, N = *sys.argv[1:6], int(sys.argv[6]); os.makedirs(folder, exist_ok=True); folder = os.path.abspath(folder)
real = open; src = real(HERE+"/logo.py").read(); own = real(HERE+"/logojewel.py").read().replace("exec(compile(rest, HERE", 'rest = rest.replace("bpy.ops.render.render(write_still=True)", ""); exec(compile(rest, HERE')
sys.argv = ["logojewel.py", file, num, folder+"/x.png", spp, scale]; exec(compile(own, HERE+"/logojewel.py", "exec"))
stone = [o for o in S.objects if o.type not in ("LIGHT", "CAMERA") and o.parent is None]; root = link(bpy.data.objects.new("root", None))
for o in stone: o.parent = root
for o in S.objects:
    if o.type == 'LIGHT': o.visible_glossy = False   # turning, the flat front would show the lamps as pale slabs
S.render.use_persistent_data = True
for i in range(N):
    if os.path.exists(f"{folder}/{i:03d}.png"): continue
    a = 2*math.pi*i/N; root.rotation_euler = (math.radians(7)*math.sin(a+.9), 0, math.radians(15)*math.sin(a)); S.render.filepath = f"{folder}/{i:03d}.png"; bpy.ops.render.render(write_still=True)
