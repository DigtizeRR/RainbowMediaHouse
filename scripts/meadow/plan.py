"""Colours the fields, says where each plant stands, and writes src/assets/meadow/. See fetch.py."""
import random; from pack import *
D=1.3; r3=lambda v:round(float(v),3)
def step(a,lo,hi): k=np.clip((a-lo)/(hi-lo),0,1); return k*k*(3-2*k)
def lanc(a,w,h):
    p=a.copy(); p[...,:3]*=p[...,3:]; q=np.stack([np.asarray(Image.fromarray(p[...,c]).resize((w,h),Image.LANCZOS)) for c in range(4)],-1).clip(0,1); q[...,:3]/=np.maximum(q[...,3:],1e-4); return q.clip(0,1)
# --- the field: greener, deeper between the stems, and in the shade of the page's end at the bottom
body=arr(Image.open(B+'body.png')); H,W=body.shape[:2]; full=2000*H/W
sky=np.argmax(body[...,3].mean(1)>.6)/H*full      # units from the top of the picture to the line of the field
LINE=335; top=LINE+sky; print('field',full,'line',sky)
u=2000/W; ys=top-np.arange(H)*u
c=body[...,:3]; c=sat(c,.80)*np.array([.96,1.02,1.0],np.float32); c=np.clip(c,0,1); l=c.mean(-1,keepdims=True)
c=c*(.62+.66*step(l,.05,.52))                        # contrast: dark gaps, light tips
c=c+(c-soften(c,1.1))*.35; low=step(-ys,-120,10)[:,None,None]; c=np.clip(c,1e-4,1)
c=c**(1+.55*low)*(1-.30*low)                          # shade with texture: gaps go dark first, tips stay
c=sat(c,.95); body=np.concatenate([np.clip(c,0,1),body[...,3:]],-1)
keep=int(np.ceil(top/u)); body=body[:keep]; TOP=max(0,int(np.argmax(body[...,3].max(1)>.05))-4); body=body[TOP:]
box=[-1000,r3(top-TOP*u-body.shape[0]*u),2000,r3(body.shape[0]*u)]
def ground(a,name,w,q,al=80):
    h=round(a.shape[0]*w/a.shape[1]); a=bleed(lanc(a,w,h)); pic(a).save(OUT+name,quality=q,speed=6); print(name,(w,h),os.path.getsize(OUT+name)//1024,'KB')
ground(body,'body.avif',min(W,2800),int(os.environ.get('Q',47)))
# phones: another stretch of the same field, 800 units wide
P0=.52; k0=int(P0*W); k1=k0+int(.4*W); ground(body[:,k0:k1],'body-small.avif',1100,47); boxS=[-400,box[1],800,box[3]]
# --- far away: soft, pale, blue
far=arr(Image.open(B+'far.png')); fh=2050*far.shape[0]/far.shape[1]; fl=np.argmax(far[...,3].mean(1)>.6)/far.shape[0]*fh
p=far.copy(); p[...,:3]*=p[...,3:]; p=soften(p,.8)
p[...,:3]/=np.maximum(p[...,3:],1e-4); f=p[...,:3]; f=sat(f,.72); f=.5*.0+f*.80+.06; f=f*.76+np.array([.60,.71,.82],np.float32)*.24
ftop=388+fl; cut=int((ftop-285)/fh*far.shape[0]); far=np.concatenate([f,p[...,3:]],-1)[:cut]; ground(far,'far.avif',1100,45)
boxF=[-1025,r3(ftop-cut*fh/p.shape[0]),2050,r3(cut*fh/p.shape[0])]
# --- plants. i: (x, height of its top, size, side)
back={7:(-790,238,1),8:(-690,205,1),6:(-622,140,1.05),9:(-745,118,1.05), 17:(-515,150,.95),21:(-585,78,1.1),
 2:(-335,246,.92),0:(-262,150,1.05),3:(-205,212,.9), 23:(52,112,1.05),
 5:(300,232,.9),11:(372,176,1),10:(425,112,1.1), 14:(745,196,.95),20:(835,122,1.1),22:(700,84,1.1),
 13:(930,212,.95),12:(985,140,1.05), 4:(-955,168,1),15:(-905,92,1.1),
 26:(34,402,1.0,-1),32:(66,345,1.0,-1),30:(-26,392,1.05,1), 35:(700,268,1),36:(-120,190,1.1),
 37:(-845,150,1),38:(-470,205,1),39:(-60,250,.9),40:(215,170,1),41:(-300,70,1.1),42:(540,150,1),43:(860,215,.95),44:(-700,70,.8),45:(20,60,1),46:(380,58,1.05),47:(-960,60,1.1)}
front={28:(-455,297,.9),29:(-96,291,.85),31:(236,295,.8),27:(545,298,.85),
 48:(10,255,1.2,-1),52:(66,205,1.5,-1),51:(-14,265,1.2,1),53:(-70,215,1.5,1),49:(120,92,.9,-1),50:(-135,84,1,1), 54:(96,172,1,-1),56:(-96,168,1,1),55:(-215,92,1,1)}
backS={7:(-205,240,.95),6:(-120,150,1),17:(-250,92,.9), 0:(70,215,1),4:(130,140,1),23:(-20,92,1.1), 20:(215,190,.9),22:(250,84,1),12:(300,235,.9),
 26:(20,345,.9,-1),30:(-14,338,.9,1),36:(-60,205,1),38:(10,240,.9),42:(160,72,1),41:(-170,58,1.1),45:(60,50,.9)}
frontS={29:(-75,293,.85),28:(120,294,.8), 52:(14,225,1.1,-1),53:(-16,215,1.1,1),54:(50,128,.75,-1),56:(-44,128,.8,1)}
random.seed(4)
def plants(L,S,dens):
    out=[]
    for i,v in L.items():
        x,t,size=v[:3]; side=v[3] if len(v)>3 else 0; l,tp,w,h,root=S[i]; k=INFO[i]['kind']; z=size*(D/dens(i)); high=h/D*z
        y=t-high; tip=min(7.1,max(5.2,high*.034)*(1.25 if k in('seed','near') else 1)*random.uniform(.85,1.15))  # leans up to 1.12 times this
        neck=.6 if k in('orange','blue','pink','nearflower') else 1
        light=1-.10*step(np.array(130.-t),0,110)
        foot={'near':.02,'nearflower':.03,'seed':.22,'tuft':.2}.get(k,.24)
        out.append((y,[l,tp,w,h, side,x,r3(y),r3(root), r3(tip),r3(random.uniform(4.2,6.8)),r3(random.uniform(0,1.6)),neck, r3(z),r3(light),foot,1]))
    return [p for _,p in sorted(out,key=lambda a:-a[0])]
one=lambda i:D; nd=lambda i:.6 if INFO[i]['kind'].startswith('near') else D
def sheet2(items,width,name,q,dens,blur={}):
    # each plant at its own density
    import pack
    C={i:cutout(i,dens(i),blur.get(i,0)) for i in items}; old=pack.cutout; pack.cutout=lambda i,d,b=0:C[i]
    r=sheet(items,D,width,name,q); pack.cutout=old; return r
soft={48:1.5,51:1.6,52:1.2,53:1.3,49:1.9,50:1.9,54:1.3,55:1.7,56:1.3}
SB=sheet2(list(back),2048,'plants.avif',46,one); SF=sheet2(list(front),1024,'near.avif',46,nd,soft); SS=sheet2(sorted(set(backS)|set(frontS)),1400,'plants-small.avif',46,nd,soft)
plans=dict(back=dict(grounds=[dict(picture='far',box=boxF,sway=.3),dict(picture='body',box=box,sway=.7)],picture='plants',density=D,plants=plants(back,SB,one)),
 front=dict(grounds=[],picture='near',density=D,plants=plants(front,SF,nd)),
 backSmall=dict(grounds=[dict(picture='bodySmall',box=boxS,sway=.7)],picture='plantsSmall',density=D,plants=plants(backS,SS,nd)),
 frontSmall=dict(grounds=[],picture='plantsSmall',density=D,plants=plants(frontS,SS,nd)))
json.dump(plans,open(OUT+'plans.json','w'),separators=(',',':'))
print('wide',sum(os.path.getsize(OUT+f) for f in('body.avif','far.avif','plants.avif','near.avif'))//1024,'small',sum(os.path.getsize(OUT+f) for f in('body-small.avif','plants-small.avif'))//1024)
