# Six ideas for Motive's logo, in the style of the game (Kevin 2026-12-26: "something more thematically correct"), cut out on nothing.
# python logos.py <out dir> <fonts dir> <samples> <scale %> names...   names: house eyes pile cast hunch sign    fonts dir: limelight.ttf (from @fontsource/limelight)
import sys, os; HD = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HD+"/..", HD+"/../../one-take-story"]
out, fonts, spp, scale, names = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]; sys.argv = sys.argv[:1]+[out, "1"]
from rooms import *; import rooms, cast
from sprites import WEAP
WINE = "#4a0d20"
def glyph(ch, h, m, y=0, depth=.3, fat=0, edge=.05, font="limelight"):
    """one letter standing up, facing the camera, its middle at x = 0 and its foot at z = 0. h is how tall. Returns the object and its width"""
    c = bpy.data.curves.new("t", "FONT"); c.body = ch; c.font = bpy.data.fonts.load(f"{fonts}/{font}.ttf", check_existing=True); c.size = 1; c.resolution_u = 16; o = link(bpy.data.objects.new("t", c)); bpy.context.view_layer.update(); s = h/.72; b = [v[0] for v in o.bound_box]; w = (max(b)-min(b))*s; mid = (max(b)+min(b))/2*s
    c.size = s; c.extrude = depth/2; c.bevel_depth = edge; c.bevel_resolution = 4; c.offset = fat-edge*.6; c.materials.append(m); o.rotation_euler = (math.pi/2, 0, 0); o.location = (-mid, y, 0); return o, w
def word(h, face, back=None, gap=.12, skip="", widths={}, fat=.13, at=lambda i, x: {}, extra={}, depth=.35):
    """MOTIVE across the middle. at(i, x) may give a letter z, turn and size. Returns the middle of each letter"""
    made = []; x = 0
    for i, ch in enumerate("MOTIVE"):
        if ch in skip: made.append((None, widths[ch], x)); x += widths[ch]+gap; continue
        x += extra.get(i, 0); o, w = glyph(ch, h, face(i) if callable(face) else face, 0, depth); obs = [o]
        if back: p, _ = glyph(ch, h, back, depth*.75, depth, fat); obs.append(p)
        made.append((obs, w, x)); x += w+gap+extra.get(i, 0)
    x0 = -(x-gap)/2; mids = []
    for i, (obs, w, a) in enumerate(made):
        m = x0+a+w/2; mids.append(m)
        if obs: k = at(i, m); group(obs, (m, k.get("y", 0), k.get("z", 0)), (0, k.get("turn", 0), 0))
    return mids
def eyes(x, y, z, r=.2, look=(0, 0), gap=1.15): [(ball((x+q*r*gap, y, z), r, M("#fffdf6", .2, coat=1, emit=.25), (1, .5, 1.18)), ball((x+q*r*gap+look[0]*r, y-r*.42, z+look[1]*r), r*.5, M("#120a10", .15, coat=1), (1, .4, 1))) for q in (-1, 1)]
def gold(h=2.7):
    """gold that is pale at the top of the letters and deep at the bottom"""
    m = mat("#ffb92e", .2, metal=.55, coat=.9, emit=.16); nt = m.node_tree; b = nt.nodes["Principled BSDF"]; g = nt.nodes.new("ShaderNodeNewGeometry"); x = nt.nodes.new("ShaderNodeSeparateXYZ"); d = nt.nodes.new("ShaderNodeMath"); d.operation = "DIVIDE"; d.inputs[1].default_value = h; k = nt.nodes.new("ShaderNodeValToRGB"); e = k.color_ramp.elements; e.new(.5)
    for q, (p, c) in zip(e, ((.02, "#e88c0c"), (.5, "#ffb824"), (.95, "#ffec94"))): q.position = p; q.color = (*lin(c), 1)
    nt.links.new(g.outputs["Position"], x.inputs[0]); nt.links.new(x.outputs[2], d.inputs[0]); nt.links.new(d.outputs[0], k.inputs[0]); [nt.links.new(k.outputs[0], b.inputs[n]) for n in ("Base Color", "Emission Color")]; return m
def weapon(n, x, y, z, s, turn=0, yaw=0, tip=0): e = group([o for o in new(WEAP[n][0]) if o.parent is None], (x, y, z), (tip, turn, yaw)); e.scale = (s, s, s); return e

def house(): # the dolls' house: a letter in every room, and the light is out in one of them
    n = 6; ws = [2.55, 2.1, 1.85, 1.2, 2.2, 1.7]; H = 2.75; cream = M("#f3e6cd", .5); slate = M("#2c4a66", .45, coat=.3); g = GOLD(); walls = ["#7d1024", "#101a4e", "#0f5a48", "#9a4a0c", "#4c1c6c", "#124a80"]; x = -sum(ws)/2-.07*5; X0 = x; t = .14
    for i, (w, c) in enumerate(zip(ws, walls)):
        dark = i == 1; m = M(c, .8, emit=.02 if dark else .1); box(x, x+w, 1.15, 1.25, 0, H, m, 0); box(x, x+w, -.35, 1.25, -.02, .03, M("#14183c" if dark else "#7a431e", .5), 0)
        if not dark: # striped wallpaper, a lamp
            for k in range(int(w/.22)): box(x+.06+k*.22, x+.12+k*.22, 1.13, 1.16, 0, H, M(("#94192f", "", "#176c57", "#ae5a16", "#5d2880", "#1a5a96")[i], .8, emit=.05), 0)
            light("AREA", (x+w/2, -.5, H-.08), (x+w/2, .5, .6), 34, "#ffd08a", w*.8, .6); light("POINT", (x+w/2, .95, 1.2), (0, 0, 0), 22, "#ffb860", .3)
        if dark: torus((x+w/2, .1, 1.36), .74, .15, M("#3346a0", .3, coat=.8), (math.pi/2, 0, 0)); eyes(x+w/2, .0, 1.38, .25, (.25, .1), 1.05)
        else: [group([glyph("MOTIVE"[i], 2.1, m, 0, d, f)[0]], (x+w/2, y, .3)) for m, y, d, f in ((M("#ffd98a", .28, coat=.8, emit=.25), .1, .3, 0), (M("#2a0812", .5), .3, .2, .09))]
        box(x+w, x+w+t, -.45, 1.25, -.1, H+.1, cream, .02); x += w+t
    X1 = x-t; box(X0-t, X0, -.45, 1.25, -.1, H+.1, cream, .02); box(X0-.35, X1+.35, -.6, 1.3, -.28, 0, cream, .04); box(X0-.6, X1+.6, -.9, 1.3, -.46, -.26, cream, .04); box(X0-.3, X1+.3, -.55, 1.3, H, H+.22, cream, .04)
    me = bpy.data.meshes.new("roof"); a, b = X0-.22, X1+.22; me.from_pydata([(a, -.45, H+.2), (b, -.45, H+.2), (b, 1.3, H+.2), (a, 1.3, H+.2), (a+.7, .1, H+1.05), (b-.7, .1, H+1.05), (b-.7, 1, H+1.05), (a+.7, 1, H+1.05)], [], [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7), (4, 5, 6, 7), (2, 3, 7, 6)]); me.materials.append(slate); bev(link(bpy.data.objects.new("roof", me)), .03)
    box(a+.6, b-.6, 0, 1, H+1.02, H+1.14, g, .03)
    for q in (-1, 1): # chimneys and little attic windows
        box(q*4.9-.28, q*4.9+.28, .4, .9, H+.7, H+1.65, M("#8a3a2a", .8), .03); box(q*4.9-.36, q*4.9+.36, .32, .98, H+1.6, H+1.76, cream, .03)
        for u in (1.0, 2.9): xx = q*(u+.75); box(xx-.3, xx+.3, -.5, .3, H+.3, H+.82, cream, .04); box(xx-.2, xx+.2, -.52, -.48, H+.38, H+.74, M("#ffc860", .4, emit=2.2), 0); [box(xx+s*.17-.23, xx+s*.17+.23, -.56, .3, H+.88, H+.95, slate, .02, rot=(0, s*.55, 0)) for s in (-1, 1)]
    ball((0, .1, H+1.22), .5, g, (1.15, .8, 1)); box(-.72, .72, -.35, .6, H+1.1, H+1.24, g, .04); cyl((0, .1, H+1.7), (0, .1, H+1.85), .07, g); ball((0, .1, H+1.88), .1, g) # Sir Monty's bell on the top
    return (0, 0, 2.05), 14.0, 5.7
PARTS = "parts" in names; names = ["eyes" if n == "parts" else n for n in names]; PIECES = {}
def eyesw(): # lights out: somebody is looking out of the O   ("parts" instead of "eyes" = in pieces)
    g = gold(); mids = word(2.7, g, M(WINE, .4, coat=.4), .14, skip="O", widths=dict(O=2.75)); x = mids[1]
    cyl((x, .3, 1.32), (x, .55, 1.32), 1.52, M(WINE, .4, coat=.4), n=96); torus((x, 0, 1.32), 1.2, .21, g, (math.pi/2, 0, 0)); cyl((x, 0, 1.32), (x, .3, 1.32), 1.16, M("#0b1244", .35, coat=.8), n=96); a = list(bpy.data.objects); eyes(x, -.12, 1.36, .37, (0, 0) if PARTS else (.22, .05), 1.08); e = [o for o in bpy.data.objects if o not in a]; T = [o for o in a if o.type == "FONT"]
    PIECES.update({ch: [o for o in T if o.data.body == ch] for ch in "MTIVE"}, O=[o for o in a if o.type == "MESH"], white=[e[0]], pupil=[e[1]])
    return (0, 0, 1.33), 13.6, 4.2
def pile(): # everything in the hotel has landed on it
    r = {0: -.07, 1: .05, 2: -.03, 3: .02, 4: .05, 5: .07}; mids = word(2.7, M("#ffeab8", .3, coat=.8, emit=.3), M("#a01232", .35, coat=.6), .24, at=lambda i, x: dict(turn=r[i], z=(.1, -.05, .05, 0, .1, -.05)[i]))
    weapon("piano", mids[4]+.7, .1, 2.35, .92, .12, .25); weapon("chandelier", mids[2]-.05, -.75, 2.0, 1.02, -.16); weapon("swordfish", mids[1]+.3, -.8, .3, .84, -.38); weapon("trifle", mids[0]-.15, .0, 2.35, .86, -.2); weapon("cigar", mids[5]-.55, -.9, -.65, .72, -.12); weapon("salmon", mids[2]+.75, -.9, -.95, .72, -.12)
    return (0, 0, 2.2), 14.0, 7.2
def castw(): # the eight of them, peeping over their own alibi
    g = gold(); word(2.7, g, M(WINE, .4, coat=.4), .14)
    for i, id in enumerate(("flambe", "ida", "donna", "fiasco", "quackett", "weeds", "bags", "dottie")): cast.person(id, (-5.05+i*1.443, 1.6+(i % 2)*.5, 2.02+(i % 2)*.12), .76, 0, i in (2, 6), (-.05, .04)[i % 2])
    return (0, 0, 2.4), 13.6, 6.2
def hunchw(): # Inspector Hunch is on the case, and in the O
    g = gold(); mids = word(2.7, g, M(WINE, .4, coat=.4), .14, skip="O", widths=dict(O=2.95)); cast.person("hunch", (mids[1], -.2, -.08), 1.42)
    return (0, 0, 2.0), 13.6, 5.6
def signw(): # the hotel's roof sign, and what the V did to Sir Monty
    g = GOLD(); red = M("#d81e3c", .25, coat=1); st = M("#3a2a30", .5, metal=.6); bulb = M("#ffe0a0", .3, emit=5); mids = word(2.6, red, g, .2, fat=.1, at=lambda i, x: dict(turn=-.2, z=1.2, y=-.3) if i == 4 else {}, extra={4: .36}); a, b = mids[0]-1.6, mids[5]+1.2
    for p, q in ((a, mids[4]-1.3), (mids[4]+1.3, b)): box(p, q, -.35, .5, -.34, -.1, st, .03); [ball((p+.18+k*(q-p-.36)/max(1, round((q-p)/.36)), -.4, -.22), .095, bulb, n=14) for k in range(round((q-p)/.36)+1)]
    cast.person("monty", (mids[4]+.1, -.2, -.6), .8, 0, True, -math.pi/2)
    return (0, 0, 1.6), 14.2, 5.6
if __name__ == "__main__":
    for nm in names:
        reset(); rooms._m.clear(); rooms._sh.clear(); cast._c.clear(); sky([(0, "#8a7a80"), (.5, "#6a5a60"), (1, "#fff0d8")], .7); s = bpy.context.scene; s.render.film_transparent = True; s.render.image_settings.color_mode = "RGBA"
        (cx, cy, cz), w, h = dict(house=house, eyes=eyesw, pile=pile, cast=castw, hunch=hunchw, sign=signw)[nm]()
        light("AREA", (-6, -10, 9), (0, 0, 1.5), 1500, "#ffe8cc", 5); light("AREA", (8, -8, 3), (0, 0, 1.5), 260, "#b8c8ff", 5); light("AREA", (0, 6, 9), (0, 0, 2), 1100, "#ffd8a8", 7, 3); light("AREA", (0, -9, -2), (0, 0, 1.5), 240, "#ffc890", 8, 1)
        c = camera((cx, -46, cz+3.2), (cx, 0, cz), 50); c.data.sensor_width = 36; c.data.lens = 36*46/w
        if PARTS and nm == "eyes": # the moving logo's pieces, all the same size so that they lie on top of each other
            for k, obs in PIECES.items():
                for o in bpy.data.objects: o.hide_render = o.type != "LIGHT" and o not in obs
                render(f"{out}/{k}.png", 1600, int(1600*h/w), scale, spp)
        else: render(f"{out}/{nm}.png", 1600, int(1600*h/w), scale, spp)
