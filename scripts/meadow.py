"""Makes the footer meadow (meadow.webp) from the photograph of the hero hill: the hill line levelled, the television filled
with other parts of the hill, both ends joined. Run scripts/plant-map.py after it. Needs numpy and Pillow."""
from PIL import Image
import numpy as np
a=np.array(Image.open('src/assets/hero/desk-fg.webp').convert('RGBA')).astype(np.float32)/255
HEAD,H=200,630; X0,X1=900,2880
al=a[...,3]; k=np.ones(41)/41
sm=np.apply_along_axis(lambda r:np.convolve(np.pad(r,20,'edge'),k,'valid'),1,al[:,X0:X1])
top=np.array([np.argmax(sm[:,i]>.85) for i in range(X1-X0)],float)
xs=np.arange(X1-X0)
ok=((xs+X0)<1415)|((xs+X0)>2165)
top=np.polyval(np.polyfit(xs[ok],top[ok],2),xs)   # hill line, passing behind the television
print('hill',top[0],top[len(top)//2],top[-1])
a[...,:3]*=a[...,3:]
def col(x,t):
    # Between pixels (Catmull-Rom): moved by whole pixels, neighbouring columns make saw-teeth of every slanting stem.
    at=np.arange(H)+t-HEAD; i=np.floor(at).astype(int); f=(at-i)[:,None].astype(np.float32)
    def row(n):
        n=np.where(n>1007,2*1007-n,n)   # below the photograph: mirrored
        return np.where((n<0)[:,None],0,a[np.clip(n,0,1007),x])
    p,q,r,s=(row(i+k) for k in (-1,0,1,2))
    return np.clip(q+.5*f*(r-p+f*(2*p-5*q+4*r-s+f*(3*(q-r)+s-p))),0,1)
P=np.stack([col(X0+i,top[i]) for i in xs],1)
W=P.shape[1]
lum=P[...,:3]@np.array([.35,.5,.15],np.float32)
L,R=1405-X0,2175-X0
# behind the television: other parts of the hill
def matte(inside,l): # inside 0..1, ends along bright blades
    return np.clip((l*1.6+inside*2.4-1.4)/.35,0,1)[...,None]
F=P.copy(); mid=(L+R)//2; ov=50; n=mid-L
def lay(x,piece):   # piece over F, both ends along the blades
    w=piece.shape[1]; e=np.clip(np.minimum(np.arange(w),w-1-np.arange(w))/(2*ov),0,1)[None].repeat(H,0)
    m=matte(e,piece[...,:3].mean(-1)); F[:,x:x+w]=piece*m+F[:,x:x+w]*(1-m)
F[:,L:mid]=P[:,R+190:R+190+n]; F[:,mid:R]=P[:,L-(R-mid)-40:L-40]
lay(L-ov,P[:,R+190-ov:R+190+n+ov].copy()); lay(mid-ov,P[:,L-(R-mid)-40-ov:L-40+ov].copy())
# in front of it: the photograph as it is
yy=np.arange(H)[:,None]; src=yy+top[None]-HEAD
inn=np.clip((src-575)/90,0,1)
m=matte(inn,lum)
mask=np.zeros((H,W,1),np.float32); mask[:,L-20:R+20]=1; 
edge=((xs>=L-ov)&(xs<R+ov))[None,:,None]
G=np.where(edge,P*m+F*(1-m),P)

# sideways repeat
T=140; q=np.linspace(0,1,T)[None].repeat(H,0)
head,tail=G[:,:T],G[:,-T:]
m=matte(q,head[...,:3].mean(-1))
G=np.concatenate([head*m+tail*(1-m),G[:,T:-T]],1)
G*=np.clip((np.arange(H)-3)/40,0,1)[:,None,None]
rgb=np.where(G[...,3:]>0,G[...,:3]/np.maximum(G[...,3:],1e-4),0)
im=Image.fromarray((np.clip(np.concatenate([rgb,G[...,3:]],-1),0,1)*255+.5).astype(np.uint8))
im.save('src/assets/hero/meadow.webp',quality=84,method=6,use_sharp_yuv=True); print(im.size)
