"""The Chess logo (Kevin 2026-12-29: "I like logo one, but put the martini glass more behind the chess and the circle from 3 as well but as a colour and the
light line more across the whole thing so the logo isnt as tall"). Usage: python3 tools/chess/logo/logo.py <project files concepts/chess/poster/logos/src>
Takes the word and the glass out of the painted sheet (cub1.png, cub3.png), draws the circle and the light, saves the pieces for chessLogo in
site/js/lib/logofx.js in site/brand/chess/logo/, and the still picture site/brand/hubs/games/chess.webp. The logo is 1200 x 800."""
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFilter
D=sys.argv[1]+'/';SITE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../site/brand');L=SITE+'/chess/logo';os.makedirs(L,exist_ok=True)
save=lambda im,n:im.save(f'{L}/{n}.webp',quality=88,method=6)
K=2
def poly(size,p,blur=1.2):
    m=Image.new('L',(size[0]*2,size[1]*2));ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in p],fill=255);return np.asarray(m.resize(size,Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))).astype(float)/255
# ---- the word (coordinates in the picture twice the size, from y 560)
c=Image.open(D+'cub1.png').crop((0,560,765,960));c=c.resize((c.width*K,c.height*K),Image.LANCZOS);S=c.size;a=np.asarray(c).astype(float).copy()
def paste(p,dx,src):  # copies a plane of the painting to another place
    m=poly(S,[(x+dx,y) for x,y in p],.8)[...,None];a[:]=a*(1-m)+np.roll(src,dx,1)*m
base=a.copy()
cut=poly(S,[(640,0),(1530,0),(1530,230),(1508,235),(1360,236),(1254,313),(1254,548),(1219,512),(1130,437),(1219,379),(1219,234),(1075,236),(966,313),(966,335),(921,335),(921,318),(921,228),(700,228),(706,303),(643,242)]);a[...,3]*=1-cut
hole=poly(S,[(705,228),(921,228),(921,330),(760,330),(705,303)]);a[...,3]*=1-poly(S,[(705,303),(814,234),(925,234),(925,100),(640,100),(640,235)])
E=[(966,315),(1075,238),(1219,236),(1075,395)] # the top arm of the S makes the missing top arm of the E
m=poly(S,[(958,238),(958,372),(921,398),(921,446),(824,446),(806,414)],.8)[...,None];a=a*(1-m)+np.array([4,44,50,255.])*m
a[...,:3][...]=a[...,:3]
paste([(966,303),(1075,238),(1219,236),(1066,414)],-261,base)
rgb=a[...,:3];al=a[...,3:4];R,G,B=[rgb[...,i] for i in range(3)]
face=np.clip((R-85)/50,0,1);face=np.asarray(Image.fromarray((face*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))).astype(float)/255
cream=face*np.clip((B-(R*.42))/25,0,1);cream=np.asarray(Image.fromarray((cream*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(1))).astype(float)/255
Y=(.3*R+.59*G+.11*B)/255
t_c=np.clip((Y-.55)/.4,0,1)          # how light the cream plane is
t_r=np.clip((R-150)/105*.55+(G-15)/110*.6,0,1)   # how light the red plane is
t=t_c*cream+t_r*(1-cream)
ramp=lambda t,cols:np.stack([np.interp(t,np.linspace(0,1,len(cols)),[q[i] for q in cols]) for i in range(3)],-1)
red=ramp(t,[(128,10,18),(196,28,24),(226,58,38),(240,112,78)]);lit=ramp(t,[(196,150,92),(228,192,132),(246,222,170),(255,240,204)])
ink=np.stack([Y*18+8,Y*18+8,Y*18+9],-1);tl=np.stack([Y*20+2,Y*60+48,Y*60+56],-1);F=face[...,None]
g=(np.random.default_rng(2).normal(0,1,Y.shape))[...,None]*1.5
for n,x in (('word',red*F+(ink+g)*(1-F)),('lit',lit*F+(tl+g)*(1-F))):
    o=Image.fromarray(np.dstack([x,al]).clip(0,255).astype(np.uint8));bb=(0,220,1530,800);o=o.crop(bb).resize((1148,435),Image.LANCZOS);save(o,n)
# ---- the glass
c=Image.open(D+'cub3.png').crop((130,0,720,500));c=c.resize((c.width*K,c.height*K),Image.LANCZOS);S=c.size;q=np.asarray(c).astype(float);Y=q[...,:3].max(-1)
bowl=poly(S,[(108,281),(300,272),(560,266),(800,270),(1033,282),(610,701),(605,705),(605,940),(517,972),(517,701)],1)
ol=poly(S,[(590,390),(590,225),(820,225),(990,95),(1080,95),(1080,190),(860,310),(850,390)],0)*np.clip((Y-52)/34,0,1)*np.asarray(c.split()[3])/255
q[...,3]=np.maximum(bowl,ol)*255;g=Image.fromarray(q.clip(0,255).astype(np.uint8));save(g.crop((90,90,1080,980)).resize((640,575),Image.LANCZOS),'glass')

# ---- the coloured circle and the beam, with airbrush grain. The logo is 1200 x 800
rng=np.random.default_rng(5);H,W=800,1200;yy,xx=np.mgrid[0:H,0:W].astype(float);n=rng.random((H,W));G=rng.normal(0,1,(H,W,1))*4
d=np.hypot(xx-600,yy-340);t=np.clip(((xx-600)+(yy-340))/900+.5+(n-.5)*.3,0,1)[...,None]
col=np.array([44,152,164.])*(1-t)+np.array([14,84,96.])*t+G;Image.fromarray(np.dstack([col,np.clip(320-d,0,1)*255]).clip(0,255).astype(np.uint8)).crop((280,20,920,660)).save(f'{L}/disc.webp',quality=86,method=6)
BEAM=[(0,30),(0,62),(1200,860),(1200,400)];m=Image.new('L',(W*2,H*2));ImageDraw.Draw(m).polygon([(x*2,y*2) for x,y in BEAM],fill=255);m=np.asarray(m.resize((W,H),Image.LANCZOS))/255
t=np.clip(xx/1200+(n-.5)*.25,0,1)[...,None];col=np.array([255,242,208.])*(1-t)+np.array([226,180,106.])*t+G;Image.fromarray(np.dstack([col,m*(1-np.clip((t[...,0]-.5)/.46,0,1))*255]).clip(0,255).astype(np.uint8)).save(f'{L}/beam.webp',quality=86,method=6)
# ---- the still one
O=lambda n:Image.open(f'{L}/{n}.webp').convert('RGBA');S=Image.new('RGBA',(W,H));S.alpha_composite(O('disc'),(280,20));S.alpha_composite(O('beam'));S.alpha_composite(O('glass'),(290,10));S.alpha_composite(O('word'),(26,355))
lit=Image.new('RGBA',(W,H));lit.alpha_composite(O('lit'),(26,355));q=np.asarray(lit).copy();q[...,3]=(q[...,3]*m).astype(np.uint8);S.alpha_composite(Image.fromarray(q));S.save(f'{SITE}/hubs/games/chess.webp',quality=90,method=6)
