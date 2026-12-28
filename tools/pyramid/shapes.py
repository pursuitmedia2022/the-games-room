"""Mine's Bigger: a picture for every sort of stone (lib/droprules.js SHAPES), its patterns side by side, 280 x 70 a metre.
python3 tools/pyramid/shapes.py -> site/brand/pyramid/drop/s-<name>.webp. The flat ones are cut from the ten stones painted first, the tall ones from tall.png."""
from PIL import Image, ImageDraw, ImageEnhance
import numpy as np
S=Image.open('/mnt/project-files/concepts/pyramid/redo/backgrounds/pharaohs-palace/src/slabs.png').convert('RGBA'); O='site/brand/pyramid/drop/'
B=dict(plain=(85,75,885,217),petal=(1080,72,884,221),wing=(85,355,885,226),signs=(1080,357,886,224),window=(85,645,885,221),lotus=(1080,645,886,222),zig=(85,930,886,229),column=(1080,930,886,229),scarab=(86,1217,885,233),eye=(1080,1217,886,233))
def cut(n,x0,x1,y0=0,y1=1):
    x,y,w,h=B[n]; return S.crop((round(x+w*x0),round(y+h*y0),round(x+w*x1),round(y+h*y1)))
def frame(im,W,H,t,lite=False):
    # sits the picture in a polished gold (or marble) edge like the painted stones have
    o=Image.new('RGBA',(W,H)); g=cut('wing',.02,.16,.03,.14).resize((W,H),Image.LANCZOS); y=np.linspace(0,1,H)[:,None]
    base=np.zeros((H,W,4),np.uint8); c=np.array([[255,236,160],[226,168,60],[176,112,24]],float); v=np.stack([np.interp(y[:,0],[0,.25,1],c[:,j]) for j in range(3)],1); base[...,:3]=v[:,None,:]; base[...,3]=255
    o=Image.blend(Image.fromarray(base),g,.35); o.putalpha(255)
    d=ImageDraw.Draw(o); d.rectangle((t-3,t-3,W-t+2,H-t+2),fill=(116,68,14,255)); o.paste(im.resize((W-2*t,H-2*t),Image.LANCZOS).convert('RGB'),(t,t))
    a=np.asarray(o).copy().astype(float); yy=np.linspace(0,1,H)[:,None,None]; a[...,:3]*=1.05-.05*yy-.28*np.clip((yy-.92)/.08,0,1); a[:4,:,:3]=a[:4,:,:3]*.4+255*.6; a[:,:3,:3]*=.8; a[:,-3:,:3]*=.8
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).rounded_rectangle((0,0,W-1,H-1),7,fill=255); a[...,3]=np.asarray(m); return Image.fromarray(a.clip(0,255).astype(np.uint8))
N=Image.open('/mnt/project-files/concepts/pyramid/unbalanced/src/tall.png').convert('RGBA'); t=lambda a,b,c,d: N.crop((a+2,b+2,c-2,d-2))
col=t(975,354,1197,1006); w,h=col.size # the short column: the same one with the middle of its shaft taken out
sh=Image.new('RGBA',(w,h-190)); sh.paste(col.crop((0,190,w,h)),(0,0)); top=col.crop((0,0,w,320)); m=Image.new('L',top.size,255); m.paste(Image.linear_gradient('L').resize((w,60)).transpose(Image.FLIP_TOP_BOTTOM),(0,260)); sh.paste(top,(0,0),m)
K=dict(slab=(1.4,1,[frame(cut('plain',.02,.98,.1,.75),392,70,7),frame(cut('zig',.02,.98,.22,.8),392,70,7),frame(cut('petal',0,1,.28,.76),392,70,7)]),
 tile=(.8,1,[frame(cut('zig',.02,.52,.22,.8),224,70,7),frame(cut('petal',.07,.65,.28,.78),224,70,7),frame(cut('plain',.02,.33,.1,.75),224,70,7)]),
 block=(1.25,2,[frame(cut(n,x,1-x,y,1-y),350,140,8) for n,x,y in [('lotus',.21,.1),('eye',.2,.12),('column',.2,.0),('signs',.22,.1),('plain',.2,.05)]]),
 small=(.8,2,[frame(cut('scarab',.26,.74),224,140,9),frame(cut('lotus',.21,.59,.08,.92),224,140,10)]),
 scarab=(1.16,3,[t(23,777,376,1005)]),window=(.62,3,[t(400,739,566,1006)]),door=(.88,4,[t(590,587,951,1006)]),short=(.52,4,[sh]),
 cat=(.76,5,[t(1221,587,1473,1006)]),ankh=(.5,5,[t(1497,587,1635,1006)]),falcon=(.52,6,[t(1666,369,1845,1007)]),pillar=(.5,6,[t(1867,354,2024,1007)]),column=(.54,6,[col]))
for n,(w,h,L) in K.items():
    W,H=round(w*280),h*70; L=[im.resize((W,H),Image.LANCZOS) for im in L]; o=Image.new('RGBA',(W*len(L),H))
    for i,im in enumerate(L): o.paste(im,(i*W,0))
    o.save(O+f's-{n}.webp',quality=90);
