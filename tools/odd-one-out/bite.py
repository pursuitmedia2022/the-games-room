# python bite.py <side|front> <jaw 0..1> <bend> <scale%> <samples> <out.png>   the biting shark, whole (tail and all), its mouth as far open as jaw says.
# side: nose up, belly to the right, as in over.py's shark. front: seen from its belly side and a little above, plus <out>-lip.png: only the lower jaw, which goes in front of whoever is in the mouth
import sys, os; HD = os.path.dirname(os.path.abspath(__file__)); view, J, BEND, scale, spp, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]; OUT = out
src = open(HD+"/over.py").read(); sys.argv = ["over.py", "none", str(scale), str(spp), "/tmp"]; exec(src[:src.index("def tvcam")].replace("os.path.dirname(os.path.abspath(__file__))", "HD"))
exec(src[src.index("def ortho"):src.index('\nif name.startswith("sea")')]); exec(src[src.index("def smooth"):src.index('if name == "shark"')]); exec(src[src.index("    def loft"):src.index("    top, mid_, bel")].replace("\n    ", "\n")[4:])
top, bel = np.array(lin("#3d5a78")), np.array(lin("#f2f3ee")); sw = lambda k: (lambda t: top*(1-t)+bel*t)(1/(1+math.exp(-k*9)))
GUMS = np.array(lin('#a3182c')); soft = lambda v: min(1, max(0, v/.06+.5))
def roof(x, y, z):
    "how much of a point is the red roof of the mouth"
    t = (z-2.62)/2.08; return soft(z-2.25)*soft(x-(.24-.62*t+.12*abs(y)))*soft(.96*(1-max(0, t)**2.2)-abs(y)) if z > 2.1 else 0
body = lambda x, y, z: (lambda r: GUMS*r+(1-r)*skin(x, y, z))(roof(x, y, z))
skin = lambda x, y, z: sw(x-.12+.10*sin(z*3.1)+.12*abs(y)-(0 if z < 3 else (z-3)*-.05))
new = set(bpy.data.objects); LOW = []
loft([(-.42, -7.2, .13, .12, 0), (-.42, -6.2, .24, .2, 0), (-.4, -4.6, .5, .44, 0), (-.35, -2.6, .82, .74, 0), (-.2, -1.2, 1.02, .94, 0), (-.05, .4, 1.16, 1.04, 0), (-.05, 1.7, 1.12, 1.04, .05), (-.32, 2.6, .86, .98, .12), (-.5, 3.4, .68, .86, .16), (-.62, 4.15, .5, .66, .2), (-.7, 4.75, .3, .4, .24), (-.74, 5.05, .06, .08, .26)], body)
tooth = mat("#fffaf0", .2, coat=1); red = mat("#8c1424", .35, coat=.6)
def low(fn, *a, **k): b = set(bpy.data.objects); r = fn(*a, **k); LOW.extend(set(bpy.data.objects)-b); return r
low(loft, [(.35, 1.5, .7, .9, -.25), (.75, 2.2, .5, .84, -.45), (1.15, 2.85, .33, .68, -.55), (1.5, 3.4, .2, .46, -.6), (1.68, 3.68, .05, .12, -.62)], lambda x, y, z: bel*.98)
ball((.36-.3*(1-J), 0, 2.3), 1, red, (.62, .8, .85)); low(ball, (.74, 0, 2.65), 1, mat("#e0566a", .3, coat=.8), (.3, .42, .8), rot=(0, .55, 0))
def teeth(rim, n, s):
    for i in range(n): a = -.96+1.92*i/(n-1); x, y, z, dx, dz = rim(a); k = s*(.75+.35*cos(a*1.4)); cyl((x, y, z), (x+dx*k, y*.97, z+dz*k), .085*s/.3, tooth, 0, 12)
teeth(lambda a: (lambda t: (.36-.62*t-.04, (-1 if a < 0 else 1)*(.90*(1-t**2.2)+.10), 2.62+t*2.08, .92, -.12))(1-abs(a)), 21, .36)
low(teeth, lambda a: (lambda t: (.42+1.02*t, (-1 if a < 0 else 1)*(.78*(1-t**2.2)+.08), 2.35+t*1.22, -.62, .62))(1-abs(a)), 17, .3)
for d in (-1, 1):
    ball((-.42, d*.83, 3.35), .15, mat("#0b0c10", .08, coat=1)); ball((-.45, d*.95, 3.42), .04, mat("#fff", emit=3)); cable([(-.62, d*.84, 3.33), (-.52, d*.88, 3.55), (-.3, d*.85, 3.57), (-.16, d*.8, 3.46)], .045, mat("#2c4258", .5), True)
    [cable([(-.35, d*1.0, .55+k*.2), (.0, d*1.075, .5+k*.2), (.3, d*1.03, .62+k*.2)], .028, mat("#26384c", .8), True) for k in range(4)]
def finm(V, th, m, loc, rot):
    V = smooth(V); n = len(V); q = 7; mz = max(p[1] for p in V); cx = sum(p[0] for p in V)/n
    me = bpy.data.meshes.new("f"); me.from_pydata([(a, s*th*(1-.85*b/mz), b) for s in (-1, 1) for a, b in V], [], [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)]); me.materials.append(m); o = link(bpy.data.objects.new("f", me)); o.location = loc; o.rotation_euler = rot; return bev(o, .05, 4)
g = mat("#3d5a78", .32, coat=.6); D = [(-.75, 0), (-.5, .55), (-.1, 1.15), (.32, 1.55), (.42, 1.5), (.3, .95), (.4, .4), (.62, 0)]
finm(D, .13, g, (-1.0, 0, -.1), (0, -pi/2, 0)); finm([(a*1.05, b*1.3) for a, b in D], .11, g, (.25, -.92, -.1), (1.15, .75, 0)); finm([(a*1.05, b*1.3) for a, b in D], .11, g, (.25, .92, -.1), (-1.15, .75, 0))
T = [(-.32, 0), (-.5, .7), (-.95, 1.6), (-.82, 1.72), (-.2, 1.15), (.3, .5), (.36, 0)] # the tail, two halves of it
TL = [(-7.0+z*-1, x) for x, z in T]; finm([(a, b*1.15) for a, b in T], .09, g, (-.42, 0, -7.0), (0, -pi/2, 0)); o = finm([(-a, b*.85) for a, b in T], .09, g, (-.42, 0, -7.0), (0, pi/2, 0))
finm([(a*.4, b*.4) for a, b in D], .06, g, (-.85, 0, -4.4), (0, -pi/2, 0)); bpy.context.view_layer.update()
# close the jaw, then bend the body: every point moves, so it stays smooth
A = (1-J)*.62; hx, hz = .12, 1.55
from mathutils import Matrix, Vector
objs = [o for o in bpy.data.objects if o not in new and o.type in ("MESH", "CURVE")]
dg = bpy.context.evaluated_depsgraph_get()
for o in objs:
    e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e); me.transform(o.matrix_world); co = np.empty(len(me.vertices)*3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    if o in LOW and A:
        x, z = co[:, 0]-hx, co[:, 2]-hz; w = np.clip((z+.1)/.7, 0, 1) if len(co) > 3000 else 1; c, s = np.cos(A*w), np.sin(A*w); co[:, 0], co[:, 2] = hx+x*c-z*s, hz+x*s+z*c
    # the body curls like a jumping fish
    z = co[:, 2]; u = np.where(z < 1, 1-z, 0); th = BEND*u*u/60; co[:, 0] += BEND*u*u*.055; co[:, 2] += th*u*.12
    me.vertices.foreach_set("co", co.ravel()); me.update(); k = link(bpy.data.objects.new("m", me)); 
    if o in LOW: LOW[LOW.index(o)] = k
    bpy.data.objects.remove(o)
out = OUT; sky([(0, "#4fc0c8"), (.5, "#ffd8b8"), (1, "#8fb4f0")], .75)
if view == "side":
    W, H = 1000, 1500; light("AREA", (-5, -7, 9), (0, 0, 2.5), 900, "#ffe6c0", 3); light("AREA", (6, -6, 3), (0, 0, 2), 420, "#ffd8c0", 4); light("AREA", (0, -5, -3), (0, 0, 1), 260, "#8ae0e0", 5); ortho((3, -30, 1), (.3, 0, -1.55), 14.2)
else:
    W, H = 1000, 1300; light("AREA", (12, -7, 11), (0, 0, 2.5), 1500, "#ffe6c0", 4); light("AREA", (12, 8, 3), (0, 0, 1), 420, "#bfe6ff", 5); light("AREA", (9, 0, -5), (0, 0, 0), 260, "#8ae0e0", 5); ortho((30, 0, 21), (.2, 0, 1.35), 8.2)
S = bpy.context.scene; S.render.film_transparent = True; render(out, W, H, scale, spp, .1, "None", {}, "Khronos PBR Neutral")
if view == "front":
    for o in bpy.data.objects: o.visible_camera = o in LOW
    render(out.replace(".png", "-lip.png"), W, H, scale, spp, .1, "None", {}, "Khronos PBR Neutral")
