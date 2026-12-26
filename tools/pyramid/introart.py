import cv2,numpy as np
i=cv2.imread('/tmp/v/ph.png',-1); rgb=i[:,:,:3].copy(); H,W=rgb.shape[:2]
yy,xx=np.mgrid[:H,:W]
hsv=cv2.cvtColor(rgb,cv2.COLOR_BGR2HSV); dark=((hsv[:,:,2]<118)).astype(np.uint8)
def box(a,b,c,d): return (xx>a)&(xx<c)&(yy>b)&(yy<d)
zone=box(200,240,325,350)|box(395,228,520,350)|box(295,372,442,442)
m=(dark&zone).astype(np.uint8)
m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
ch=((xx-217)**2+(yy-365)**2<41**2)|((xx-498)**2+(yy-365)**2<41**2); m|=ch.astype(np.uint8); m[(yy<232)]=0
# beard, for its own layer
b=((hsv[:,:,0]>12)&(hsv[:,:,0]<32)&(hsv[:,:,1]>110)&box(314,458,406,556)).astype(np.uint8)
poly=np.array([[317,476],[322,467],[345,462],[362,461],[385,463],[400,470],[404,480],[397,494],[393,510],[394,540],[390,570],[386,590],[392,612],[391,632],[380,647],[362,651],[345,648],[335,634],[333,612],[341,594],[338,570],[333,545],[331,510],[325,494]])
bm=np.zeros((H,W),np.uint8); cv2.fillPoly(bm,[poly],255,cv2.LINE_AA)
be=rgb.copy(); bA=cv2.GaussianBlur(bm,(3,3),0); bA=np.minimum(bA,i[:,:,3])
bx,by,bw,bh=305,450,110,204
cv2.imwrite('beard.png',np.dstack([be,bA])[by:by+bh,bx:bx+bw])
m2=cv2.dilate(m|(bm>40).astype(np.uint8),np.ones((3,3),np.uint8)); 
m2|=cv2.dilate((bm>40).astype(np.uint8),np.ones((13,13),np.uint8))
o=cv2.inpaint(rgb,m2,7,cv2.INPAINT_TELEA)
s=cv2.GaussianBlur(o,(0,0),7); k=cv2.GaussianBlur((m*255).astype(np.uint8),(0,0),3)[:,:,None]/255.
o=(o*(1-k)+s*k).astype(np.uint8)
L=np.zeros((H*4,W*4),np.uint8)
for x in (217,498): cv2.circle(L,(x*4,365*4),37*4,255,-1)
L=cv2.resize(L,(W,H),interpolation=cv2.INTER_AREA)[:,:,None]/255.*.92; o=(o*(1-L)+np.array([84,112,199])*L).astype(np.uint8)
a=i[:,:,3].copy()
out=np.dstack([o,a]); cv2.imwrite('blank.png',out)
v=out.copy(); bg=np.full_like(rgb,(120,85,85)); al=a[:,:,None]/255.; cv2.imwrite('b.jpg',(o*al+bg*(1-al)).astype(np.uint8))

from PIL import Image
D='/home/user/the-games-room/site/brand/pyramid/film/'
Image.open('/tmp/v/f/throne.png').convert('RGB').save(D+'throne.webp',quality=84,method=6)
Image.open('blank.png').save(D+'ph-blank.webp',quality=90,method=6); Image.open('beard.png').save(D+'ph-beard.webp',quality=90,method=6)
