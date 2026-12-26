# letters: the original painted faces, each with a whole wooden side of its own, so they can move apart
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as N
im=Image.open('logo4.png').convert('RGBA');A=np.asarray(im);a=A.astype(int);r,g,b,al=[a[...,i] for i in range(4)]
face=(al>200)&(r>205)&(b<95)&(r-b>140);core=N.binary_opening(face,iterations=3);l,n=N.label(core)
SEED=dict(D=(440,500),O=(660,560),U=(900,400),B=(1150,400),L=(1360,400),E=(1520,400),b=(700,850),i=(1010,760),l=(1130,760),m=(1360,760))
boxes={(272,323):'D',(629,320):'O',(863,239):'U',(1063,199):'B',(1283,152):'L',(1471,92):'E',(599,615):'b',(929,563):'i',(1045,538):'l',(1259,508):'m'}
H,W=l.shape;yy,xx=np.mgrid[0:H,0:W];out={}
S=26;DX,DY=1.0,.95 # how deep the wood is, and which way
for k in range(1,n+1):
    m=l==k;s=m.sum()
    if s<12000: continue
    ys,xs=np.where(m);name=min(boxes,key=lambda q:abs(q[0]-xs.min())+abs(q[1]-ys.min()));c=boxes[name]
    m=N.binary_dilation(m,iterations=5)&((al>120)&(r>150)&(r-b>80)|m);m=N.gaussian_filter(m.astype(float),3.2)>.5
    soft=np.clip(N.gaussian_filter(m.astype(float),1.1)*1.6-.3,0,1)
    rim=N.binary_dilation(m,iterations=5)
    side=np.zeros((H,W));depth=np.zeros((H,W))
    for d in range(S,-1,-1):
        q=np.roll(np.roll(rim,round(d*DY),0),round(d*DX),1);side[q]=1;depth[q]=d/S
    line=N.binary_dilation(side>0,iterations=4)
    gy,gx=np.gradient(N.gaussian_filter(rim.astype(float),3));light=np.clip(.5+(gy*1.1-gx*.9)*4,0,1) # undersides darker, right sides lighter
    # wood
    grain=N.gaussian_filter(np.random.default_rng(3).standard_normal((H,W)),(1,14));grain/=grain.std()
    base=np.stack([78-34*depth+6*grain,38-20*depth+3*grain,18-10*depth+2*grain],-1)
    # sides that face down are darker than those that face right: use the shape's lower edge
    down=np.roll(rim,0,1);im3=np.zeros((H,W,4));im3[line]=[26,12,6,255];sm=side>0;im3[sm,:3]=np.clip(base[sm],0,255);im3[sm,3]=255
    ed=rim&~N.binary_erosion(rim,iterations=3);im3[ed,:3]=[34,15,7]
    im3[rim&~ed,:3]=[92,40,14]
    # the original painted face
    idx=N.distance_transform_edt(~l.astype(bool)|(l!=k),return_distances=False,return_indices=True);col=A[idx[0],idx[1],:3].astype(float);good=(l==k);col[good]=A[good][:,:3]
    im3[...,:3]=im3[...,:3]*(1-soft[...,None])+col*soft[...,None]
    hi=np.clip(soft-np.roll(np.roll(soft,3,0),3,1),0,1)*.55;im3[...,:3]+= (255-im3[...,:3])*hi[...,None]
    al2=N.gaussian_filter((im3[...,3]>0).astype(float),.8)*255;im3[...,3]=np.where(im3[...,3]>0,np.maximum(al2,0),al2);
    empty=(im3[...,:3].sum(-1)==0);im3[empty,:3]=[26,12,6]
    I=Image.fromarray(np.clip(im3,0,255).astype('u1'));bb=I.getchannel('A').point(lambda v:255*(v>4)).getbbox();out[c]=(I.crop(bb),bb);I.crop(bb).save(f'L_{c}.png');print(c,bb)
import json;json.dump({c:b for c,(_,b) in out.items()},open('letters.json','w'))
t=Image.new('RGBA',(W,H),(60,120,70,255))
for c in 'DOUBLEbilm': I,bb=out[c];t.alpha_composite(I,bb[:2])
t2=Image.new('RGBA',(W,H),(255,255,255,255));t2.alpha_composite(im)
s=Image.new('RGB',(2048,576));s.paste(t.convert('RGB').resize((1024,576)),(0,0));s.paste(t2.convert('RGB').resize((1024,576)),(1024,0));s.save('cmp.png')
