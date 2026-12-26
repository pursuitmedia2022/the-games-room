# The silk sash that ties itself across a tile when it is sold, paid and so on (Kevin 2026-12-26: "I dont mind the red sash one"), and its gold letters.
#   python sash.py <strip|fin|old> <out.png> <samples>     the empty sash, in red, green or blue
#   python sash.py letters <out.png> <samples> <out.json>  every letter once, on a grid, with its measurements for lib/capstage.js
from boardkit import *
from mathutils import Vector
import json
which, out, spp = sys.argv[1], os.path.abspath(sys.argv[2]), int(sys.argv[3]); S = bpy.context.scene
SILK = {"strip": ("#8e0418", "#ff8a90"), "fin": ("#035c33", "#7fe0a8"), "old": ("#0a2f86", "#8ab4ff")}
gg = M("#f3c35a", .14, metal=1); b = gg.node_tree.nodes["Principled BSDF"].inputs; b["Emission Color"].default_value = (*lin("#f0a92c"), 1); b["Emission Strength"].default_value = .32
W, HH, PX = 9.4, 7.2, 1000
if which != "letters":
    ang = math.radians(20); silk = M(SILK[which][0], .34, coat=0); b = silk.node_tree.nodes["Principled BSDF"].inputs
    b["Sheen Weight"].default_value = .12; b["Sheen Tint"].default_value = (*lin(SILK[which][1]), 1); b["Specular IOR Level"].default_value = .4; b["Anisotropic"].default_value = .7
    nu, nv, L = 260, 90, 4.0; hw = lambda u: 1.05+.12*abs(u/L)**2
    def pt(u, v, off=0):
        e = abs(u)/L; flat = 1-min(1, max(0, (e-.5)/.35)); k = (1-flat)
        y = -.45*(1-e**6)-.16*math.cos(v*math.pi/2)*(1-.3*e) - k*(.13*math.sin(v*9+u*.8)+.07*math.sin(v*17-u*1.3+1)) - .035*math.sin(v*5+u*1.1)*flat - .05*math.sin(u*1.5+v*1.2)
        if e > .93: y += ((e-.93)/.07)**2*.55
        return (u, y+off, u*math.tan(ang)+v*hw(u)-.12*(1-e**2))
    v = [pt(-L+2*L*i/nu, -1+2*j/nv) for i in range(nu+1) for j in range(nv+1)]; f = [(i*(nv+1)+j, (i+1)*(nv+1)+j, (i+1)*(nv+1)+j+1, i*(nv+1)+j+1) for i in range(nu) for j in range(nv)]
    me = bpy.data.meshes.new("s"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [True]*len(f)); me.materials.append(silk); link(bpy.data.objects.new("s", me))
    for vv, r in ((-.985, .05), (.985, .05), (-.84, .018), (.84, .018)): tube([pt(-L+2*L*i/110, vv, -.02) for i in range(111)], r, gg)
if which == "letters":
    from fontTools.ttLib import TTFont
    f = TTFont(FT+"/Federo-Regular.ttf"); cm = f.getBestCmap(); gs = f["hmtx"]; gl = f["glyf"]; em = f["head"].unitsPerEm
    chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-.!,"; COL, CELL, SIZE = 9, 1.0, .8; rows = -(-len(chars)//COL); W, HH, PX = COL*CELL, rows*CELL, 1440; q = SIZE/1.75; met = {}
    for n, c in enumerate(chars):
        o = txt(c, (0, 0, 0), SIZE, gg, "Federo", ex=.04*q, bev=.022*q); o.data.align_x = "LEFT"; o.data.align_y = "TOP_BASELINE"; bpy.context.view_layer.update()
        xs = [v[0] for v in o.bound_box]; g = gl[cm[ord(c)]]; k = (max(xs)-min(xs)-.044*q)/((g.xMax-g.xMin)/em); x0 = -W/2+n % COL*CELL+.12; z0 = HH/2-n//COL*CELL-.78
        o.location = (x0-min(xs), 0, z0); adv, lsb = gs[cm[ord(c)]]; met[c] = [round(adv/em*k, 4), round(x0-.022*q+W/2-n % COL*CELL-lsb/em*k+.022*q, 4)]   # how far on the next letter starts, and where in its cell this one does
    json.dump({"cols": COL, "rows": rows, "chars": chars, "size": SIZE, "base": .78, "met": met}, open(sys.argv[4], "w"))
light("AREA", (-6, -7, 6), (0, 0, 0), 620, "#fff0d8", 3, 3); light("AREA", (6, -6, 4), (0, 0, 0), 600, "#ffe6c0", 1.5, 5); light("AREA", (0, -9, -4), (0, 0, 0), 260, "#ffd9a0", 6, 2); light("AREA", (0, -10, 3), (0, 0, 0), 200, "#ffffff", 5, .5)
sky([(0, "#a07c50"), (.25, "#5a4630"), (.6, "#1c1814"), (1, "#5a4c40")], .32)
for o in S.objects:
    if o.type == "LIGHT": o.visible_camera = False
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); link(cam); cam.data.type = "PERSP"; cam.data.lens = 85; d = W*85/36; cam.location = (0, -d, 1.2); cam.rotation_euler = ((Vector((0, 0, 0))-cam.location).to_track_quat("-Z", "Y")).to_euler(); S.camera = cam

if which == "letters": cam.data.type = "ORTHO"; cam.data.ortho_scale = W; cam.location = (0, -20, 0); cam.rotation_euler = (math.pi/2, 0, 0)
S.render.engine = "CYCLES"; S.cycles.samples = spp; S.cycles.use_denoising = True; S.render.film_transparent = True; S.render.resolution_x = PX; S.render.resolution_y = round(PX*HH/W); S.render.resolution_percentage = 100
S.view_settings.view_transform = "Standard"; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"; S.render.filepath = out; bpy.ops.render.render(write_still=True)
