import torch,numpy as np,cv2
src=cv2.cvtColor(cv2.imread('/mnt/project-files/concepts/five-dice/src/gods2.png'),cv2.COLOR_BGR2RGB)
print(src.shape);H,W=src.shape[:2]
k=W/2000
def R(m,x0,y0,x1,y1): m[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]=1
cols=[(123,458),(291,330),(459,462),(624,220),(792,382),(959,516),(1127,249),(1302,362)]
mc=np.zeros((H,W),np.uint8)
for x,y in cols: R(mc,x-66,y-8,x+66,min(y+30,660)); R(mc,x-52,y,x+52,600); R(mc,x-62,590,x+62,672)
md=np.zeros((H,W),np.uint8)
for x0,x1 in [(108,284),(382,554),(664,834),(940,1104),(1212,1380)]: R(md,x0,788,x1,975)
ms=np.zeros((H,W),np.uint8); R(ms,1512,118,1978,1000)
net=torch.jit.load('lama/big-lama.pt',map_location='cpu').eval()
def lama(im,m):
    ph,pw=(-H)%8,(-W)%8
    a=np.pad(im,((0,ph),(0,pw),(0,0)),mode='reflect');b=np.pad(m,((0,ph),(0,pw)),mode='reflect')
    with torch.no_grad(): o=net(torch.from_numpy(a).permute(2,0,1)[None].float()/255,torch.from_numpy(b)[None,None].float())
    o=(o[0].permute(1,2,0).numpy()[:H,:W]*255).clip(0,255).astype(np.uint8)
    f=cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),2)[...,None]*0+m[...,None]
    return (im*(1-f)+o*f).astype(np.uint8)
w=lambda n,i:cv2.imwrite(n,cv2.cvtColor(i,cv2.COLOR_RGB2BGR))
a=lama(src,md); w('p-nodice.png',a)
b=lama(a,ms); b=b; w('p-noslab.png',b)
c=lama(b,mc); w('p-clean.png',c)
d=lama(a,mc); w('p-slabonly.png',d)
