import bpy, math, random, colorsys, json, sys
import numpy as np
from mathutils import Vector
from skimage.measure import marching_cubes
COLS,ROWS=28,14
EXP=[0]
def hsl(r,c): return (c/COLS, .66 if r<2 else .74, (90-r*5.0)/100)
def srgb(r,c):
    h,s,l=hsl(r,c); return colorsys.hls_to_rgb(h,l,s)
def lin(rgb): return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in rgb)
def col(r,c): return lin(srgb(r,c))
def hue(h,l=.52,s=.86): return lin(colorsys.hls_to_rgb(h%1,l,s))
def pos(r,c): return ((c-(COLS-1)/2), ((ROWS-1)/2-r))
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,color=None,rough=.18,metal=0,coat=1,attr=None,bump=0,bscale=2,objcol=False,spec=.5,emis=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value=rough; b.inputs["Metallic"].default_value=metal
    b.inputs["Coat Weight"].default_value=coat; b.inputs["Coat Roughness"].default_value=.06
    b.inputs["Specular IOR Level"].default_value=spec
    src=None
    if objcol: src=nt.nodes.new("ShaderNodeObjectInfo").outputs["Color"]
    elif attr:
        a=nt.nodes.new("ShaderNodeAttribute"); a.attribute_name=attr; src=a.outputs["Color"]
    if src:
        nt.links.new(src,b.inputs["Base Color"])
        if emis: nt.links.new(src,b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value=emis
    else: b.inputs["Base Color"].default_value=(*color,1)
    if bump:
        tc=nt.nodes.new("ShaderNodeNewGeometry"); n=nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value=bscale; n.inputs["Detail"].default_value=2; n.inputs["Distortion"].default_value=1.2
        nt.links.new(tc.outputs["Position"],n.inputs["Vector"])
        bp=nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=bump; bp.inputs["Distance"].default_value=.1
        nt.links.new(n.outputs[0],bp.inputs["Height"]); nt.links.new(bp.outputs[0],b.inputs["Normal"]); nt.links.new(bp.outputs[0],b.inputs["Coat Normal"])
    return m
def obj(name,me,m=None,loc=(0,0,0),color=None,smooth=True):
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.location=loc
    if m and not me.materials: me.materials.append(m)
    if color: o.color=(*color,1)
    if smooth and len(me.polygons): me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
    return o
def mesh(name,v,f):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,x)) for x in v],[],[tuple(map(int,x)) for x in f]); me.update(); return me
def lathe(name,prof,n=40):
    v=[];f=[]
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
    k=len(prof)
    for i in range(n):
        j=(i+1)%n
        for q in range(k-1): f.append((i*k+q,j*k+q,j*k+q+1,i*k+q+1))
    return mesh(name,v,f)
def plane(name,x0,y0,x1,y1,z,m):
    me=mesh(name,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)]); return obj(name,me,m,smooth=False)
# --- liquid paint: capsules melted together ---
class Paint:
    def __init__(s): s.p=[]
    def cap(s,a,b,ra,rb,c): s.p.append((np.array(a,float),np.array(b,float),ra,rb,c))
    def ball(s,a,r,c): s.cap(a,a,r,r,c)
    def curve(s,pts,rs,c,c2=None,n=14):
        pts=[np.array(p,float) for p in pts]; prev=None
        for i in range(n+1):
            t=i/n; q=[p for p in pts]
            while len(q)>1: q=[q[k]*(1-t)+q[k+1]*t for k in range(len(q)-1)]
            r=np.interp(t,np.linspace(0,1,len(rs)),rs)
            cc=c if c2 is None else tuple(c[k]*(1-t)+c2[k]*t for k in range(3))
            if prev is not None: s.cap(prev[0],q[0],prev[1],r,cc)
            prev=(q[0],r)
    def build(s,name,h,k,m,zs=1,z0=0,floor=None):
        P=s.p; pad=.5/k*6
        lo=np.min([np.minimum(a,b)-max(ra,rb)-pad for a,b,ra,rb,_ in P],0); hi=np.max([np.maximum(a,b)+max(ra,rb)+pad for a,b,ra,rb,_ in P],0)
        if floor is not None: lo[2]=max(lo[2],floor)
        n=np.ceil((hi-lo)/h).astype(int)+1
        F=np.zeros(n,np.float32); C=np.zeros((*n,3),np.float32)
        for a,b,ra,rb,c in P:
            i0=np.maximum(((np.minimum(a,b)-max(ra,rb)-pad-lo)/h).astype(int),0); i1=np.minimum(((np.maximum(a,b)+max(ra,rb)+pad-lo)/h).astype(int)+2,n)
            if (i1<=i0).any(): continue
            g=np.stack(np.meshgrid(*[lo[d]+h*np.arange(i0[d],i1[d]) for d in range(3)],indexing="ij"),-1)
            ab=b-a; L=ab@ab; t=np.clip(((g-a)@ab)/L,0,1) if L>1e-9 else np.zeros(g.shape[:3])
            d=np.linalg.norm(g-(a+t[...,None]*ab),axis=-1)-(ra+(rb-ra)*t)
            w=np.exp(-k*np.clip(d,-3/k,None)).astype(np.float32); sl=tuple(slice(i0[d_],i1[d_]) for d_ in range(3))
            F[sl]+=w; C[sl]+=w[...,None]*np.array(c,np.float32)
        G=np.log(np.maximum(F,1e-6))/k
        v,f,_,_=marching_cubes(G,0,spacing=(h,h,h)); idx=np.clip(np.round(v/h).astype(int),0,n-1)
        cc=C[idx[:,0],idx[:,1],idx[:,2]]/np.maximum(F[idx[:,0],idx[:,1],idx[:,2]],1e-6)[:,None]
        v=v+lo; v[:,2]=v[:,2]*zs+z0
        me=mesh(name,v,f[:,::-1]); at=me.color_attributes.new("Col","FLOAT_COLOR","POINT"); at.data.foreach_set("color",np.c_[cc,np.ones(len(cc))].astype(np.float32).ravel())
        return obj(name,me,m)
def crown(P,x,y,z,R,H,c,rnd,n=17,flare=.55,thick=.13):
    """a splash crown thrown up by a drop"""
    N=n*4
    tops=[]
    ph=rnd.random()*6
    for i in range(N):
        a=2*math.pi*i/N; hh=H*(.42+.08*math.sin(a*3+ph)); e=1+flare*.5
        P.curve([(x+R*math.cos(a),y+R*math.sin(a),z),(x+R*1.05*math.cos(a),y+R*1.05*math.sin(a),z+hh*.6),(x+R*e*math.cos(a),y+R*e*math.sin(a),z+hh)],[thick*1.5,thick,thick*.8],c,n=5)
    for i in range(n):
        a=2*math.pi*(i+rnd.uniform(-.25,.25))/n; e=1+flare*rnd.uniform(.9,1.9); hh=H*rnd.uniform(.6,1.1)
        q=(x+R*e*math.cos(a),y+R*e*math.sin(a),z+hh)
        P.curve([(x+R*1.15*math.cos(a),y+R*1.15*math.sin(a),z+H*.3),(x+R*(1+flare*.6)*math.cos(a),y+R*(1+flare*.6)*math.sin(a),z+hh*.8),q],[thick*1.3,thick*.75,thick*.6],c,n=7)
        P.ball(q,thick*rnd.uniform(1.1,1.7),c)
        for _ in range(rnd.choice([0,1,1,2])):
            g=rnd.uniform(1.15,1.7); P.ball((x+R*e*g*math.cos(a+rnd.uniform(-.1,.1)),y+R*e*g*math.sin(a+rnd.uniform(-.1,.1)),z+hh*rnd.uniform(.7,1.25)),thick*rnd.uniform(.5,1.25),c)
def splat(P,x,y,R,c,rnd,arms=13,z=0,reach=1.0):
    P.ball((x,y,z),R*.62,c)
    for i in range(7): a=i*.9+rnd.random(); P.ball((x+R*.4*math.cos(a),y+R*.4*math.sin(a),z),R*rnd.uniform(.3,.45),c)
    for i in range(arms):
        a=2*math.pi*(i+rnd.uniform(-.3,.3))/arms; L=R*rnd.uniform(.9,1.75)*reach; r=R*rnd.uniform(.05,.1)
        e=(x+L*math.cos(a),y+L*math.sin(a),z); P.cap((x+R*.5*math.cos(a),y+R*.5*math.sin(a),z),e,r*2.2,r*.7,c); P.ball(e,r*rnd.uniform(1.2,2),c)
        if rnd.random()<.7: g=rnd.uniform(1.15,1.6); P.ball((x+L*g*math.cos(a),y+L*g*math.sin(a),z),r*rnd.uniform(.6,1.5),c)
def light(kind,loc,target,size,energy,color=(1,1,1)):
    l=bpy.data.lights.new("L",kind); l.energy=energy; l.color=color
    if kind=="AREA": l.shape="RECTANGLE"; l.size,l.size_y=size
    o=bpy.data.objects.new("L",l); bpy.context.scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); return o
def world(rgb,s):
    w=bpy.data.worlds.new("W"); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes["Background"]; b.inputs[0].default_value=(*rgb,1); b.inputs[1].default_value=s
def camera(px_cell,bx,by,ortho=False,H=60,plane_z=0,W=1600,HT=900):
    """board centre lands on pixel (bx,by) of a 1600x900 frame, cells px_cell wide at height plane_z"""
    sc=bpy.context.scene; cd=bpy.data.cameras.new("C"); o=bpy.data.objects.new("C",cd); sc.collection.objects.link(o); sc.camera=o
    uw=W/px_cell; dx=(W/2-bx)/W; dy=-(HT/2-by)/W
    if ortho: cd.type="ORTHO"; cd.ortho_scale=uw
    else: cd.lens=36*H/uw
    o.location=(0,0,plane_z+H); cd.shift_x=dx; cd.shift_y=dy; cd.clip_end=500; return o
def text(s,font,size,depth,bevel,m,z=0,colors=None,space=1.0,remesh=None):
    f=bpy.data.fonts.load(font); objs=[]; x=0; res=[]
    for i,ch in enumerate(s):
        cu=bpy.data.curves.new("t","FONT"); cu.body=ch; cu.font=f; cu.size=size; cu.extrude=depth; cu.bevel_depth=bevel; cu.offset=-bevel*.35; cu.bevel_resolution=5; cu.resolution_u=16
        o=bpy.data.objects.new("t",cu); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
        w=o.dimensions.x; bb=min(v[0] for v in o.bound_box); o.location=(x-bb,0,z); res.append((o,x,w)); x+=w+size*.045*space
        cu.materials.append(m)
        if colors: o.color=(*colors[i],1)
    for o,_,_ in res: o.location.x-=x/2
    return [(o,a-x/2,w) for o,a,w in res]
def render(out,scale=100,spp=64,W=1600,HT=900):
    sc=bpy.context.scene; sc.render.engine="CYCLES"; c=sc.cycles; c.samples=spp; c.use_denoising=True; c.denoiser="OPENIMAGEDENOISE"; c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=3; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    sc.render.resolution_x=W; sc.render.resolution_y=HT; sc.render.resolution_percentage=scale; sc.view_settings.view_transform="Standard"; sc.view_settings.exposure=EXP[0]
    sc.render.image_settings.file_format="PNG"; sc.render.filepath=out; bpy.ops.render.render(write_still=True)
def cells_json(out,z):
    from bpy_extras.object_utils import world_to_camera_view as w
    bpy.context.view_layer.update(); sc=bpy.context.scene; r=[]
    for a in range(ROWS):
        for b in range(COLS):
            x,y=pos(a,b); p=w(sc,sc.camera,Vector((x,y,z))); r.append([round(p.x*1600,1),round((1-p.y)*900,1)])
    json.dump(r,open(out,"w"))
