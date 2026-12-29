"""Cuts out, colours and packs the rendered plants. See fetch.py."""
import json,os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, binary_dilation, label, find_objects
def soften(a,r): return gaussian_filter(a,(r,r,0)).astype(np.float32)
B=os.environ.get('MEADOW', '/tmp/meadow') + '/'; OUT='src/assets/meadow/'
os.makedirs(OUT,exist_ok=True); INFO={d['i']:d for d in json.load(open(B+'s/info.json'))}
UNIT=740   # units per metre at the front of the field
GROW=dict(blue=1.3,pink=1.3,orange=1.12,seed=1.05,tuft=1.0,straw=1.0,clump=1.0,single=1.3,bed=1.2,marigold=1.0,daisy=.85,near=2.1,nearflower=2.6)
CUT=dict(blue=.38,pink=.38,orange=.18,seed=.18,tuft=.10,straw=.10,clump=.06,single=.0,bed=.36,marigold=.16,daisy=.2,near=.0,nearflower=.12)   # foot left out: it is hidden in the grass
GOLD=(24,91,93,94,96)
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
    q[...,:3]/=np.maximum(q[...,3:],1e-4); q[...,:3]=grade(q[...,:3],k)
    if i in GOLD: r_,g_=q[...,0],q[...,1]; q[...,1]=g_+(np.clip(r_*.80,0,1)-g_)*np.clip((r_-g_*1.25)*6,0,1)*np.clip(r_*3-1,0,1)   # yellow ones
    return bleed(q),((rx-x0)*u*density+m)/q.shape[1]
def single(i,source,n,long,bow):
    """Plant i: the n-th largest flower of blue plant `source` on a stem of its own, `long` metres. Use a source only for this."""
    d=INFO[source]; a=np.asarray(Image.open(f'{B}s/{source:02d}.png').convert('RGBA'),np.float32)/255; px=a.shape[1]/d['w']
    r,g,b=a[...,0],a[...,1],a[...,2]; blue=(b>g+.12)&(b>r+.15)&(a[...,3]>.4); lab,_=label(binary_dilation(blue,iterations=3))
    size=np.bincount(lab[blue],minlength=lab.max()+1); me=binary_dilation((lab==np.argsort(-size)[n])&blue,iterations=4)
    ys,xs=np.where(me); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; head=a[y0:y1,x0:x1].copy(); head[...,3]*=np.clip(soften(me[y0:y1,x0:x1,None].astype(np.float32),1)*1.6,0,1)[...,0]
    h,w=head.shape[:2]; L=int(long*px); M=60; o=np.zeros((L+h//2,w+2*M,4),np.float32); cx=M+w/2; X=np.arange(o.shape[1])
    for y in range(h//2,o.shape[0]):
        v=(y-h//2)/L; q=X-(cx+bow*np.sin(v*2.4)*v*M*.8); t=1.5+1.1*v
        o[y,:,3]=np.clip(t-np.abs(q)+.5,0,1); o[y,:,:3]=np.array([.34,.42,.13])*(1-.32*np.clip(q/t,-1,1))[:,None]*(1.1-.35*v)
    s=o[:h,M:M+w]; k=head[...,3:]; s[...,:3]=head[...,:3]*k+s[...,:3]*(1-k); s[...,3:]=k+s[...,3:]*(1-k)
    pic(o).save(f'{B}s/{i}.png'); INFO[i]=dict(i=i,kind='single',w=o.shape[1]/px,h=o.shape[0]/px,root=[(cx+bow*np.sin(2.4)*M*.8)/o.shape[1],.01])
def grade(c,k):
    c=np.clip(c,0,1)
    if k=='straw':   # dried: the green goes, the light stays
        l=(c@np.array([.3,.59,.11],np.float32))[...,None]; return np.clip(c*.25+l*np.array([1.22,1.03,.60],np.float32)*.80,0,1)
    if k in('seed','tuft','near','clump'): c=sat(c,.92)*np.array([1.0,.99,.92],np.float32)
    else: c=np.clip(sat(c,.92)*1.16+.012,0,1)
    if k=='daisy':   # the orange flower in white, with a yellow heart
        r,g,b=c[...,0],c[...,1],c[...,2]; petal=np.clip((r-g*1.12-.05)*7,0,1)*np.clip((r-.32)*6,0,1); near=np.clip(gaussian_filter(petal,5)*3,0,1)
        heart=near*(1-petal)*np.clip((r-g*.98)*14,0,1); l=np.clip(r*1.06+.06,0,.97)[...,None]
        c=c*(1-petal[...,None])+l*np.array([.97,.965,.93],np.float32)*petal[...,None]
        c=c*(1-heart[...,None])+np.clip(r[...,None]*1.5+.25,0,1)*np.array([.92,.68,.14],np.float32)*heart[...,None]
    if k in('pink','nearflower','bed'):
        m=np.clip((c[...,0]-c[...,1])*6-.3,0,1)*np.clip((c[...,2]-c[...,1])*6,0,1); c=c*(1-m[...,None])+c*np.array([1.09,.97,.86],np.float32)*m[...,None]
    return np.clip(c,0,1)
def sheet(items,density,width,name,quality,blur={}):
    """Shelves of cut-outs. Returns left, top, width, height, root by plant."""
    C={i:cutout(i,density,blur.get(i,0)) for i in items}; order=sorted(items,key=lambda i:-C[i][0].shape[0]); y=0; at={}; shelves=[]; GAP=8   # so that no plant picks up its neighbour's edge
    for i in order:
        h,w=C[i][0].shape[:2]
        for s in shelves:
            if s[1]+w<=width and h<=s[2]: at[i]=(s[1],s[0],w,h); s[1]+=w+GAP; break
        else: at[i]=(0,y,w,h); shelves.append([y,w+GAP,h]); y+=h+GAP
    S=np.zeros((y,width,4),np.float32)
    for i,(x,t,w,h) in at.items(): S[t:t+h,x:x+w]=C[i][0]
    pic(S).save(OUT+name,quality=quality,speed=6)
    print(name,(width,y),os.path.getsize(OUT+name)//1024,'KB'); return {i:(*at[i],C[i][1]) for i in at}
