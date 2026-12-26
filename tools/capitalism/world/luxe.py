# Kevin's own board (the one in the game), made of real materials: python luxe.py <layout.json> <out.png> <scale%> <samples> [glass|full]
# atlas nosign full = the tiles only, for the game; notiles full = only the glass, for the background.
# The camera looks straight down, so the game's own lettering sits exactly on top of the picture.
from boardkit import *
D = json.load(open(sys.argv[1])); out, scale, spp = sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); g = M("#f3c35a", .16, metal=1)
FULL = "full" in sys.argv; GL = FULL or "glass" in sys.argv   # Kevin: the whole board in black glass, no green middle
BW, BH = D["BW"], D["BH"]; X = lambda x: (x-BW/2)/100; Y = lambda y: (BH/2-y)/100
def plate(x0, x1, y0, y1, r, z0, z1, m, b): o = rrect((x1-x0)/2, (y1-y0)/2, r, z0, z1, m, b); o.location = ((x0+x1)/2, (y0+y1)/2, 0); return o
felt = M("#0b4a2e", .95, noise=.12, nscale=60, bump=.12); box(-20, 20, -14, 14, -.4, 0 if FULL else -.3, M("#020304", .05, coat=1) if FULL else felt, 0)   # full: the glass is the whole screen
FULL or rrect(X(BW)+.17, Y(0)+.17, .2, -.3, 0, M("#020304" if GL else "#04130c", .05 if GL else .12, coat=1), .05)
inx, iny = X(BW)-1.24-.1, Y(0)-1.12-.1; FULL or rrect(inx, iny, .1, -.02, .012, g, .008); FULL or rrect(inx-.022, iny-.022, .085, 0, .018, M("#020304", .05, coat=1) if GL else M("#0c5637", .9, noise=.1, nscale=60, bump=.1), .004)
SAT = {"#c27a4a": "#e0661a"}
GOLDC = D["sp"][31]["col"]
def mix(a, b, t): A, B = [[int(c[i:i+2], 16) for i in (1, 3, 5)] for c in (a, b)]; return "#%02x%02x%02x" % tuple(round(p*(1-t)+q*t) for p, q in zip(A, B))
for i, (x, y, w, h, side) in enumerate([] if "notiles" in sys.argv else D["RECTS"]):
    x0, x1, y1, y0 = X(x+2.5), X(x+w-2.5), Y(y+2.5), Y(y+h-2.5); c = D["sp"][i]["col"]; e = .02 if side != "c" else .03; t = .17
    plate(x0, x1, y0, y1, .065, 0, .085, g, .022)
    a, b, p, q = x0+e, x1-e, y0+e, y1-e; body = M(mix("#030405", c, .3 if FULL else .15), .08, coat=1) if GL and c else M("#030405", .06, coat=1) if GL else M(mix("#04140d" if c != GOLDC else "#1d0f02", c, .32 if c != GOLDC else .24) if c else "#050f0b", .2, metal=.25, coat=1)
    if not c: plate(a, b, p, q, .05, .03, .1, body, .018); continue
    band = M(mix(c, SAT.get(c, c), .5), .16, metal=.35, coat=1); l = .012
    A, B = {"top": ((a, b, p+t+l, q), (a, b, p, p+t)), "bottom": ((a, b, p, q-t-l), (a, b, q-t, q)), "right": ((a+t+l, b, p, q), (a, a+t, p, q)), "left": ((a, b-t-l, p, q), (b-t, b, p, q))}[side]
    plate(*A, .045, .03, .1, body, .018); plate(*B, .045, .03, .115, band, .028)
gi = M("#ffcf63", .3, metal=.85, emit=.12)
for ic in [] if "notiles" in sys.argv else D["icons"]:
    o = tube([(X(a-8), Y(b-8), .108) for a, b in ic["pts"]], ic["w"]/200*1.55, gi, 8); 
if "nosign" not in sys.argv: welcome((0, .22, .1), 1.02, M("#ffcb58", .3, metal=.9, emit=.3) if GL else M("#f3b843", .24, metal=1), rot=(0, 0, math.radians(1.5)), ex=.03).data.bevel_depth = .012
# studio light: a ceiling of soft strips that only the shine can see
n = 256; u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, n)); d = u*.86+v*.5; STR = ((.38, .08, .55), (.50, .02, .5), (.57, .006, .45), (.86, .07, .42), (.96, .01, .5)) if GL else ((.44, .09, .22), (.56, .012, .2), (.9, .09, .2), (1.0, .012, .16)); a = np.full((n, n, 3), .02, np.float32)
for c, w, k in STR: a += (np.exp(-np.abs((d-c)/w)**2.4)*k)[..., None]*np.array([1, .95, .86])
m = texmat(a.astype(np.float32), 1, 2.4)
me = bpy.data.meshes.new("ceil"); me.from_pydata([(-20, -13, 18), (20, -13, 18), (20, 13, 18), (-20, 13, 18)], [], [(0, 3, 2, 1)]); uv = me.uv_layers.new(); [setattr(uv.data[k], "uv", q) for k, q in enumerate(((0, 0), (0, 1), (1, 1), (1, 0)))]; me.materials.append(m); o = link(bpy.data.objects.new("ceil", me)); o.visible_camera = False; o.visible_diffuse = False; o.visible_shadow = False
light("AREA", (-11, 9, 7) if GL else (-7, 6, 7), (0, 0, 0), 1500 if GL else 900, "#ffe9c8", 4); light("AREA", (13, 8, 6) if FULL else (8, 5, 6), (0, 0, 0), 900 if FULL else 420, "#d8e6ff", 3); light("AREA", (0, -9, 5), (0, 0, 0), 350, "#fff0d8", 4); light("SPOT", (0, 0, 14), (0, 0, 0), 2000, "#fff2dc", 1, spot=60, blend=1); sky([(0, "#b89468"), (.35, "#5a4c40"), (1, "#181a1c")], .7)
if GL:
    for o in S.objects:
        if o.type == "LIGHT" and o.data.type == "SPOT": o.visible_glossy = False   # or the glass shows the lamp
PTS["a"] = (X(-8), Y(-8), .1); PTS["b"] = (X(BW+8), Y(BH+8), .1)
PX = 1150/11.06; H = 26; W = 1600/PX; lens = 36*H/W; cx, cy = (800-(48+575))/PX, -(450-(104+360))/PX   # board 1150 wide, 48 from the left, 104 down
if "atlas" in sys.argv:   # just the board, edge to edge, for the game (pack.py cuts the tiles out)
    W = (BW+16)/100; c = camera((0, -.0001, H), (0, 0, 0), 36*H/W); c.rotation_euler = (0, 0, 0); c.data.sensor_fit = "HORIZONTAL"; render(out, BW+16, BH+16, scale, spp, .25)
else: c = camera((cx, cy-.0001, H), (cx, cy, 0), lens); c.rotation_euler = (0, 0, 0); render(out, 1600, 900, scale, spp, .25, pts=PTS)
