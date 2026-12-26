# Shared bits for the themed end-of-game pages (Kevin 2026-12-25). Built on Motive's quick shapes and The Last Million's banknotes.
# Every scene is framed the same way: 1600 x 900, 36 px to a unit at y = 0, x = 0 sits at 640 px (the high scores are on the right),
# z = 0 at 745 px. Kevin 2026-12-25: "Too big mind you. Also maybe a bit less detail. Thry are a bit crowded looking": one main idea a set, lots of air. The camera looks straight on from above, so upright things stay upright. x right, y away, z up.
import sys, os; HD = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HD+"/../motive", HD+"/../one-take-story"]
from rooms import *; from math import sin, cos, pi, hypot
CX, SP = 640, 2.96                    # screen x of the middle; gap between the seven runners-up
SEATS = [(i-3)*SP for i in range(7)]  # 2nd to 8th, left to right
E = 11.0  # Kevin 2026-12-25: "self contained sets on the screen not going all the way to the edges": a set is 2 x E wide, with nothing round it
P, FRONT = {}, []                     # marks for the page; things that stand in front of the chips
def front(fn, *a, **k): o = new(fn, *a, **k); FRONT.extend(o); return o
def cam(D=46, h=13.5, zc=8.2, W=1600, H=900, cx=CX, k=36):
    w = W/k; o = camera((0, -D, h), (0, 0, h), 36*D/w); o.data.sensor_fit = "HORIZONTAL"; o.data.sensor_width = 36; o.data.shift_x = .5-cx/W; o.data.shift_y = (zc-h)/w; return o
def curve(polys, d, m, loc=(0, 0, 0), b=.04, rot=(pi/2, 0, 0)):
    """flat outline (x, z), holes after the first, pulled out by d towards the back; facing the camera"""
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"; c.extrude = d/2; c.bevel_depth = b; c.bevel_resolution = 2
    for q in polys: s = c.splines.new("POLY"); s.points.add(len(q)-1); [setattr(s.points[i], "co", (x, z, 0, 1)) for i, (x, z) in enumerate(q)]; s.use_cyclic_u = True
    o = link(bpy.data.objects.new("c", c)); o.rotation_euler = rot; o.location = (loc[0], loc[1]+d/2, loc[2]); c.materials.append(m); return o
def arch(x, z, w, h, n=20, k=1):
    """a round-topped opening: w wide, h high"""
    r = w/2; return [(x-r, z), (x+r, z)]+[(x+r*cos(t*pi/n), z+h-r*k+r*k*sin(t*pi/n)) for t in range(n+1)]
def lathe(prof, m, n=64, loc=(0, 0, 0), s=(1, 1, 1), rot=None):
    v = [(r*cos(2*pi*i/n), r*sin(2*pi*i/n), z) for r, z in prof for i in range(n)]; k = len(prof)
    me = bpy.data.meshes.new("l"); me.from_pydata(v, [], [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(k-1) for i in range(n)]); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True]*len(me.polygons))
    o = link(bpy.data.objects.new("l", me)); o.location = loc; o.scale = s; o.modifiers.new("e", "EDGE_SPLIT").split_angle = .7
    if rot: o.rotation_euler = rot
    return o
def text(s, loc, size, m, ext=.04, font=None, rot=(pi/2, 0, 0)):
    c = bpy.data.curves.new("t", "FONT"); c.body = s; c.size = size; c.extrude = ext; c.align_x = c.align_y = "CENTER"; c.materials.append(m)
    if font: c.font = bpy.data.fonts.load(font, check_existing=True)
    o = link(bpy.data.objects.new("t", c)); o.location = loc; o.rotation_euler = rot; return o
def blocks(base, dark, cols=6, rows=10, seed=5, var=.3, N=768):
    """stone blocks"""
    r = np.random.RandomState(seed); a = np.zeros((N, N, 3), np.float32)+np.array(lin(dark)); B, D = np.array(lin(base)), np.array(lin(dark)); H, W = N/rows, N/cols
    fine = np.asarray(__import__("PIL.Image", fromlist=["Image"]).fromarray((r.rand(96, 96)*255).astype(np.uint8)).resize((N, N), 3)).astype(np.float32)/255
    for j in range(rows):
        for i in range(-1, cols+1):
            x0 = int(i*W+(j % 2)*W/2); y0 = int(j*H); q = r.rand()*var; c = B*(1-q)+D*q; a[y0+3:int(y0+H)-3, max(0, x0+3):max(0, min(N, int(x0+W)-3))] = c
    return a*(.78+.44*fine[..., None])
# ---- money
_coin = None
def coin(p, rot=(0, 0, 0), s=1, m=None):
    global _coin
    if _coin is None:
        n = 28; pr = [(0, .03), (.24, .03), (.25, .018), (.31, .018), (.32, .035), (.36, .035), (.375, .02), (.375, -.02), (.36, -.035), (0, -.035)]; o = lathe(pr, m or mat("#ffcb45", .3, 1), n); _coin = o.data; bpy.data.objects.remove(o)
    o = link(bpy.data.objects.new("coin", _coin)); o.location = p; o.rotation_euler = rot; o.scale = (s,)*3; return o
def heap(x, y, z, w, d, h, n, seed=1, s=1, gems=0):
    """a pile of gold: a rounded mound of loose coins"""
    r = random.Random(seed); ball((x, y, z), 1, M("#d89a20", .4, metal=.9), (w*.93, d*.93, h*.93), 40)
    for i in range(n):
        a = r.uniform(0, 2*pi); q = r.random()**.5*1.04; H = h*max(0, 1-q*q)**.5; nx, ny = cos(a)*q*h/w*1.1, sin(a)*q*h/d*1.1
        coin((x+cos(a)*q*w, y+sin(a)*q*d, z+H+.03), (-ny*.9+r.uniform(-.45, .45), nx*.9+r.uniform(-.45, .45), r.uniform(0, 6)), s*r.uniform(.9, 1.1))
    for i in range(gems):
        a = r.uniform(pi, 2*pi); q = r.uniform(.15, .85); c = ("#e01838", "#1c7af0", "#18b060", "#b040f0")[i % 4]; g = lathe([(0, -.24), (.24, .04), (.16, .16), (0, .16)], M(c, .05, coat=1, metal=.35, emit=.12), 8, (x+cos(a)*q*w, y+sin(a)*q*d, z+h*(1-q*q)**.5+.16), (s*1.1,)*3, (r.uniform(-.5, .5), r.uniform(-.5, .5), 0)); g.data.polygons.foreach_set("use_smooth", [False]*len(g.data.polygons))
def bag(x, y, z, s=1, turn=0, lean=0, c="#c79a5b", sign="$", tie="#a3122c", open_=False):
    """a fat sack of money tied at the neck"""
    def go():
        m = M(c, .85, noise=.22, nscale=5, bump=.25)
        lathe([(0, 0), (.62, .02), (.9, .16), (1.04, .5), (1.0, .92), (.78, 1.3), (.42, 1.58), (.27, 1.72), (.3, 1.82), (.5, 2.04), (.56, 2.2), (.44, 2.16), (.2, 1.95)], m, 48)
        for i in range(12): a = i*pi/6; cyl((.29*cos(a), .29*sin(a), 1.7), (.62*cos(a+.1), .62*sin(a+.1), 1.38), .05, m, .02, 8); cyl((.25*cos(a), .25*sin(a), 1.8), (.55*cos(a), .55*sin(a), 2.2), .07, m, .05, 8)
        torus((0, 0, 1.74), .29, .06, M(tie, .7)); cyl((.1, -.32, 1.72), (.34, -.62, 1.36), .035, M(tie, .7), n=8); cyl((-.06, -.32, 1.72), (-.2, -.6, 1.3), .035, M(tie, .7), n=8)
        if sign: text(sign, (0, -1.02, .74), .98, M("#3a2410", .8), .03)
    e = group(new(go), (x, y, z), (0, lean, turn)); e.scale = (s,)*3; return e
def chest(x, y, z, s=1, turn=0, seed=1, lid=1.9, gems=5):
    def go():
        w, i = M("#6e3a18", .55, noise=.35, nscale=3), GOLD(); box(-1.5, 1.5, -.9, .9, 0, 1.2, w, .06)
        for q in (-1.35, 0, 1.35): box(q-.13, q+.13, -.96, .96, -.02, 1.24, i, .03)
        box(-1.56, 1.56, -.97, .97, 1.08, 1.24, i, .03); box(-.24, .24, -1.05, -.9, .7, 1.2, i, .04); cyl((0, -1.06, .95), (0, -1.0, .95), .07, M("#2a1408", .6), n=12)
        def l():
            n = 12; v = [(q, .9*cos(t*pi/n), .85*sin(t*pi/n)) for q in (-1.5, 1.5) for t in range(n+1)]; me = bpy.data.meshes.new("l"); k = n+1; me.from_pydata(v, [], [(t, t+1, k+t+1, k+t) for t in range(n)]+[tuple(range(k)), tuple(range(k, 2*k))[::-1]]); me.materials.append(w); link(bpy.data.objects.new("l", me))
            for q in (-1.35, 0, 1.35): o = torus((q, 0, 0), .9, .09, i, (0, pi/2, 0)); o.scale = (.95, 1, 1.6)
        g = group(new(l), (0, .9, 1.24), (-lid, 0, 0)); [setattr(o, "location", (o.location[0], o.location[1]-.9, o.location[2])) for o in g.children]
        heap(0, 0, 1.0, 1.35, .8, .75, 110, seed, .8, gems)
    e = group([o for o in new(go) if o.parent is None], (x, y, z), (0, 0, turn)); e.scale = (s,)*3; return e
_note = None
def cash(p, rz=0, rx=0, ry=0, s=1):
    """a banded brick of our own plain green notes, 1.5 x .66 x .24"""
    global _note
    if _note is None:
        src = open(HD+"/../million/scenes.py").read(); a = src.index("def notetex"); b = src.index("def cash("); g = dict(globals()); exec(src[a:b], g); _note = g["bundle_mesh"]()
    o = link(bpy.data.objects.new("c", _note)); o.location = p; o.rotation_euler = (rx, ry, rz); o.scale = (s,)*3; return o
def cashpile(x, y, z, rows=((4, 3), (3, 3), (2, 2), (1, 1)), s=1, seed=1, j=.2):
    r = random.Random(seed)
    for k, (a, b) in enumerate(rows):
        for i in range(a):
            for q in range(b): cash((x+((i-(a-1)/2)*1.56+r.uniform(-j, j))*s, y+((q-(b-1)/2)*.72+r.uniform(-j, j)*.4)*s, z+(.13+k*.25)*s), r.uniform(-j, j), s=s)
def out(name, scale, spp, d, W=1600, H=900, expo=0, box=None, look="AgX - Medium High Contrast"):
    """<name>.png with everything, and <name>-front.png with only what stands in front of the chips (lit by the whole scene)"""
    S = bpy.context.scene
    if box: S.render.use_border = S.render.use_crop_to_border = True; S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = box[0], box[1], 1-box[3], 1-box[2]
    S.render.film_transparent = True; S.render.image_settings.color_mode = "RGBA"; render(f"{d}/{name}.png", W, H, scale, spp, expo, look, pts=P)
    if FRONT:
        keep = set(FRONT)
        for o in bpy.data.objects: o.visible_camera = o in keep or (o.parent in keep)
        S.render.film_transparent = True; S.render.image_settings.color_mode = "RGBA"; render(f"{d}/{name}-front.png", W, H, scale, spp, expo, look)
def postex(arr, size=9, rough=.85, bump=.35):
    """a picture laid flat over anything facing the camera: size units to one repeat"""
    m = texmat(arr, rough, bump=bump); nt = m.node_tree; g = nt.nodes.new("ShaderNodeNewGeometry"); s = nt.nodes.new("ShaderNodeSeparateXYZ"); c = nt.nodes.new("ShaderNodeCombineXYZ"); v = nt.nodes.new("ShaderNodeVectorMath"); v.operation = "SCALE"; v.inputs[3].default_value = 1/size
    nt.links.new(g.outputs["Position"], s.inputs[0]); nt.links.new(s.outputs[0], c.inputs[0]); nt.links.new(s.outputs[2], c.inputs[1]); nt.links.new(c.outputs[0], v.inputs[0]); [nt.links.new(v.outputs[0], t.inputs[0]) for t in list(nt.nodes) if t.type == "TEX_IMAGE"]; return m
def sprite(f, loc, w, rot=(pi/2, 0, 0), emit=0, crop=None):
    """one of the app's own see-through pictures as a flat card, w units wide"""
    from PIL import Image; im = Image.open(HD+"/../../site/"+f).convert("RGBA"); im = im.crop(crop) if crop else im; a = np.asarray(im).astype(np.float32)/255; h, W = a.shape[:2]
    i = bpy.data.images.new("s", W, h, alpha=True); i.pixels.foreach_set(a[::-1].ravel()); i.pack(); m = bpy.data.materials.new("s"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; t = nt.nodes.new("ShaderNodeTexImage"); t.image = i; nt.links.new(t.outputs[0], b.inputs["Base Color"]); nt.links.new(t.outputs[1], b.inputs["Alpha"]); b.inputs["Roughness"].default_value = .7
    if emit: nt.links.new(t.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = emit
    H = w*h/W; me = bpy.data.meshes.new("s"); me.from_pydata([(-w/2, -H/2, 0), (w/2, -H/2, 0), (w/2, H/2, 0), (-w/2, H/2, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[k], "uv", q) for k, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m); o = link(bpy.data.objects.new("s", me)); o.location = loc; o.rotation_euler = rot; return o
def planktex(base, dark, n=6, seed=3, N=768):
    r = np.random.RandomState(seed); a = np.zeros((N, N, 3), np.float32); B, D = np.array(lin(base)), np.array(lin(dark)); x = np.arange(N); H = N//n
    for i in range(n):
        q = r.rand()*.35; a[i*H:(i+1)*H] = B*(1-q)+D*q
        for _ in range(46): y = i*H+r.randint(3, H-3); f = np.clip(np.sin((x/N*2+r.rand()*6)*pi*r.randint(1, 4)), 0, 1)[:, None]*r.rand()*.35; a[y] = a[y]*(1-f)+D*f; a[y-1] = a[y-1]*(1-f*.5)+D*f*.5
        a[i*H:i*H+3] = D*.6
    return a
