# frame.png -> foot-gold.png / foot-dark.png: the frame's bottom rail, 2667 x 158 (0.6 = 1600 wide)
from PIL import Image,ImageOps
import numpy as np
f=Image.open('frame.png').convert('RGB');s=f.crop((0,826,1530,984));H=s.height
t=s.crop((450,0,508,H));m=ImageOps.mirror(t);W=2667;o=Image.new('RGB',(W,H));x=0
a=np.asarray(t,float);a=a.mean(1,keepdims=True)*.55+a*.45;  # evens out the light along the plain rail
b=np.repeat(a.mean(1,keepdims=True),t.width,1);beads=slice(18,44);b[beads]=np.asarray(t,float)[beads];t=Image.fromarray(b.astype('uint8'));m=ImageOps.mirror(t)
i=0
while x<W: o.paste(m if i%2 else t,(x,0));x+=t.width;i+=1
def soft(im,l,r,n=26):
    k=Image.new('L',im.size,255);p=np.full((H,im.width),255.);e=np.linspace(0,255,n)
    if l:p[:,:n]=e
    if r:p[:,-n:]=e[::-1]
    return Image.fromarray(p.astype('uint8'))
L=s.crop((285,0,475,H));o.paste(L,(0,0),soft(L,0,1));R=ImageOps.mirror(L);o.paste(R,(W-190,0),soft(R,1,0))
C=s.crop((492,0,1040,H));o.paste(C,(W//2-274,0),soft(C,1,1))
o.save('foot-gold.png')
q=np.asarray(o,float)/255;l=q.mean(2,keepdims=True);d=np.clip((l**1.5)*np.array([.62,.60,.50])*1.0+np.clip(l-.62,0,1)*np.array([.9,.75,.4]),0,1);Image.fromarray((d*255).astype('uint8')).save('foot-dark.png')
