"""Cuts out, colours and packs the rendered plants. See fetch.py."""
import json,os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
def soften(a,r): return gaussian_filter(a,(r,r,0)).astype(np.float32)
B=os.environ.get('MEADOW', '/tmp/meadow') + '/'; OUT='src/assets/meadow/'
os.makedirs(OUT,exist_ok=True); INFO={d['i']:d for d in json.load(open(B+'s/info.json'))}
UNIT=740   # units per metre at the front of the field
GROW=dict(blue=1.3,pink=1.3,orange=1.12,seed=1.05,tuft=1.0,near=2.1,nearflower=2.6)
CUT=dict(blue=.38,pink=.38,orange=.18,seed=.18,tuft=.10,near=.0,nearflower=.12)   # foot left out: it is hidden in the grass
def arr(im): return np.asarray(im.convert('RGBA'),np.float32)/255
def pic(a): return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
def sat(rgb,k):
    l=(rgb@np.array([.3,.59,.11],np.float32))[...,None]; return l+(rgb-l)*k
def bleed(a,n=6):
    """Gives clear pixels the colour of the plant next to them, so nothing white or dark shows at the edge."""
    im=pic(a); al=im.getchannel('A'); base=Image.new('RGBA',im.size,(0,0,0,0))
    pre=a.copy(); pre[...,:3]*=pre[...,3:]
    acc=pre.copy()
    for r in (1,2,4,8,16):
        b=soften(pre,r)
        acc=acc+(b*(1-np.clip(acc[...,3:],0,1)))*(acc[...,3:]<.98)
    o=a.copy(); w=a[...,3:]; m=np.clip(w*4,0,1); o[...,:3]=a[...,:3]*m+acc[...,:3]/np.maximum(acc[...,3:],1e-5)*(1-m); return np.clip(o,0,1)
def cutout(i,density,blur=0):
    """The plant cropped to what shows; its root, 0..1 from the left; its size in units."""
    d=INFO[i]; k=d['kind']; im=Image.open(f'{B}s/{i:02d}.png').convert('RGBA'); W,H=im.size
    rx=d['root'][0]*W; ry=H-d['root'][1]*H; top=np.argmax(np.asarray(im)[...,3].max(1)>20); bottom=round(ry-(ry-top)*CUT[k])
    a=np.asarray(im)[:bottom,:,3]; cols=np.where(a.max(0)>20)[0]; x0,x1=cols[0],cols[-1]+1
    im=im.crop((x0,top,x1,bottom)); u=UNIT*GROW[k]/(W/d['w']); w,h=im.width*u,im.height*u
    p=arr(im); p[...,:3]*=p[...,3:]; pm=[Image.fromarray(p[...,c]).resize((max(2,round(w*density)),max(2,round(h*density))),Image.LANCZOS) for c in range(4)]
    m=6+int(blur*2.5); q=np.stack([np.pad(np.asarray(c,np.float32),((m,0),(m,m))) for c in pm],-1).clip(0,1)
    if blur: q=soften(q,blur)
    q[...,:3]/=np.maximum(q[...,3:],1e-4); q[...,:3]=grade(q[...,:3],k); 
    return bleed(q),((rx-x0)*u*density+m)/q.shape[1]
def grade(c,k):
    c=np.clip(c,0,1)
    if k in('seed','tuft','near'): c=sat(c,.92)*np.array([1.0,.99,.92],np.float32)
    else: c=np.clip(sat(c,.92)*1.16+.012,0,1)
    if k in('pink','nearflower'):
        m=np.clip((c[...,0]-c[...,1])*6-.3,0,1)*np.clip((c[...,2]-c[...,1])*6,0,1); c=c*(1-m[...,None])+c*np.array([1.09,.97,.86],np.float32)*m[...,None]
    return np.clip(c,0,1)
def sheet(items,density,width,name,quality,blur={}):
    """Shelves of cut-outs. Returns left, top, width, height, root by plant."""
    C={i:cutout(i,density,blur.get(i,0)) for i in items}; order=sorted(items,key=lambda i:-C[i][0].shape[0]); x=y=shelf=0; at={}; shelves=[]
    for i in order:
        h,w=C[i][0].shape[:2]
        for s in shelves:
            if s[1]+w<=width and h<=s[2]: at[i]=(s[1],s[0],w,h); s[1]+=w; break
        else: at[i]=(0,y,w,h); shelves.append([y,w,h]); y+=h
    S=np.zeros((y,width,4),np.float32)
    for i,(x,t,w,h) in at.items(): S[t:t+h,x:x+w]=C[i][0]
    pic(S).save(OUT+name,quality=quality,speed=6)
    print(name,(width,y),os.path.getsize(OUT+name)//1024,'KB'); return {i:(*at[i],C[i][1]) for i in at}
