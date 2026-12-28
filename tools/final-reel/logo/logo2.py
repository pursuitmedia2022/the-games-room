# The Final Reel logo in 3D gold (cut = the live one, picked 2026-12-28; polished and ivory = options not used): the same words, letters and gold branches as logo.py 7, made richer.
# Needs pip bpy shapely scipy fonttools, and marcellus.ttf in $FONTS. Then crop.py makes the site file.
# usage: FONTS=dir python3 logo2.py cut|polished|ivory 100 64 out.png
import bpy,math,os,sys,random
import numpy as np
from mathutils import Vector,Matrix
from shapely.geometry import Polygon,MultiPolygon
from shapely.ops import unary_union
from shapely import contains_xy,prepare
from scipy.spatial import Delaunay
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
which,scale,samp,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;L=sc.collection.objects.link;pi=math.pi;random.seed(4)
lin=lambda h:tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in(int(h[i:i+2],16)/255 for i in(1,3,5)))+(1,)
def mat(col,rough=.2,metal=1,coat=0,em=0,grain=0):
  m=bpy.data.materials.new("m");m.use_nodes=True;N=m.node_tree;b=N.nodes["Principled BSDF"];I=b.inputs;c=lin(col)
  I["Base Color"].default_value=c;I["Roughness"].default_value=rough;I["Metallic"].default_value=metal;I["Coat Weight"].default_value=coat;I["Emission Color"].default_value=c;I["Emission Strength"].default_value=em
  if grain:# faint brushed surface, so big faces are not dead flat
    t=N.nodes.new("ShaderNodeTexNoise");t.inputs["Scale"].default_value=5;t.inputs["Detail"].default_value=3;u=N.nodes.new("ShaderNodeBump");u.inputs["Strength"].default_value=grain;u.inputs["Distance"].default_value=.05;N.links.new(t.outputs[0],u.inputs["Height"]);N.links.new(u.outputs[0],I["Normal"])
  return m
GOLD=mat("#ffd888",.16);FACE=mat("#ffdc92",.24);LEAF=[mat("#fbcb74",.25),mat("#ffdf9e",.27),mat("#f0b858",.24)];STEM=mat("#d9a04c",.3);SIDE=mat("#c98a38",.25);IVORY=mat("#fffaf0",.3,0,coat=.5,em=.3)
def mesh(V,F,m,sharp=30,name="o"):
  me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in F]);me.update();me.polygons.foreach_set("use_smooth",[True]*len(me.polygons));me.set_sharp_from_angle(angle=math.radians(sharp));me.materials.append(m);o=bpy.data.objects.new(name,me);L(o);return o
# --- letters: real outlines, then a surface that rises with the distance from the edge
FT=TTFont(os.path.join(os.environ.get("FONTS","."),"marcellus.ttf"));GS=FT.getGlyphSet();CM=FT.getBestCmap()
def glyph(ch):
  p=DecomposingRecordingPen(GS);GS[CM[ord(ch)]].draw(p);R=[];cur=[]
  for op,a in p.value:
    if op=="moveTo":cur=[a[0]]
    elif op=="lineTo":cur.append(a[0])
    elif op=="qCurveTo":
      P=list(a);s=cur[-1]
      for i in range(len(P)-1):
        c=P[i];e=P[i+1] if i==len(P)-2 else((P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2)
        for k in range(1,13):t=k/12;cur.append(tuple((1-t)**2*s[j]+2*t*(1-t)*c[j]+t*t*e[j] for j in(0,1)))
        s=e
    elif op=="curveTo":
      s=cur[-1]
      for k in range(1,17):t=k/16;cur.append(tuple((1-t)**3*s[j]+3*t*(1-t)**2*a[0][j]+3*t*t*(1-t)*a[1][j]+t**3*a[2][j] for j in(0,1)))
    elif op in("closePath","endPath"):R.append(cur)
  area=lambda r:sum(r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1] for i in range(len(r)));big=max(R,key=lambda r:abs(area(r)));sg=area(big)>0
  g=unary_union([Polygon(r).buffer(0) for r in R if(area(r)>0)==sg])
  h=[Polygon(r).buffer(0) for r in R if(area(r)>0)!=sg]
  return(g.difference(unary_union(h)) if h else g),GS[CM[ord(ch)]].width
from shapely.affinity import affine_transform
def word(t,width,y,track=.03,bold=0):
  x=0;G=[]
  for ch in t:g,w=glyph(ch);G.append(affine_transform(g,[1,0,0,1,x,0]));x+=w+track*FT["head"].unitsPerEm
  a=min(g.bounds[0] for g in G);b=max(g.bounds[2] for g in G);k=width/(b-a);G=[affine_transform(g,[k,0,0,k,-(a+b)/2*k,y]) for g in G]
  return [g.buffer(bold,join_style="mitre") if bold else g for g in G]
def rings(p):return [r for q in(p.geoms if isinstance(p,MultiPolygon) else [p]) for r in [q.exterior,*q.interiors]]
def walk(r,step):# even samples that keep every corner
  c=list(r.coords)[:-1];O=[]
  for i in range(len(c)):
    a,b=c[i],c[(i+1)%len(c)];d=math.dist(a,b)
    if d<1e-6:continue
    n=max(1,round(d/step));O+=[(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n) for k in range(n)]
  return O
def roof(poly,z0,prof,levels,m,depth,step=.012,side=None,sharp=24):
  """prof(d) = height at distance d from the edge; levels = extra contour lines, so a changing slope stays crisp"""
  poly=poly.simplify(.0004);edge=[walk(r,step) for r in rings(poly)];P=[(*p,0) for r in edge for p in r]
  for d in levels:# mitred contours, so inside corners fold as cleanly as outside ones
    q=poly.buffer(-d,join_style="mitre",mitre_limit=20)
    if not q.is_empty:P+=[(*p,d) for r in rings(q) for p in walk(r,step)]
  P=np.array(P).round(5);_,u=np.unique(P[:,:2],axis=0,return_index=True);D=P[u,2];P=P[u,:2];T=Delaunay(P).simplices;c=P[T].mean(1);prepare(poly);T=T[contains_xy(poly,c[:,0],c[:,1])]
  a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]];cr=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]);T=T[np.abs(cr)>1e-9];cr=cr[np.abs(cr)>1e-9];T[cr<0]=T[cr<0][:,::-1]
  Z=z0+prof(D);mesh(np.c_[P,Z],T,m,sharp)
  V=[];F=[]
  for r in edge:
    k=len(V);n=len(r);V+=[(x,y,z0) for x,y in r]+[(x,y,z0-depth) for x,y in r];F+=[(k+i,k+(i+1)%n,k+n+(i+1)%n,k+n+i) for i in range(n)]
  mesh(V,F,side or SIDE,35)
def letters(P):
  if which=="cut":# faces cut to a ridge, like a carved inscription
    for g in P:roof(g,.16,lambda d:.004+d*.66,[.004*k for k in range(1,70)],FACE,.32,side=SIDE)
  elif which=="polished":# a wide rounded bevel and a satin face, with a fine step between
    r=.085;n=7;lv=[r*(1-math.cos(k*pi/2/n)) for k in range(1,n+1)]
    f=lambda d:np.where(d<r,np.sqrt(np.maximum(0,r*r-(r-np.minimum(d,r))**2))*.95,r*.95)
    for g in P:
      roof(g,.14,f,lv,GOLD,.3,side=SIDE,sharp=40)
  else:# ivory enamel set in a gold frame
    r=.048;n=6;lv=[r/2*(1-math.cos(k*pi/n)) for k in range(1,n)]
    for g in P:
      q=g.buffer(-r,join_style="mitre");roof(g.difference(q),.16,lambda d:np.sqrt(np.maximum(0,(r/2)**2-(r/2-np.minimum(d,r/2))**2))*1.5,[r/2*.12,r/2*.35,r/2*.65,r/2*.98],GOLD,.32,sharp=50,step=.01)
      roof(q,.165,lambda d:np.minimum(d,.03)*.5,(.03,),IVORY,.05,sharp=50)
# --- branches: real folded, curling leaves
def leaf(l,m,fat=.25,curl=.2,fold=.55):
  nu,nv=22,5;V=[];F=[]
  for i in range(nu+1):
    u=i/nu;w=fat*l*max(0,math.sin(pi*u**.72))**.85*(1-.12*u)
    for j in range(-nv,nv+1):
      v=j/nv;V.append((l*u,w*v,curl*l*math.sin(pi*u*.85)+w*(fold*abs(v)-.42*fold*v*v*1.3)+.006*l*math.sin(u*34-abs(v)*5)*abs(v)*(1-abs(v))*2.2))
  k=2*nv+1
  for i in range(nu):
    for j in range(k-1):F.append((i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1))
  o=mesh(V,F,m,60,"leaf")
  # the crease down the middle stays sharp
  for e in o.data.edges:
    a,b=e.vertices
    if a%k==nv and b%k==nv:e.use_edge_sharp=True
  s=o.modifiers.new("s","SOLIDIFY");s.thickness=.028*l+.008;s.offset=-1;return o
def branches(x0,rx,ry,span,n,size,cy=0,turn=0,olives=True):
  pt=lambda a:(x0+rx*math.cos(a),ry*math.sin(a),math.atan2(ry*math.cos(a),-rx*math.sin(a)))
  spec=[]
  for i in range(n):
    q=i/(n-1);spec+=[(q,e*(1-.12*q)+random.uniform(-.05,.05),size*(1-.34*q)*random.uniform(.96,1.04),random.uniform(-.25,.25),i,k) for k,e in((0,.66),(1,-.66))]
    if i<n-1:spec.append((q+.5/(n-1),random.uniform(-.1,.1),size*.8*(1-.34*q),random.uniform(-.35,.35),i,2))
  for s in(1,-1):
    for q,e,l,roll,i,k in spec:
      a=math.radians(-span+2*span*q-turn);x,y,tn=pt(a);o=leaf(l,LEAF[(0,1,2)[k]] if k<2 else LEAF[1]);b=tn+(-e if k<2 else e)
      M=Matrix.Translation((s*x,cy+y,.02+(.1 if k==2 else 0)+.012*i))@Matrix.Rotation(b if s>0 else pi-b,4,"Z")@Matrix.Rotation(s*roll+(0 if k==2 else(.3 if k==0 else -.3)*s*1),4,"X")@Matrix.Rotation(-.1,4,"Y");o.matrix_world=M
    a=math.radians(span-turn);x,y,tn=pt(a);o=leaf(size*.72,LEAF[1]);o.matrix_world=Matrix.Translation((s*x,cy+y,.1))@Matrix.Rotation(tn if s>0 else pi-tn,4,"Z")
    c=bpy.data.curves.new("st","CURVE");c.dimensions="3D";c.bevel_depth=.036;c.bevel_resolution=4;q=c.splines.new("POLY");q.points.add(60)
    for i,p in enumerate(q.points):a=math.radians(-span-11+(2*span+11)*i/60-turn);x,y,_=pt(a);p.co=(s*x,cy+y,.03,1);p.radius=1.25-.7*i/60
    o=bpy.data.objects.new("st",c);L(o);c.materials.append(STEM)
W=word("FINAL",5.35,.2,bold=.016)+word("REEL",4.6,-1.66,bold=.016);letters(W)
branches(2.1,2.05,2.25,54,9,.78,.2,14)
def light(loc,e,col,size,seen=False):
  l=bpy.data.lights.new("l","AREA");l.energy=e;l.color=col;l.size=size;o=bpy.data.objects.new("l",l);o.location=loc;L(o);o.visible_glossy=seen;o.rotation_euler=(-Vector(loc)).to_track_quat("-Z","Y").to_euler()
light((-6,7,9),900,(1,.98,.94),4,True);light((7,2,8),320 if which=="cut" else 240,(1,.9,.76),3,True);light((0,-8,5),160,(1,.8,.58),5,True);light((0,9,-4),500,(1,.85,.6),6)
# the studio the gold reflects: dark floor, warm horizon, bright soft sky with a darker band, so faces of different slope separate
w=bpy.data.worlds.new("w");sc.world=w;w.use_nodes=True;N=w.node_tree;bg=N.nodes["Background"];tc=N.nodes.new("ShaderNodeTexCoord");sp=N.nodes.new("ShaderNodeVectorMath");sp.operation="DOT_PRODUCT";sp.inputs[1].default_value=Vector((-.42,.9,.12)).normalized();cr=N.nodes.new("ShaderNodeValToRGB");mr=N.nodes.new("ShaderNodeMapRange");mr.inputs[1].default_value=-1
N.links.new(tc.outputs["Generated"],sp.inputs[0]);N.links.new(sp.outputs["Value"],mr.inputs[0]);N.links.new(mr.outputs[0],cr.inputs[0]);N.links.new(cr.outputs[0],bg.inputs[0])
e=cr.color_ramp.elements;e[0].color=(.10,.045,.02,1);e[1].color=(1.3,1.24,1.12,1)
for p,c in((.2,(.42,.24,.11,1)),(.36,(.22,.12,.055,1) if which=="cut" else(.15,.07,.03,1)),(.47,(.45,.3,.17,1)),(.56,(1.05,.94,.74,1)),(.7,(1.45,1.36,1.18,1)),(.82,(.62,.46,.3,1))):q=e.new(p);q.color=c
bg.inputs[1].default_value=1.0
cam=bpy.data.cameras.new("c");co=bpy.data.objects.new("c",cam);L(co);sc.camera=co;cam.lens=60;co.location=(0,-2.2,20.6);co.rotation_euler=(-co.location).to_track_quat("-Z","Y").to_euler()
r=sc.render;r.engine="CYCLES";sc.cycles.samples=samp;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;r.film_transparent=True;r.resolution_x=1280;r.resolution_y=720;r.resolution_percentage=scale;r.filepath=out
sc.view_settings.view_transform="Khronos PBR Neutral";bpy.ops.render.render(write_still=True)
