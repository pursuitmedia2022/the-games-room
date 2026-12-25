# Large cut jewels in gold settings for the labels: python gems.py <cut> <colour> <width px> <out.png> <samples>. 100 px = 1 unit, transparent background.
from boardkit import *
import sys, os
S = bpy.context.scene
def solid(rings, m, tri):
    """rings = [(points, z)] from the table down to the culet; tri = brilliant (offset triangles) or step cut (flat bands)"""
    v = [(x, z, y) for p, z in rings for x, y in p]; n = len(rings[0][0]); f = [tuple(range(n)), tuple(range(len(v)-n, len(v)))[::-1]]
    for j in range(len(rings)-1):
        a, b = j*n, (j+1)*n; h = j % 2
        for i in range(n):
            k = (i+1) % n
            if not tri: f.append((a+i, b+i, b+k, a+k))
            elif h == 0: f += [(a+i, b+i, a+k), (a+k, b+i, b+k)]
            else: f += [(a+i, b+i, b+k), (a+i, b+k, a+k)]
    me = bpy.data.meshes.new("gem"); me.from_pydata([(x, -y, z) for x, y, z in v], [], f); me.validate(); me.materials.append(m); o = link(bpy.data.objects.new("gem", me)); V = bpy.context.view_layer
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); V.objects.active = o; bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.normals_make_consistent(); bpy.ops.object.mode_set(mode="OBJECT"); return bev(o, .006)
def octo(w, h, c): return [(w, h-c), (w-c, h), (-w+c, h), (-w, h-c), (-w, -h+c), (-w+c, -h), (w-c, -h), (w, -h+c)]
def step(w, h, m, c=.2): return solid([(octo(w-d, h-d, max(.02, c-d*.5)), z) for d, z in ((.24, .2), (.16, .17), (.08, .1), (0, 0), (.0, -.05), (.12, -.2), (.24, -.31), (.34, -.38))], m, False)
def oval(w, h, n, off, e=2.0):
    out = []
    for i in range(n): t = (i+off)*TAU/n; a, b = math.cos(t), math.sin(t); out.append((w*math.copysign(abs(a)**(2/e), a), h*math.copysign(abs(b)**(2/e), b)))
    return out
def brill(w, h, m, n=16, e=2.0):
    s = min(w, h); R = [(.42, .2), (.2, .13), (0, 0), (.0, -.05), (.45, -.32), (.8, -.5)]
    return solid([(oval(w-d*s, h-d*s, n, .5*(j % 2), e), z*s*1.6) for j, (d, z) in enumerate(R)], m, True)
def gemmat(c, ior=1.76, glow=.12):
    m = M(c, .0, trans=1, coat=0); b = m.node_tree.nodes["Principled BSDF"].inputs; b["IOR"].default_value = ior; b["Emission Color"].default_value = b["Base Color"].default_value; b["Emission Strength"].default_value = glow; return m

def setting(w, h, gg, r=.035, c=.21):
    p = octo(w+.03, h+.03, c)
    for i in range(8): a, b = p[i], p[(i+1) % 8]; cyl((a[0], 0, a[1]), (b[0], 0, b[1]), r, gg, n=20); ball((a[0], 0, a[1]), r, gg, n=16); ball((a[0]*.99, -.1*r/.035, a[1]*.965), r*1.5, gg, (1, 1.1, 1), 20)
def claw(x, z, a, r=.05): o = ball((x, -.1, z), r, gg, (1, 1.1, 1), 20); return o
if __name__ == "__main__":
    cut, col, W, out, spp = sys.argv[1], sys.argv[2], int(sys.argv[3])/100, sys.argv[4], int(sys.argv[5]); gg = M("#f6c65c", .14, metal=1); foil = M("#fff1d0", .3, metal=1); G = gemmat(col); D = gemmat("#ffffff", 2.2, .1); H = .78
    if cut == "step":
        w, h = W/2-.12, H/2-.08; step(w, h, G); solid([(octo(w-.01, h-.01, .19), -.41), (octo(w-.01, h-.01, .19), -.44)], foil, False)
        setting(w, h, gg)
    if cut == "bare":   # Kevin's pick: just the stone, no gold
        w, h = W/2-.03, H/2-.03; step(w, h, G, .24); solid([(octo(w-.3, h-.2, .08), -.41), (octo(w-.3, h-.2, .08), -.43)], M("#ffffff", .25, metal=1), False)
    if cut == "halo":
        w, h = W/2-.2, H/2-.16; brill(w, h, G, 32, 3.2); q = oval(w+.02, h+.02, 90, 0, 3.2); tube([(x, .0, z) for x, z in q+q[:2]], .02, gg); solid([(oval(w-.01, h-.01, 90, 0, 3.2), -.5), (oval(w-.01, h-.01, 90, 0, 3.2), -.52)], foil, False)
        big = oval(w+.1, h+.1, 1440, 0, 3.2); L = [0]; [L.append(L[-1]+math.dist(big[i], big[(i+1) % 1440])) for i in range(1440)]; n = round(L[-1]/.135); j = 0
        for i in range(n):
            while L[j] < i*L[-1]/n: j += 1
            x, z = big[j % 1440]; o = brill(.058, .058, D, 8); o.location = (x, .02, z); cyl((x, .06, z), (x, .1, z), .066, gg, n=16)
        q = oval(w+.175, h+.175, 90, 0, 3.2); tube([(x, .03, z) for x, z in q+q[:2]], .018, gg)
    if cut == "round":
        r = H/2-.07; brill(r, r, G, 16); torus((0, 0, 0), r+.02, .03, gg, (math.pi/2, 0, 0)); cyl((0, .5, 0), (0, .52, 0), r, foil, n=60); [claw((r-.0)*math.cos(a), (r-.0)*math.sin(a), 0, .055) for a in (i*TAU/8+TAU/16 for i in range(8))]
    if cut == "bare": [light("AREA", (s*(W/2+1.3*k-.02), -3.2, 1.6+.5*(k % 2 == 0)), (s*W/2*.7, 0, 0), 45, "#fff6e6", .22, 1.3) for s in (-1, 1) for k in (0, 1, 2)]   # sparkle at the two ends, never behind the words
    else:
        for i in range(-3, 4): light("AREA", (i*1.3, -3.2, 1.6+.5*(i % 2)), (i*.8, 0, 0), 36, "#fff6e6", .22, 1.3).visible_glossy = cut not in ("step", "bare") or W < 3   # no lamp shapes behind the letters of a long stone
    light("AREA", (0, -4, -1.4), (0, 0, 0), 60, "#ffe2b0", 4, .3).visible_glossy = cut != "bare"; light("AREA", (-3, -3, 3), (0, 0, 0), 90, "#ffffff", .6); [setattr(o, "visible_transmission", False) for o in S.objects if o.type == "LIGHT" and cut == "bare" and abs(o.location.x) < .1]; sky([(0, "#1a1410"), (.45, "#6b5c4c"), (.55, "#fff4e0"), (.62, "#3a322c"), (1, "#c8baa8")], 1.1)
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); link(cam); cam.data.type = "ORTHO"; cam.data.ortho_scale = W; cam.location = (0, -8, 0); cam.rotation_euler = (math.pi/2, 0, 0); S.camera = cam
    for o in S.objects:
        if o.type == "LIGHT": o.visible_camera = False
    S.render.engine = "CYCLES"; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.max_bounces = 14; S.cycles.transmission_bounces = 12; S.cycles.caustics_refractive = True; S.render.film_transparent = True; S.render.resolution_x = round(W*200); S.render.resolution_y = round(H*200); S.render.resolution_percentage = 100
    S.view_settings.view_transform = "Standard"; S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"; S.render.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)
