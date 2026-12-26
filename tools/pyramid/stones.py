# Renders the pyramid of Mine's Bigger stone by stone. pip install bpy, then: python3 stones.py out_dir from to samples [4 = the big one, 30 stones; 3 = the quick one, 14]
import bpy, sys, math, random
out,a,b,sm=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); BASE=int(sys.argv[5]) if len(sys.argv)>5 else 4
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=sm; S.cycles.use_denoising=True; S.cycles.max_bounces=4
S.render.film_transparent=True; S.render.resolution_x=600; S.render.resolution_y=600; S.render.threads_mode='FIXED'; S.render.threads=2
S.view_settings.view_transform='Standard'; S.view_settings.exposure=-1.15
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.34,.28,.30,1); W.node_tree.nodes['Background'].inputs[1].default_value=.75
def mat(name,col,rough=.85,metal=0,emit=0,bricks=False):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; p=n.nodes['Principled BSDF']; p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Base Color'].default_value=(*col,1)
    if emit: p.inputs['Emission Color'].default_value=(*col,1); p.inputs['Emission Strength'].default_value=emit
    if bricks:
        geo=n.nodes.new('ShaderNodeNewGeometry'); no=n.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=9; no.inputs['Detail'].default_value=8
        no2=n.nodes.new('ShaderNodeTexNoise'); no2.inputs['Scale'].default_value=1.6; oi=n.nodes.new('ShaderNodeObjectInfo')
        n.links.new(geo.outputs['Position'],no.inputs['Vector']); n.links.new(geo.outputs['Position'],no2.inputs['Vector'])
        r=n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(col[0]*.5,col[1]*.44,col[2]*.38,1); r.color_ramp.elements[1].color=(*col,1); r.color_ramp.elements[0].position=.28; r.color_ramp.elements[1].position=.62
        n.links.new(no.outputs[0],r.inputs[0]); mx=n.nodes.new('ShaderNodeHueSaturation'); ma=n.nodes.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=.42; ma.inputs[2].default_value=.72
        n.links.new(oi.outputs['Random'],ma.inputs[0]); n.links.new(ma.outputs[0],mx.inputs['Value']); n.links.new(r.outputs[0],mx.inputs['Color']); n.links.new(mx.outputs[0],p.inputs['Base Color'])
        bu=n.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.04; n.links.new(no.outputs[0],bu.inputs['Height']); n.links.new(bu.outputs[0],p.inputs['Normal'])
    return m
lime=mat('lime',(.84,.62,.36),bricks=True); gold=mat('gold',(1,.60,.13),.3,1,); cap=mat('cap',(1,.58,.10),.28,.75); cap.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.5,.06,1); cap.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.35; flame=mat('flame',(1,.30,.035),emit=9); wood=mat('wood',(.16,.08,.03))
H=.72; TH=1.0
def box(x,y,z,s,hh,m,bev=.035):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+hh/2)); o=bpy.context.object; o.scale=(s-.025,s-.025,hh-.012); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=3
    for f in o.data.polygons: f.use_smooth=False
    return o
def torch(x,y,z,p=9):
    bpy.ops.mesh.primitive_cylinder_add(radius=.018,depth=.16,location=(x,y,z+.08)); bpy.context.object.data.materials.append(wood)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.038,location=(x,y,z+.2)); o=bpy.context.object; o.scale=(.85,.85,1.6); o.data.materials.append(flame); o.visible_diffuse=False
    l=bpy.data.lights.new('t','POINT'); l.energy=p; l.color=(1,.5,.17); l.shadow_soft_size=.06; q=bpy.data.objects.new('t',l); q.location=(x,y,z+.24); S.collection.objects.link(q)
# where each stone goes: 4x4, 3x3, 2x2, then the golden cap; back row first
spots=[]
for L,n in enumerate(range(BASE,1,-1)):
    for j in range(n):
        for i in range(n): spots.append((i-(n-1)/2,(n-1)/2-j,L))
TOTAL=len(spots)+1; done=[sum(n*n for n in range(BASE,BASE-L-1,-1)) for L in range(max(1,BASE-1))] # how many stones finish each layer
def trim(n,z):
    w=n-.02; t=.055
    for x,y,sx,sy in ((0,-w/2,w+t,t),(0,w/2,w+t,t),(-w/2,0,t,w+t),(w/2,0,t,w+t)):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z-.05)); o=bpy.context.object; o.scale=(sx,sy,.1); o.data.materials.append(gold)
def build(k):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    random.seed(4)
    bpy.ops.mesh.primitive_plane_add(size=BASE+1.5,location=(0,0,0)); g=bpy.context.object; g.is_shadow_catcher=True
    for x,y,L in spots[:k]: box(x,y,L*H,1,H,lime)
    for L,d in enumerate(done):
        if k>=d: trim(BASE-L,(L+1)*H)
    if k>=TOTAL:
        bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.74,radius2=0,depth=1.0,location=(0,0,(BASE-1)*H+.5),rotation=(0,0,math.pi/4)); bpy.context.object.data.materials.append(cap)
        l=bpy.data.lights.new('c','POINT'); l.energy=60; l.color=(1,.7,.3); q=bpy.data.objects.new('c',l); q.location=(-.7,-2.2,(BASE-1)*H+1); S.collection.objects.link(q)
    # warm light along the foot; torches on each ledge once the layer above it is up
    r=BASE/2
    for i in range(5):
        l=bpy.data.lights.new('u','POINT'); l.energy=34; l.color=(1,.5,.17); l.shadow_soft_size=.1; q=bpy.data.objects.new('u',l); q.location=((i-2)*r*.52,-r-.42,.12); S.collection.objects.link(q)
    for s in (-1,1):
        for y in (-.5,.5):
            l=bpy.data.lights.new('u','POINT'); l.energy=24; l.color=(1,.5,.17); q=bpy.data.objects.new('u',l); q.location=(s*(r+.4),y*r,.12); S.collection.objects.link(q)
    for L in range(BASE-1):
        if k>=(done[L+1] if L+1<len(done) else TOTAL):
            n=BASE-L; w=n/2-.22
            for i in range(n): torch(-w+2*w*i/(n-1),-w,(L+1)*H,9)
    m=bpy.data.lights.new('m','SUN'); m.energy=1.7; m.color=(1,.84,.66); m.angle=.02; q=bpy.data.objects.new('m',m); q.rotation_euler=(math.radians(42),0,math.radians(-48)); S.collection.objects.link(q)
    f=bpy.data.lights.new('f','AREA'); f.energy=120; f.size=6; f.color=(1,.6,.28); q=bpy.data.objects.new('f',f); q.location=(0,-6.4,1.5); q.rotation_euler=(math.radians(76),0,0); S.collection.objects.link(q)
    c=bpy.data.cameras.new('c'); c.lens=88; q=bpy.data.objects.new('c',c); d=14.5; e=math.radians(33); q.location=(0,-d*math.cos(e),d*math.sin(e)+.95); q.rotation_euler=(math.pi/2-e,0,0); S.collection.objects.link(q); S.camera=q
if BASE==1: # one stone on its own, for the one that flies in
    BASE=4; build(0)
    for o in list(bpy.data.objects):
        if o.type=='MESH': bpy.data.objects.remove(o)
    box(0,0,1.2,1,H,lime); S.render.filepath=f'{out}/block.png'; bpy.ops.render.render(write_still=True); sys.exit()
for k in range(a,b+1):
    build(k); S.render.filepath=f'{out}/s{k:02d}.png'; bpy.ops.render.render(write_still=True)
