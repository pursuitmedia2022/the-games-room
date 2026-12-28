# The Final Reel logo in 3D gold (older round; the live one comes from logo2.py; 7 = "The Festival"; 1 to 6 and 8 = options not used). Needs pip bpy.
# marcellus.ttf and cinzel.ttf in $FONTS (npm @fontsource/marcellus and cinzel, turned into ttf). Then crop.py makes the site file.
# usage: FONTS=dir python3 logo.py 7 100 48 out.png
import bpy,math,os,sys
from mathutils import Vector
which,scale,samp,out=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;L=sc.collection.objects.link;pi=math.pi
def lin(h):return tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in(int(h[i:i+2],16)/255 for i in(1,3,5)))+(1,)
def mat(col,rough=.3,metal=0,em=0,coat=0):
  m=bpy.data.materials.new("m");m.use_nodes=True;b=m.node_tree.nodes["Principled BSDF"];c=lin(col);I=b.inputs
  I["Base Color"].default_value=c;I["Roughness"].default_value=rough;I["Metallic"].default_value=metal;I["Coat Weight"].default_value=coat;I["Emission Color"].default_value=c;I["Emission Strength"].default_value=em;return m
GOLD=mat("#f0b84a",.2,1);DEEP=mat("#a8691c",.3,1);PALE=mat("#ffe6a6",.24,1);INK=mat("#1a0508",.3,.2,coat=.6);BURG=mat("#7a0c20",.32,.1,coat=.9);BULB=mat("#ffd98a",.4,em=5);CREAM=mat("#ffeec4",.5,em=.5)
SIX=[mat(c,.18,.1,em=.35,coat=1) for c in("#e3b456","#d9263f","#2488dc","#8a4df0","#1fae83","#f07a24")]
def grad(lo,hi,stops=((.3,"#e6a63a"),(.47,"#c07a1e"),(.5,"#ffd36a"),(.75,"#ffe59c")),ends=("#ffd873","#fff6d2")):# gold whose front runs pale to deep, like polished foil
  m=mat("#f0b84a",.22,1);N=m.node_tree;b=N.nodes["Principled BSDF"];g=N.nodes.new("ShaderNodeNewGeometry");p=N.nodes.new("ShaderNodeSeparateXYZ");n=N.nodes.new("ShaderNodeSeparateXYZ");r=N.nodes.new("ShaderNodeMapRange");c=N.nodes.new("ShaderNodeValToRGB");mx=N.nodes.new("ShaderNodeMix");mx.data_type="RGBA"
  r.inputs[1].default_value=lo;r.inputs[2].default_value=hi;N.links.new(g.outputs["Position"],p.inputs[0]);N.links.new(g.outputs["Normal"],n.inputs[0]);N.links.new(p.outputs["Y"],r.inputs[0]);N.links.new(r.outputs[0],c.inputs[0])
  e=c.color_ramp.elements;e[0].color=lin(ends[0]);e[1].color=lin(ends[1])
  for q,h in stops:k=e.new(q);k.color=lin(h)
  k=N.nodes.new("ShaderNodeMath");k.operation="GREATER_THAN";k.inputs[1].default_value=.97;N.links.new(n.outputs["Z"],k.inputs[0]);N.links.new(k.outputs[0],mx.inputs[0]);mx.inputs[6].default_value=lin("#a8641a");N.links.new(c.outputs[0],mx.inputs[7]);N.links.new(mx.outputs[2],b.inputs["Base Color"]);N.links.new(mx.outputs[2],b.inputs["Emission Color"]);b.inputs["Emission Strength"].default_value=.22;return m
def text(t,font,width,y,z=0,ex=.16,bev=.018,off=0,m=None,track=1.0,back=0):
  c=bpy.data.curves.new("t","FONT");c.body=t;c.font=bpy.data.fonts.load(os.path.join(os.environ.get("FONTS","."),font+".ttf"),check_existing=True);c.align_x="CENTER";c.space_character=track;c.resolution_u=12
  o=bpy.data.objects.new("t",c);L(o);bpy.context.view_layer.update();k=width/o.dimensions.x;c.size=k;c.extrude=ex;c.bevel_depth=bev;c.bevel_resolution=2;c.offset=off
  bpy.context.view_layer.update();xs=[v[0] for v in o.bound_box];o.location=(-(min(xs)+max(xs))/2,y,z);c.materials.append(m or grad(y,y+max(v[1] for v in o.bound_box)))
  if back:# a dark edge so the letters stand off whatever is behind
    d=c.copy();d.materials.clear();d.materials.append(INK);d.offset=back;d.extrude=.05;d.bevel_depth=0;q=bpy.data.objects.new("b",d);L(q);q.location=(o.location.x,y,z-ex)
  return o,o.dimensions.y
def shape(rings,z,ex,bev,m,loc=(0,0),fill="BOTH"):
  c=bpy.data.curves.new("s","CURVE");c.dimensions="2D";c.fill_mode=fill;c.extrude=ex;c.bevel_depth=bev;c.bevel_resolution=3
  for pts in rings:
    s=c.splines.new("POLY");s.points.add(len(pts)-1);s.use_cyclic_u=True
    for p,q in zip(s.points,pts):p.co=(q[0],q[1],0,1)
  o=bpy.data.objects.new("s",c);L(o);o.location=(loc[0],loc[1],z);c.materials.append(m);return o
circ=lambda r,x=0,y=0,n=96:[(x+r*math.cos(2*pi*i/n),y+r*math.sin(2*pi*i/n)) for i in range(n)]
def rr(w,h,r,n=12):
  P=[]
  for cx,cy,a in((w-r,h-r,0),(-w+r,h-r,90),(-w+r,-h+r,180),(w-r,-h+r,270)):P+=[(cx+r*math.cos(math.radians(a+90*i/n)),cy+r*math.sin(math.radians(a+90*i/n))) for i in range(n+1)]
  return P
star=lambda r,n=5,k=.42:[((r if i%2==0 else r*k)*math.sin(pi*i/n),(r if i%2==0 else r*k)*math.cos(pi*i/n)) for i in range(2*n)]
def ball(x,y,z,r,m):
  bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=20,ring_count=10,location=(x,y,z));o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_smooth()
def reel(x,y,z,R,color=False,rot=0,back=INK,dark=False):
  FACE=grad(y-R,y+R,((.35,"#8a4a14"),(.6,"#b87422"),(.8,"#d99a3a")),("#5e2c0c","#f0bf62")) if dark else grad(y-R,y+R,((.3,"#cf8b28"),(.62,"#f3bd52"),(.8,"#ffe08c")),("#a8651a","#fff0bd"))
  H=[(R*.57*math.cos(rot+i*pi/3),R*.57*math.sin(rot+i*pi/3)) for i in range(6)]
  shape([circ(R)]+[circ(R*.225,a,b) for a,b in H]+[circ(R*.085)],z,.07*R,.022*R,FACE,(x,y))
  if color:
    for (a,b),m in zip(H,SIX):shape([circ(R*.215,a,b)],z-.01,.02*R,.03*R,m,(x,y))
  elif back:shape([circ(R*.95)],z-.1*R,.01,0,back,(x,y))
  shape([circ(R*1.0),circ(R*.93)],z+.08*R,.02*R,.015*R,PALE,(x,y));shape([circ(R*.2),circ(R*.12)],z+.08*R,.02*R,.015*R,PALE,(x,y))
  for i in range(6):a=rot+(i+.5)*pi/3;ball(x+R*.36*math.cos(a),y+R*.36*math.sin(a),z+.09*R,R*.03,PALE)
def ribbon(f,n,w,per=1):# f(u)->(point, across vector); film with frames and sprocket holes
  V=[];F=[];M=[];cuts=[-.5,-.43,-.33,-.25,.25,.33,.43,.5]
  for i in range(n+1):
    p,a=f(i/n)
    for c in cuts:V.append(p+a*w*c)
  k=len(cuts)
  for i in range(n):
    for j in range(k-1):
      F.append((i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1));hole=j in(1,5) and i%3!=0;pic=j==3 and i%9 not in(0,);M.append(1 if hole else 2 if pic else 0)
  me=bpy.data.meshes.new("r");me.from_pydata(V,[],F);o=bpy.data.objects.new("r",me);L(o)
  for m in(INK,CREAM,mat("#e9b04a",.35,.7,em=.12)):me.materials.append(m)
  for q,m in zip(me.polygons,M):q.material_index=m;q.use_smooth=True
  s=o.modifiers.new("s","SOLIDIFY");s.thickness=.04
if which==1: # The Premiere: one elegant line between hairlines
  _,h=text("FINAL REEL","marcellus",10.6,-.8,back=.03,ex=.2,track=1.04)
  for y in(1.5,-1.5):
    for s in(1,-1):shape([[(s*.75,-.025),(s*5.1,-.008),(s*5.1,.008),(s*.75,.025)]],0,.03,.012,PALE,(0,y))
  reel(0,1.5,0,.6);shape([star(.27)],0,.04,.03,PALE,(0,-1.5))
elif which==2: # Reel Sunrise
  text("FINAL REEL","cinzel",10.6,-2.45,z=.6,back=.03,ex=.24)
  reel(0,.25,-.6,2.2,rot=pi/6,dark=True)
  for i in range(25):
    a=pi*i/24;r0,r1=2.45,(4.4 if i%2==0 else 3.4);w=.028;d=(math.cos(a),math.sin(a));n=(-d[1],d[0]);shape([[(d[0]*r0+n[0]*w*1.9,d[1]*r0+n[1]*w*1.9),(d[0]*r1,d[1]*r1*.45+.55*d[1]*r0),(d[0]*r0-n[0]*w*1.9,d[1]*r0-n[1]*w*1.9)]],-.8,.02,.012,PALE,(0,.25))
elif which==3: # The Big Loop: film flying round two lines
  text("FINAL","cinzel",7.2,.98,back=.03,ex=.26);text("REEL","cinzel",6.2,-2.62,back=.03,ex=.26)
  t=math.radians(-5);tilt=math.radians(80)
  def f(u):
    a=2*pi*u;R=5.35;p=Vector((R*math.cos(a),0,R*.62*math.sin(a)));p=Vector((p.x,p.y-p.z*.02,p.z));q=Vector((0,1,.0));c,s=math.cos(t),math.sin(t);g=lambda v:Vector((v.x*c-v.y*s,v.x*s+v.y*c,v.z));return g(p)+Vector((0,.02,0)),g(q)
  ribbon(f,270,.56)
elif which==4: # The Marquee
  shape([rr(5.2,1.75,.5)],-.45,.16,.05,BURG);shape([rr(5.45,2.0,.7),rr(5.0,1.55,.36)],-.3,.2,.05,GOLD)
  P=rr(5.225,1.775,.53,3);T=[]
  seg=[(P[i],P[(i+1)%len(P)]) for i in range(len(P))];tot=sum(math.dist(*s) for s in seg);n=46
  for k in range(n):
    d=tot*k/n
    for a,b in seg:
      l=math.dist(a,b)
      if d<=l:X,Y=a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l;(abs(X)<1.05 and Y>0) or ball(X,Y,0,.105,BULB);break
      d-=l
  text("FINAL REEL","cinzel",9.4,-.72,z=.05,ex=.16);reel(0,2.2,.15,.95)
elif which==5: # The Festival: laurels
  text("FINAL","marcellus",5.0,.22,ex=.16,track=1.05);text("REEL","marcellus",4.2,-1.5,ex=.16,track=1.05);reel(0,2.35,0,.55);shape([star(.2)],0,.04,.03,PALE,(0,-2.15))
  leaf=lambda l:[(l*t,.2*l*math.sin(pi*t**.8)*1.0) for t in[i/14 for i in range(15)]]+[(l*t,-.2*l*math.sin(pi*t**.8)) for t in[i/14 for i in range(13,0,-1)]]
  for s in(1,-1):
    for i in range(11):
      a=math.radians(-78+i*12.6);x,y=3.55*math.cos(a),2.6*math.sin(a);tn=math.atan2(2.6*math.cos(a),-3.55*math.sin(a))
      for k,e in((1,.62),(-1,-.62)):
        o=shape([leaf(.98-.028*i)],.02*k,.02,.03,GOLD if k>0 else PALE);b=tn-e;o.location=(s*x,y,.03*k);o.rotation_euler=(0,0,b if s>0 else pi-b)
    pts=[(3.55*math.cos(math.radians(-88+i*4))*s,2.6*math.sin(math.radians(-88+i*4))) for i in range(37)];c=bpy.data.curves.new("st","CURVE");c.dimensions="3D";c.bevel_depth=.035;q=c.splines.new("POLY");q.points.add(36)
    for p,z in zip(q.points,pts):p.co=(z[0],z[1],0,1)
    o=bpy.data.objects.new("st",c);L(o);c.materials.append(DEEP)
elif which==6: # Six Subjects: the reel holds the six colours
  reel(0,.75,-.6,2.5,True,rot=pi/6);C=-2.0
  shape([[(-5.6,-.82),(5.6,-.82),(5.25,0),(5.6,.82),(-5.6,.82),(-5.25,0)]],.0,.1,.04,BURG,(0,C))
  for y in(.72,-.72):shape([[(-5.42,-.028),(5.42,-.028),(5.42,.028),(-5.42,.028)]],.14,.02,.012,PALE,(0,C+y))
  text("FINAL REEL","cinzel",9.3,C-.49,z=.3,ex=.14)
def branches(x0,rx,ry,span,n,size,cy=0,turn=0):# one olive branch each side, clear of the words
  leaf=lambda l:[(l*t,.19*l*math.sin(pi*t**.8)) for t in[i/14 for i in range(15)]]+[(l*t,-.19*l*math.sin(pi*t**.8)) for t in[i/14 for i in range(13,0,-1)]]
  for s in(1,-1):
    for i in range(n):
      q=i/(n-1);a=math.radians(-span+2*span*q-turn);x,y=x0+rx*math.cos(a),ry*math.sin(a);tn=math.atan2(ry*math.cos(a),-rx*math.sin(a));l=size*(1.0-.3*q)
      for k,e in((1,.6),(-1,-.6)):
        o=shape([leaf(l)],.02*k,.02,.025,GOLD if k>0 else PALE);b=tn-e;o.location=(s*x,cy+y,.03*k);o.rotation_euler=(0,0,b if s>0 else pi-b)
    a=math.radians(span-turn);x,y=x0+rx*math.cos(a),ry*math.sin(a);tn=math.atan2(ry*math.cos(a),-rx*math.sin(a));o=shape([leaf(size*.75)],.04,.02,.025,GOLD);o.location=(s*x,cy+y,.05);o.rotation_euler=(0,0,tn if s>0 else pi-tn)
    c=bpy.data.curves.new("st","CURVE");c.dimensions="3D";c.bevel_depth=.028;q=c.splines.new("POLY");q.points.add(40)
    for i,p in enumerate(q.points):a=math.radians(-span-7+(2*span+7)*i/40-turn);p.co=(s*(x0+rx*math.cos(a)),cy+ry*math.sin(a),0,1)
    o=bpy.data.objects.new("st",c);L(o);c.materials.append(DEEP)
if which==7: # The Festival, two lines
  text("FINAL","marcellus",5.0,.2,ex=.16,track=1.05);text("REEL","marcellus",4.25,-1.5,ex=.16,track=1.05);branches(2.35,2.1,2.2,52,8,.6,.2,14)
elif which==8: # The Festival, one line
  text("FINAL REEL","marcellus",7.6,-.55,ex=.17,track=1.03);branches(3.75,1.35,1.45,52,7,.46)
def light(loc,e,col,size):
  l=bpy.data.lights.new("l","AREA");l.energy=e;l.color=col;l.size=size;o=bpy.data.objects.new("l",l);o.location=loc;L(o);o.visible_glossy=False;o.rotation_euler=(-Vector(loc)).to_track_quat("-Z","Y").to_euler()
light((-6,7,9),1100,(1,.93,.8),4);light((7,3,8),420,(1,.75,.5),3);light((0,-8,6),260,(1,.55,.35),5);light((0,9,-4),700,(1,.85,.6),6)
w=bpy.data.worlds.new("w");sc.world=w;w.use_nodes=True;N=w.node_tree;bg=N.nodes["Background"];tc=N.nodes.new("ShaderNodeTexCoord");sp=N.nodes.new("ShaderNodeSeparateXYZ");cr=N.nodes.new("ShaderNodeValToRGB");mr=N.nodes.new("ShaderNodeMapRange");mr.inputs[1].default_value=-1
N.links.new(tc.outputs["Generated"],sp.inputs[0]);N.links.new(sp.outputs["Y"],mr.inputs[0]);N.links.new(mr.outputs[0],cr.inputs[0]);N.links.new(cr.outputs[0],bg.inputs[0])
e=cr.color_ramp.elements;e[0].color=(.10,.03,.02,1);e[1].color=(1,.93,.78,1)
for p,c in((.42,(.55,.3,.14,1)),(.5,(.12,.045,.03,1)),(.56,(1,.86,.62,1)),(.75,(.8,.62,.42,1))):q=e.new(p);q.color=c
bg.inputs[1].default_value=1.0
cam=bpy.data.cameras.new("c");co=bpy.data.objects.new("c",cam);L(co);sc.camera=co;cam.lens=60;co.location=(0,-3.2,20.6);co.rotation_euler=(Vector((0,{2:.15,4:.4,5:.1,1:0,3:-.1}.get(which,0),0))-co.location).to_track_quat("-Z","Y").to_euler()
r=sc.render;r.engine="CYCLES";sc.cycles.samples=samp;sc.cycles.use_denoising=True;sc.cycles.max_bounces=5;r.film_transparent=True;r.resolution_x=1280;r.resolution_y=720;r.resolution_percentage=scale;r.filepath=out
sc.view_settings.view_transform="Khronos PBR Neutral";bpy.ops.render.render(write_still=True)
