# Three richer studios for Live at Eight (Kevin 2026-12-28: "elevate the artwork for the environment"). python looks.py <theatre|city|arena> <samples> <out.png> [scale%]
# Same camera, screen and stage as studio.py, so the game's screen, players and lights still line up. 2000 x 1260 at 100%.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from math import sin, cos, pi
look, spp, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]; scale = int(sys.argv[4]) if len(sys.argv) > 4 else 100; reset(); r = random.Random(8)
neon = lambda c, e=7: mat(c, .4, emit=e); k = mat("#0d0b16", .35, .5); au = mat("#e2a640", .24, 1); bulb = neon("#ffdf9e", 9)
def ribbon(pts, w, d, m, y):  # a flat band that follows pts (x, z), w wide, d deep
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]): L = math.hypot(x1-x0, z1-z0); box((x0+x1)/2-L/2-.02, (x0+x1)/2+L/2+.02, y, y+d, (z0+z1)/2-w/2, (z0+z1)/2+w/2, m, 0, rot=(0, -math.atan2(z1-z0, x1-x0), 0))
def screen(c="#ffb52e", e=8):
    box(-8.6, 8.6, 13, 13.6, 3.6, 13.0, mat("#1b1058", .4), .1); [box(*q, neon(c, e), .05) for q in ((-8.9, 8.9, 12.8, 13.1, 13.0, 13.25), (-8.9, 8.9, 12.8, 13.1, 3.35, 3.6), (-8.9, -8.65, 12.8, 13.1, 3.35, 13.25), (8.65, 8.9, 12.8, 13.1, 3.35, 13.25))]
def stage(body, ring, ring2, top=None):
    cyl((0, 5, 0), (0, 5, .5), 14.5, top or mat(body, .12, .1, coat=1), n=160, b=.05); torus((0, 5, .5), 14.5, .07, neon(ring, 9)); torus((0, 5, .03), 15.1, .05, neon(ring2, 7))
def rig():
    for y in (3.4, 4.2): cyl((-26, y, 14.6), (26, y, 14.6), .08, k)
    for i in range(29): x = -25.2+i*1.8; cyl((x, 3.4, 14.6), (x+.9, 4.2, 14.6), .05, k); (i % 2 == 0) and (cyl((x, 3.6, 14.4), (x, 3.0, 13.5), .3, k, .36), cyl((x, 3.0, 13.5), (x, 2.97, 13.46), .3, neon("#ffe9c2", 12)))
if look == "theatre":
    sky([(0, "#2a0d3e"), (1, "#12061e")], .35); box(-60, 60, 18, 18.4, 0, 60, mat("#5a1c9a", .7, noise=.25), 0); box(-60, 60, -40, 30, -.4, 0, mat("#150a22", .1, .2, coat=1), 0)
    for i in range(41):  # a gold sunburst behind the screen
        a = pi*(.0+i/40); ln = 17+(i % 2)*3; box(-.0, ln, 16.6, 16.8, -.1-.05*(i % 2), .1+.05*(i % 2), au if i % 2 else neon("#ff9a3c", 2.2), 0, rot=(0, -a, 0)).location = (cos(a)*(ln/2+6), 16.7, 6+sin(a)*(ln/2+6))
    for q in (-1, 1):  # stepped gold and purple pillars with bulbs, then velvet curtains
        for i, (x, w, h) in enumerate(((10.6, 1.1, 14.6), (12.7, .9, 13.2), (14.5, .8, 11.8))):
            box(q*x-w/2*1.0, q*x+w/2, 12.4+i*.1, 13.2+i*.1, 0, h, mat("#5a1f8a", .25, .2, coat=1), .06); [box(q*x+s*w/2-.06, q*x+s*w/2+.06, 12.3+i*.1, 12.5+i*.1, 0, h+.1, au, .03) for s in (-1, 1)]; box(q*x-w/2-.15, q*x+w/2+.15, 12.2+i*.1, 13.3, h, h+.3, au, .06)
            for j in range(int(h/.95)): ball((q*x, 12.3+i*.1, .7+j*.95), .15, bulb, n=14)
        P = []; F = []; n = 260; vel = mat("#8a1246", .75, coat=.05); vel.node_tree.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = .8
        for j in range(25):
            f = j/24; pull = 1-.27*math.exp(-((f-.33)/.13)**2)-.12*max(0, .33-f)
            for i in range(n): u = i/(n-1); x = 15.4+(u*13)*pull+ (1-pull)*13; P.append((q*x, 10.6+.55*sin(u*62)*(.6+.4*pull)-u*2.4, f*15.6))
        F = [(j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i) for j in range(24) for i in range(n-1)]; me = bpy.data.meshes.new("c"); me.from_pydata(P, [], F); me.materials.append(vel); me.polygons.foreach_set("use_smooth", [True]*len(F)); link(bpy.data.objects.new("c", me))
        light("AREA", (q*18, 2, 1), (q*20, 10, 8), 900, "#ff5a8a", 6, 2); light("AREA", (q*12, 8, .6), (q*13, 13, 9), 500, "#c98cff", 5, 1)
    for i in range(6): z1 = 3.0-i*.5; y = 13.4-i*.75; box(-9.6-i*.35, 9.6+i*.35, y-.75, 13.6, z1-.5, z1, mat("#4a1b7a", .15, .2, coat=1), .03); box(-9.6-i*.35, 9.6+i*.35, y-.79, y-.72, z1-.13, z1-.03, neon("#ffc76a", 4), 0)
    screen("#ffc24a", 6); [ball((x, 12.75, z), .17, bulb, n=14) for z in (3.1, 13.55) for x in [-8.9+17.8*i/24 for i in range(25)]]; [ball((q*9.2, 12.75, 3.1+10.45*i/14), .17, bulb, n=14) for q in (-1, 1) for i in range(1, 14)]
    stage("#1a0d33", "#ffb84a", "#ff4fa0"); [torus((0, 5, .505), 14.5*f, .03, au) for f in (.93, .55)]
    for i in range(48): a = i*pi/24; (i % 2) and box(-.02, 5.0, -.02, .02, .5, .512, au, 0, rot=(0, 0, a)).__setattr__("location", (cos(a)*10.7, 5+sin(a)*10.7, .506))
    light("AREA", (0, -14, 14), (0, 3, 0), 1500, "#ffc9a0", 18, 6); light("AREA", (0, 9, 15), (0, 17, 6), 2600, "#d070ff", 30, 3); light("AREA", (0, 14, .5), (0, 18, 9), 1500, "#ff8a5a", 34, 1); light("SPOT", (0, -9, 15), (0, 0, 1), 5000, "#ffe0c0", .5, spot=70)
elif look == "city":
    sky([(0, "#ff7aa0"), (.12, "#7a3ac0"), (.4, "#1c1470"), (1, "#080526")], .55); box(-60, 60, -40, 21, -.4, 0, mat("#0c1230", .09, .3, coat=1), 0); box(-300, 300, 21, 300, -2, -.5, mat("#141048", .25, .2), 0)
    def tower(x, y, w, h, c, wc, seed):
        q = random.Random(seed); nx, nz = max(3, int(w/.42)), int(h/.5); a = np.zeros((nz*6, nx*6, 3), np.float32); a[:] = lin(c)
        e = np.zeros_like(a)
        for i in range(nx):
            for j in range(nz):
                if q.random() < .34: e[j*6+1:j*6+5, i*6+1:i*6+5] = np.array(lin(q.choice(wc)))*q.uniform(.35, 1)
        o = box(x-w/2, x+w/2, y, y+2, 0, h, texmat(a+e, .5, 1.5, e, interp="Closest"), 0, uv=1); u = o.data.uv_layers[0].data
        for p in o.data.polygons:
            for li in p.loop_indices: v = o.data.vertices[o.data.loops[li].vertex_index].co; u[li].uv = ((v.x+w/2)/w, (v.z+h/2)/h)
    W = ["#ffd98a", "#ffc05a", "#9fe0ff", "#fff2cf"]
    for i in range(26): tower(-50+i*4+r.uniform(-.8, .8), 62, r.uniform(3, 4.6), r.uniform(13, 27), "#1a1550", W, i)
    for i in range(17): tower(-38+i*4.7+r.uniform(-.9, .9), 42, r.uniform(2.6, 4), r.uniform(8, 19), "#0c0a30", W, i+40)
    for i in range(30): tower(-46+i*3.2+r.uniform(-.6, .6), 32, r.uniform(2.4, 3.6), r.uniform(2.6, 6.5), "#080722", W, i+90)
    cyl((-24, 40, 0), (-24, 40, 24), .7, mat("#141040", .5), .05); ball((-24, 40, 24.2), .35, neon("#ff3040", 14)); ball((27, 70, 27), 3.0, neon("#fff0d0", 3.2), n=48)
    for q in (-1, 1):
        for i in range(5): x = q*(10.4+i*3.6); box(x-.16, x+.16, 16+(-i*.7), 16.5-i*.7, 0, 17, mat("#191040", .3, .4, coat=1), .05); box(x-.05, x+.05, 15.9-i*.7, 16-i*.7, .2, 17, neon("#ff4fa0" if i % 2 else "#27e07c", 4), 0)
        for i, (z, m) in enumerate(((1.6, k), (15.6, k))): box(min(q*10.2, q*26), max(q*10.2, q*26), 13.8, 14.1, z-.12, z+.12, mat("#191040", .3, .4), .04, rot=(0, 0, -q*.19)).location.y += 1
        for i, (x, y, h) in enumerate(((18.8, 8.5, 1), (21.6, 6, 1.35))):  # palms in green pots
            cyl((q*x, y, 0), (q*x, y, 1.5), .75, mat("#0f9a50", .2, coat=1), .95, 48, .05); lf = mat("#1f8a4a", .5)
            for j in range(13): a = j*2*pi/13+i; L = 3.0*h; pts = [Vector((q*x+cos(a)*L*t, y+sin(a)*L*t*.8, 1.5+4.2*h*t*(1.25-.75*t)+r.uniform(0, .5))) for t in (0, .25, .5, .75, 1)]; [cyl(pts[t], pts[t+1], (.05, .34, .4, .3)[t], lf, (.34, .4, .3, .01)[t], 8).__setattr__("scale", (1, .2, 1)) for t in range(4)]
    for i in range(7): R0 = 11.2+i*.0; pass
    for w, c, e, y in ((.5, "#1a1048", 0, 14.2), (.14, "#ff4fa0", 7, 13.9)):  # a rounded arch round the screen
        pts = [(-10.4, 0)]+[(-10.4+3-3*cos(a), 11.6+3*sin(a)) for a in [i*pi/2/12 for i in range(13)]]+[(10.4-3+3*sin(a), 11.6+3*cos(a)) for a in [i*pi/2/12 for i in range(13)]]+[(10.4, 0)]; ribbon(pts, w*(2.2 if not e else 1), .5 if not e else .12, mat(c, .3, .3, coat=1) if not e else neon(c, e), y)
    screen("#ffcf7a", 6); stage("#101a4a", "#27e07c", "#ff4fa0"); rig()
    [light("AREA", (x, 11, .5), (x, 14, 9), 420, c, 5, 1) for x, c in ((-14, "#ff5fb0"), (14, "#ff5fb0"), (0, "#6f7bff"))]; light("AREA", (0, -14, 14), (0, 3, 0), 1700, "#a9b4ff", 18, 6); light("SPOT", (0, -9, 15), (0, 0, 1), 5200, "#e0dcff", .5, spot=70)
else:
    sky([(0, "#071a3a"), (1, "#03060f")], .3); box(-60, 60, 40, 40.4, 0, 60, mat("#0f3a86", .8, emit=.35), 0); box(-60, 60, -40, 40, -.4, 0, mat("#070f24", .07, .3, coat=1), 0)
    C = ["#2bf08a", "#22c8ff", "#5a6cff", "#a04cff", "#ff4fb0"]
    for i in range(5):  # rings of light, one behind another
        R0 = 13.6+i*2.6; y = 15.5-i*2.6; zc = 5.2; n = 84; pts = [(R0*1.12*cos(pi*1.18-pi*1.36*j/n), zc+R0*.82*sin(pi*1.18-pi*1.36*j/n)) for j in range(n+1)]
        ribbon(pts, 1.1, .8, mat("#18306e", .3, .2, coat=1, emit=.12), y); ribbon(pts, .16, .1, neon(C[i], 7), y-.1); ribbon([(x*1.035, zc+(z-zc)*1.035) for x, z in pts], .05, .1, neon("#dff4ff", 5), y-.1)
    for q in (-1, 1):  # the crowd in two balconies, holding up their phones
        for t in range(3):
            z0 = 1.6+t*3.3; box(*sorted((q*15, q*40)), 17+t*2, 25+t*2, z0-.6, z0, mat("#0e1638", .4, .3), .1); box(*sorted((q*15, q*40)), 16.8+t*2, 17+t*2, z0-.5, z0+.5, mat("#123a7a", .3, .3, coat=1), .05); box(*sorted((q*15, q*40)), 16.7+t*2, 16.8+t*2, z0+.42, z0+.52, neon("#2bf08a", 5), 0)
            hd = mat("#1a2a5c", .8)
            for i in range(64): x = q*(15+i % 32*.62+r.uniform(-.1, .1)); y = 18+t*2+(i//32)*1.3; ball((x, y, z0+.75+(i//32)*.7), .38, hd, n=12); r.random() < .3 and ball((x+.2, y-.4, z0+1.4+(i//32)*.7), .1, neon(r.choice(["#dff4ff", "#9fe8ff", "#ffe0b0"]), 14), n=8)
    for i, (R0, c) in enumerate(((7, "#2bf08a"), (10, "#22c8ff"))): torus((0, 4, 15.2+i*.7), R0, .12, neon(c, 6)); torus((0, 4, 15.2+i*.7), R0, .3, k)
    screen("#9ff5c8", 5); stage("#081c30", "#2bf08a", "#22c8ff"); [torus((0, 5, .505), 14.5*f, .035, neon(c, 3)) for f, c in ((.86, "#22c8ff"), (.7, "#5a6cff"))]
    [light("AREA", (x, 11, .5), (x, 15, 9), 700, c, 5, 1) for x, c in ((-13, "#22c8ff"), (13, "#22c8ff"), (0, "#2bf08a"))]; light("AREA", (0, -14, 14), (0, 3, 0), 1700, "#9ad0ff", 18, 6); light("AREA", (0, 10, 24), (0, 18, 6), 5000, "#3a7cff", 40, 8); light("SPOT", (0, -9, 15), (0, 0, 1), 5200, "#dcf4ff", .5, spot=70)
if look == "theatre": rig()
camera((0, -29, 7.2), (0, 3, 5.6), 30.4); render(out, 2000, 1260, scale, spp, 0)
