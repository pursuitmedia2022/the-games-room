# the treasure map paper box: python3 paper.py W H name (units of 200 dots, as boxes.py)
import sys,numpy as np
from PIL import Image,ImageFilter
W,H,N=float(sys.argv[1]),float(sys.argv[2]),sys.argv[3]; PX=200; w,h=round((W+1.1)*PX),round((H+1.0)*PX); r=np.random.default_rng(5)
def noise(sx,oct=6):
    o=0;t=0;a=1
    for k in range(oct): g=r.random((max(2,int(sx*h/w*2**k)+2),int(sx*2**k)+2)).astype(np.float32); o=o+a*np.asarray(Image.fromarray(g).resize((w,h),Image.BICUBIC)); t+=a; a*=.55
    return o/t
def paper(mask_d): # mask_d: how deep inside the edge, in dots
    d=mask_d+(noise(9)-.5)*46+(noise(60,3)-.5)*16; a=np.clip(d/1.6,0,1); c=np.array([[233,205,146]],np.float32)/255; base=np.ones((h,w,3),np.float32)*c; n=noise(5); base*=(.80+.40*n)[...,None]; base*=(.95+.10*noise(120,3))[...,None]
    for x0 in(.34,.67): X=np.arange(w)/w; f=np.exp(-((X-x0)*w/5)**2)*.16-np.exp(-((X-x0)*w/5-1.8)**2)*.12; base*=(1-f)[None,:,None]
    st=np.clip((noise(4)-.60)*7,0,1)*.16; base*=(1-st)[...,None]*np.array([1,.96,.88])**(st[...,None]*4)
    burn=np.exp(-np.clip(d,0,None)/15); base=base*(1-burn[...,None]*.85)+np.array([.20,.09,.03])*burn[...,None]*.85; warm=np.exp(-np.clip(d,0,None)/60)[...,None]*.42; base=base*(1-warm)+base*np.array([.80,.55,.30])*warm
    dx=np.asarray(Image.fromarray(np.uint8(np.clip(noise(26,5)*255,0,255))).filter(ImageFilter.GaussianBlur(1.2)),np.float32); e=np.gradient(dx,axis=1)+np.gradient(dx,axis=0); base=np.clip(base*(1+np.clip(e,-6,6)[...,None]*.020),0,1)
    return np.dstack([base,a])
Y,X=np.mgrid[0:h,0:w].astype(np.float32); cx,cy=w/2,h/2; d=np.minimum(W*PX/2-np.abs(X-cx),H*PX/2-np.abs(Y-cy)); Image.fromarray(np.uint8(paper(d)*255)).save(f'/tmp/br/bx/paper-{N}.png')
w,h=240,300; Y,X=np.mgrid[0:h,0:w].astype(np.float32); d=np.minimum(90-Y*.36-np.abs(X-110+Y*.03),h-20-Y); 
Image.fromarray(np.uint8(paper(d)*255)).save('/tmp/br/bx/paper-tail.png')
