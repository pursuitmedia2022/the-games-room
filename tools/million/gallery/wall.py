# bgc.png (room) -> gallery.jpg 1600 x 1500: the same room with 600 more pixels of silk wall above it
import numpy as np
from PIL import Image, ImageFilter
r=Image.open('bgc.png').convert('RGB').resize((1600,900),Image.LANCZOS); wall=r.crop((0,0,1600,600))
def low(im): return np.asarray(im.filter(ImageFilter.GaussianBlur(70)),float)
flat=np.asarray(wall,float)/np.maximum(low(wall),6)
flat[:16]=flat[31:15:-1]
up=np.concatenate([flat[::-1],flat],0)              # 1200 rows, mirrored at the old top edge
light=np.concatenate([np.repeat(low(wall)[:1],600,0),low(wall)],0)
y,x=np.mgrid[0:1200,0:1600]
pool=np.exp(-(((x-800)/620)**2+((y-400)/330)**2))[...,None]*np.array([44,122,78.])+np.array([5,34,20.])
w=np.clip((900-y)/420,0,1)[...,None]; w=w*w*(3-2*w)
out=np.clip(up*(pool*w+light*(1-w)),0,255)
full=np.concatenate([out,np.asarray(r,float)[600:]],0)
k=np.clip((np.arange(1200)-1060)/140,0,1)[:,None,None]; full[:1200]=full[:1200]*(1-k)+np.concatenate([np.zeros((600,1600,3)),np.asarray(wall,float)],0)*k
Image.fromarray(full.astype('uint8')).save('gallery.jpg',quality=92)
