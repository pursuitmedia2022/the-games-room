# The square's name in raised gold on its tile's colour bar (Kevin 2026-12-26: "looks a bit basic with nothing written there").
# Drawn on its own with stage.py's camera, see-through, and laid over the finished picture: python names.py <out folder> <scale%> <samples> "key=Name" ...
from boardkit import *
from mathutils import Vector
out, scale, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); S = bpy.context.scene
g = M("#f3c35a", .13, metal=1); g.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (*lin("#f0a92c"), 1); g.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = .12   # the very same gold and lamps as the frame and the symbol, no shadow (Kevin); a touch of its own light keeps small letters readable
root = link(bpy.data.objects.new("root", None)); root.rotation_euler = (0, 0, .2); root.location.z = -.2
light("AREA", (-7, -4, 5), (0, 0, 1.6), 1100, "#ffe6bf", 2.2, 7); light("AREA", (7.5, -3, 5), (0, 0, 1.6), 800, "#fff1dc", 1.4, 7).visible_glossy = False; light("AREA", (0, 5, 8), (0, 0, 1), 900, "#ffd9a0", 8, 2); light("AREA", (0, -11, 7), (0, 0, 1.6), 260, "#fff4e4", 5)
light("AREA", (-3, -13, 9), (0, 0, 1.6), 520, "#fff0d8", 7, 3); light("AREA", (-4.5, -9, 2.6), (0, 0, 1.8), 420, "#ffe2b0", 3, 4); light("AREA", (6.5, -8, 3), (0, 0, 1.8), 380, "#ffe8c4", 2, 5); sky([(0, "#a07c50"), (.25, "#5a4630"), (.6, "#1c1814"), (1, "#5a4c40")], 1.1)
for o in S.objects:
    if o.type == "LIGHT": o.visible_camera = False
camera((0, -16, 2.6), (0, 0, 1.9), 50, (.15, 0)); S.render.film_transparent = True
# letters drawn as single bent gold bars, like the symbols below them: strokes in a box one unit high, (width, [strokes])
def arc(cx, cy, rx, ry, a0, a1, n=18): return [(cx+rx*math.cos(math.radians(a0+(a1-a0)*i/n)), cy+ry*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
P = lambda r: [(0, 1), *arc(.33, 1-r, .25, r, 90, -90), (0, 1-2*r)]
ABC = {"A": (.8, [[(0, 0), (.4, 1), (.8, 0)], [(.13, .32), (.67, .32)]]), "B": (.6, [[(0, 0), (0, 1), *arc(.3, .765, .24, .235, 90, -90), (0, .53)], [(.3, .53), *arc(.32, .265, .28, .265, 90, -90), (0, 0)]]),
 "C": (.82, [arc(.5, .5, .5, .5, 48, 312, 30)]), "D": (.76, [[(0, 0), (0, 1), (.26, 1), *arc(.26, .5, .5, .5, 90, -90), (0, 0)]]), "E": (.52, [[(.52, 1), (0, 1), (0, 0), (.52, 0)], [(0, .52), (.44, .52)]]), "F": (.5, [[(.5, 1), (0, 1), (0, 0)], [(0, .52), (.42, .52)]]),
 "G": (.9, [[*arc(.5, .5, .5, .5, 48, 345, 32), (.98, .46), (.6, .46)]]), "H": (.7, [[(0, 0), (0, 1)], [(.7, 0), (.7, 1)], [(0, .52), (.7, .52)]]), "I": (0, [[(0, 0), (0, 1)]]), "J": (.42, [[(.42, 1), (.42, .24), *arc(.18, .24, .24, .24, 0, -150)]]), "K": (.62, [[(0, 0), (0, 1)], [(.58, 1), (0, .42)], [(.2, .61), (.62, 0)]]),
 "L": (.48, [[(0, 1), (0, 0), (.48, 0)]]), "M": (.9, [[(0, 0), (.1, 1), (.45, .28), (.8, 1), (.9, 0)]]), "N": (.72, [[(0, 0), (0, 1), (.72, 0), (.72, 1)]]), "O": (1, [arc(.5, .5, .5, .5, 0, 360, 40)]), "P": (.58, [[(0, 0), *P(.27)]]), "Q": (1, [arc(.5, .5, .5, .5, 0, 360, 40), [(.62, .3), (.95, -.05)]]),
 "R": (.62, [[(0, 0), *P(.27)], [(.28, .46), (.62, 0)]]), "S": (.56, [[*arc(.29, .745, .25, .255, 35, 250, 16), *arc(.28, .255, .28, .265, 78, -145, 18)]]), "T": (.68, [[(0, 1), (.68, 1)], [(.34, 1), (.34, 0)]]), "U": (.7, [[(0, 1), (0, .35), *arc(.35, .35, .35, .35, 180, 360), (.7, 1)]]),
 "V": (.8, [[(0, 1), (.4, 0), (.8, 1)]]), "W": (1.16, [[(0, 1), (.3, 0), (.58, .85), (.86, 0), (1.16, 1)]]), "X": (.7, [[(0, 0), (.7, 1)], [(0, 1), (.7, 0)]]), "Y": (.7, [[(0, 1), (.35, .48), (.7, 1)], [(.35, .48), (.35, 0)]]), "Z": (.62, [[(0, 1), (.62, 1), (0, 0), (.62, 0)]])}
def bend(p, r):
    """a gold bar through the points: smooth round the curves, a crisp rounded elbow where the letter has a corner"""
    p = [q for i, q in enumerate(p) if not i or math.dist(q, p[i-1]) > 1e-4]; turn = lambda i: math.degrees((Vector(p[i])-Vector(p[i-1])).angle(Vector(p[i+1])-Vector(p[i])))
    cut = [0]+[i for i in range(1, len(p)-1) if turn(i) > 24]+[len(p)-1]
    for a, b in zip(cut, cut[1:]): tube(p[a:b+1], r, g)
    if math.dist(p[0], p[-1]) > .01 or len(cut) > 2:
        for i in cut: ball(p[i], r, g, (1, 1, 1), 24)
GAP, SP = .34, .62
def width(t): return sum(SP if c == " " else ABC[c][0]+GAP for c in t)-GAP
def lines(t):
    w = t.split(" ")
    if len(t) <= 13: return [t]
    return min(([" ".join(w[:i]), " ".join(w[i:])] for i in range(1, len(w))), key=lambda p: max(map(len, p)))
for a in sys.argv[4:]:
    k, name = a.split("="); L = lines(name.upper()); n = len(L); had = set(S.objects); h = .34 if n == 1 else .222; h = min(h, 2.7/max(map(width, L)))
    for i, t in enumerate(L):
        x = -width(t)*h/2; z = 3.95-h/2+(0 if n == 1 else (.175 if i == 0 else -.175))
        for c in t:
            if c == " ": x += SP*h; continue
            for st in ABC[c][1]: bend([(x+u*h, .765, z+v*h) for u, v in st], .036 if n == 1 else .029)
            x += (ABC[c][0]+GAP)*h
    made = [o for o in S.objects if o not in had]
    for o in made: o.parent = root
    render(f"{out}/{k}.png", 1600, 900, scale, spp, .0, pts=None)
    for o in made: bpy.data.objects.remove(o)
