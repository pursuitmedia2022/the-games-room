# The Phantom's white half mask for the Sound Check logo, on a see-through background: python mask.py <scale%> <samples> <out.png>
import sys, os; HERE = '/home/user/the-games-room/tools/sound-check-story'; sys.path.insert(0, HERE)
from kit import *
from math import sin, cos, pi
scale, spp, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; reset()
def spline(o, n):
    o = np.array(o, float); m = len(o); r = []
    for i in range(n): t = i/n*m; j = int(t); u = t-j; a, b, c, d = (o[(j+q) % m] for q in (-1, 0, 1, 2)); r.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return r
# the outline, clockwise from the top of the forehead: down the temple and cheek, round the nose, up the middle of the face
OUT = [(.02, 1.42), (.5, 1.5), (1.0, 1.32), (1.32, .82), (1.38, .2), (1.28, -.42), (1.04, -.98), (.72, -1.36), (.5, -1.4), (.4, -1.12), (.42, -.8), (.34, -.62), (.12, -.6), (-.12, -.5), (-.2, -.3), (-.12, .0), (-.03, .4), (-.02, .9)]
EYE = [(1.0, .27), (.86, .37), (.66, .4), (.46, .33), (.31, .16), (.45, .1), (.64, .08), (.84, .14)]
N, S = 288, 60; P = spline(OUT, N); E = spline(EYE, N); c = np.array([.64, .23])
def h(x, z):
    f = 1.05-.5*(x*.92)**2-.17*(z-.1)**2; nose = .52*np.exp(-((x+.03)/.19)**2)*np.clip((.75-z)/1.15, 0, 1)**1.2
    brow = .2*np.exp(-((z-.58-.12*np.sin(x*2.4))/.12)**2)*np.exp(-((x-.6)/.55)**2); sock = -.2*np.exp(-((x-.62)/.4)**2-((z-.24)/.22)**2); cheek = .15*np.exp(-((x-.82)/.3)**2-((z+.32)/.24)**2); hollow = -.1*np.exp(-((x-.72)/.25)**2-((z+.85)/.25)**2)
    return f+nose+brow+sock+cheek+hollow
ang = lambda p: np.arctan2(p[1]-c[1], p[0]-c[0]); ea = np.unwrap([ang(p) for p in E]); order = np.argsort(np.mod([ang(p) for p in E], 2*pi)); ea = np.mod([ang(p) for p in E], 2*pi)[order]; ex = np.array(E)[order]
def eye(a): a = a % (2*pi); return np.array([np.interp(a, ea, ex[:, k], period=2*pi) for k in (0, 1)])
v, f = [], []
for s in range(S):
    u = (s/(S-1))**1.15
    for p in P: w = eye(ang(p))*(1-u)+p*u; v.append((w[0], -h(*w), w[1]))
for s in range(S-1): f += [(s*N+i, s*N+(i+1) % N, (s+1)*N+(i+1) % N, (s+1)*N+i) for i in range(N)]
china = mat("#fbf8f1", .2, coat=1); gold = mat("#ffc04a", .2, 1); ink = mat("#0c0408", .9)
me = bpy.data.meshes.new("m"); me.from_pydata(v, [], f); me.polygons.foreach_set("use_smooth", [True]*len(me.polygons)); o = link(bpy.data.objects.new("m", me)); me.materials.append(china)
q = o.modifiers.new("t", "SOLIDIFY"); q.thickness = .07; q.offset = 0; q = o.modifiers.new("s", "SMOOTH"); q.factor = .5; q.iterations = 6
def tube(pts, r, m, dy=-.035):
    cu = bpy.data.curves.new("c", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 6; s = cu.splines.new("POLY"); s.points.add(len(pts)-1); s.use_cyclic_u = True
    for i, p in enumerate(pts): s.points[i].co = (p[0], -h(*p)+dy, p[1], 1)
    ob = link(bpy.data.objects.new("c", cu)); cu.materials.append(m); return ob
rim, lid = tube(P, .034, gold, 0), tube([eye(2*pi*i/120) for i in range(120)], .016, gold)
b = [(eye(2*pi*i/60)*1.0) for i in range(60)]; me = bpy.data.meshes.new("e"); me.from_pydata([(p[0], -h(*p)+.12, p[1]) for p in b], [], [tuple(range(60))]); back = link(bpy.data.objects.new("e", me)); me.materials.append(ink)
G = group([o, rim, lid, back], (-.58, 0, 0), (0, 0, math.radians(-9)))
sky([(0, "#2a1a1c"), (.5, "#9a9696"), (1, "#fff4e4")], .42)
light("AREA", (-6, -7, 5), (0, -1, 0), 900, "#fffaf0", 2.5); light("AREA", (6, -3, -1), (0, -1, 0), 170, "#fff0e4", 3); light("AREA", (3, -2, 8), (0, -1, .5), 380, "#fff6e6", 3)
camera((0, -16, .25), (0, 0, .04), 150); bpy.context.scene.render.film_transparent = True; 
import json
from bpy_extras.object_utils import world_to_camera_view as wc
from mathutils import Vector
part=int(sys.argv[4]); D={}
b0=eye(0)*0+np.array([.64,.235])
for k in range(39):
    if k%4!=part: continue
    yaw=k-20; G.rotation_euler=(0,0,math.radians(-9+yaw)); bpy.context.view_layer.update()
    c0=bpy.context.scene.camera; bpy.context.scene.render.resolution_x=900; bpy.context.scene.render.resolution_y=1100
    p=wc(bpy.context.scene,c0,G.matrix_world@Vector((b0[0],-h(*b0)+.08,b0[1]))); D[k]=[p.x,1-p.y]
    render(f"/tmp/w/mv/m/{k:02d}.png",900,1100,scale,spp,0)
json.dump(D,open(f"/tmp/w/mv/m/{part}.json","w"))
