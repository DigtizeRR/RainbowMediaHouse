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
c=sat(c,.95)
# uneven ground: (x, y, half width, half height, how much), gaps where the grass is thin and dark, and patches gone dry
from scipy.ndimage import zoom
rough=np.random.default_rng(3); xs=(np.arange(W)-W/2)*u; ys_=ys
def patches(L):
    n=sum(zoom(rough.normal(size=(a,b)),(H/a,W/b),order=3)[:H,:W]*k for a,b,k in((9,34,.30),(26,96,.22))); m=np.zeros((H,W),np.float32)
    for x,y,w,h,k in L: m=np.maximum(m,k*step(1.25-np.hypot((xs[None]-x)/w,(ys_[:,None]-y)/h)+n,0,.75))
    return m[...,None].astype(np.float32)
gaps=patches([(-470,178,75,24,.9),(-830,205,60,20,.8),(95,176,95,20,.75),(-120,92,90,24,.9),(470,112,110,26,.9),(690,216,80,18,.8),(215,226,60,14,.7),(-640,60,80,22,.7),(900,80,70,24,.8)])
dry=patches([(-560,232,95,20,.75),(-60,150,85,24,.85),(600,176,105,26,.8),(330,70,75,20,.6),(-900,130,60,24,.6),(840,235,70,16,.7)])
l=(c@np.array([.3,.59,.11],np.float32))[...,None]
c=c*(1-dry)+(c*.35+l*np.array([1.24,1.05,.62],np.float32)*.72)*dry
c=np.clip(c,1e-4,1)**(1+.75*gaps)*(1-.22*gaps)
body=np.concatenate([np.clip(c,0,1),body[...,3:]],-1)
keep=int(np.ceil(top/u)); body=body[:keep]; TOP=max(0,int(np.argmax(body[...,3].max(1)>.05))-4); body=body[TOP:]
box=[-1000,r3(top-TOP*u-body.shape[0]*u),2000,r3(body.shape[0]*u)]
def ground(a,name,w,q,al=80):
    h=round(a.shape[0]*w/a.shape[1]); a=bleed(lanc(a,w,h)); pic(a).save(OUT+name,quality=q,speed=6); print(name,(w,h),os.path.getsize(OUT+name)//1024,'KB')
ground(body,'body.avif',min(W,2800),44)
# phones: another stretch of the same field, 800 units wide
P0=.52; k0=int(P0*W); k1=k0+int(.4*W); ground(body[:,k0:k1],'body-small.avif',1100,47); boxS=[-400,box[1],800,box[3]]
# --- far away: soft, pale, blue
far=arr(Image.open(B+'far.png')); fh=2050*far.shape[0]/far.shape[1]; fl=np.argmax(far[...,3].mean(1)>.6)/far.shape[0]*fh
p=far.copy(); p[...,:3]*=p[...,3:]; p=soften(p,.8)
p[...,:3]/=np.maximum(p[...,3:],1e-4); f=p[...,:3]; f=sat(f,.72); f=.5*.0+f*.80+.06; f=f*.76+np.array([.60,.71,.82],np.float32)*.24
ftop=388+fl; cut=int((ftop-285)/fh*far.shape[0]); far=np.concatenate([f,p[...,3:]],-1)[:cut]; ground(far,'far.avif',1100,45)
boxF=[-1025,r3(ftop-cut*fh/p.shape[0]),2050,r3(cut*fh/p.shape[0])]
# --- plants. i: (x, height of its top, size, side)
# beds. Far: small, soft, sparse, up to the line of the field; then larger and sharper towards the front, all across the width
BEDS={83:(-885,322,.62),84:(-705,300,.56),81:(-545,262,.64),94:(-418,250,.62),99:(-262,250,.72),77:(-128,254,.64),88:(30,252,.54),91:(150,248,.64),79:(282,256,.64),80:(470,258,.58),97:(590,262,.72),85:(700,304,.62),82:(866,320,.60),
 74:(-112,200,.82),76:(84,184,.74),75:(-560,184,.82),100:(-408,200,.86),86:(706,206,.78),87:(508,194,.84),73:(266,158,.80),
 89:(-36,124,.94),92:(336,120,.94),98:(168,146,1.0),93:(640,116,.98),96:(-660,100,1.0),78:(884,150,.94),95:(476,70,1.15),90:(-178,76,1.15)}
BEDS_S={83:(-226,254,.62),77:(-40,254,.62),80:(156,256,.58),99:(66,216,.80),86:(-236,168,.74),74:(-58,194,.76),81:(214,184,.80),89:(-134,106,.92),98:(6,124,.95),93:(150,76,1.0)}
back={7:(-790,238,1),8:(-690,205,1),6:(-622,140,1.05),9:(-745,118,1.05), 17:(-515,150,.95),21:(-585,78,1.1),
 2:(-352,240,.80),0:(-292,168,1.0),58:(-236,196,.72),3:(-318,112,.72), 23:(52,112,1.05),   # blue: one thick patch,
 5:(352,226,.58), 101:(-78,205,.8),102:(38,158,1),103:(176,214,.85),104:(214,132,1.1),105:(520,190,.9),106:(-452,128,1),107:(640,236,.75),   # a small thin one, and some alone
 11:(398,150,1),10:(425,112,1.1), 14:(745,196,.95),20:(835,122,1.1),22:(700,84,1.1),
 13:(930,212,.95),12:(985,140,1.05), 4:(-955,168,1),15:(-905,92,1.1),
 59:(-548,268,1),60:(118,252,.95),61:(470,240,.9),62:(-20,226,.8),33:(-655,226,1.1),34:(885,232,1.1),25:(-160,58,1),
 63:(-96,176,1),64:(612,198,1),65:(-590,238,.8),66:(560,150,.9),67:(845,176,.95),
 26:(34,402,1.0,-1),32:(66,345,1.0,-1),30:(-26,392,1.05,1), 35:(700,268,1),36:(-120,190,1.1),
 37:(-845,150,1),38:(-470,205,1),39:(-60,250,.9),40:(215,170,1),41:(-300,70,1.1),42:(540,150,1),43:(860,215,.95),44:(-700,70,.8),45:(20,60,1),46:(380,58,1.05),47:(-960,60,1.1)}
# single plants between the beds
back.update({9:(-262,214,.7),16:(188,176,.9),18:(-300,96,1),19:(596,196,.9),24:(12,196,.9)})
# flowers, not grass: most tufts, dry tufts and seed heads give way to them
for i in (37,38,39,40,41,42,43,44,45,46,47,63,64,65,66,67,59,61,62,36,33, 58,3,5,102,103,105,107): back.pop(i)
back.update(BEDS)
front={70:(-300,328,1.05),71:(58,297,.74),72:(252,322,.96), 68:(134,226,.72,-1),69:(98,168,.82,-1),   # three clumps at the card, blades before the orange flower
 48:(10,255,1.2,-1),52:(66,205,1.5,-1),51:(-14,265,1.2,1),53:(-70,215,1.5,1),49:(120,92,.9,-1),50:(-135,84,1,1), 54:(100,126,.7,-1),56:(-96,168,1,1),55:(-215,92,1,1)}
backS={7:(-205,240,.95),6:(-120,150,1),102:(-20,176,.9),104:(196,120,1),63:(-52,132,.8),61:(-128,246,.75),17:(-250,92,.9), 0:(70,215,1),4:(130,140,1),23:(-20,92,1.1), 20:(215,190,.9),22:(250,84,1),12:(300,235,.9),
 26:(20,345,.9,-1),30:(-14,338,.9,1),36:(-60,205,1),38:(10,240,.9),42:(160,72,1),41:(-170,58,1.1),45:(60,50,.9)}
for i in (38,42,41,45,63,61,36): backS.pop(i)
backS.update(BEDS_S)
frontS={71:(-128,316,.74),72:(96,320,.74), 68:(68,176,.57,-1), 52:(14,225,1.1,-1),53:(-16,215,1.1,1),54:(50,104,.53,-1),56:(-44,128,.8,1)}
for k in [(101,57,0,.15,.5),(102,1,0,.13,-.6),(103,57,1,.14,-.3),(104,1,1,.12,.7),(105,57,2,.15,-.6),(106,1,2,.12,.4),(107,57,3,.14,.6)]: single(*k)
random.seed(4)
def plants(L,S,dens,seconds=(4.2,6.8)):
    out=[]
    for i,v in L.items():
        x,t,size=v[:3]; side=v[3] if len(v)>3 else 0; l,tp,w,h,root=S[i]; k=INFO[i]['kind']; z=size*(D/dens(i)); high=h/D*z
        y=t-high; tip=min(7.1,max(5.2,high*.034)*(1.25 if k in('seed','near','clump') else 1)*random.uniform(.85,1.15))  # leans up to 1.12 times this
        neck=.82 if k=='single' else .6 if k in('bed','marigold','daisy','orange','blue','pink','nearflower') else 1
        light=1-.10*step(np.array(130.-t),0,110)
        if k in('bed','marigold','daisy'): light+=.30*step(np.array(float(t)),150,250)   # the far ones stand in the shade of the card
        foot={'near':.02,'nearflower':.03,'seed':.22,'tuft':.2,'straw':.2,'clump':.55}.get(k,.24)
        out.append((y,[l,tp,w,h, side,x,r3(y),r3(root), r3(tip),r3(random.uniform(*seconds)),r3(random.uniform(0,1.6)),neck, r3(z),r3(light),foot,1]))
    return [p for _,p in sorted(out,key=lambda a:-a[0])]
SHARP=(54,68,69)   # as sharp as what stands around them
PHONE=(5.3,6.9)   # the wind goes 1.3 times as fast there (Meadow.tsx): 4 to 5.3 s
BED=lambda i,L:(D if L[i][2]<.65 else 1.3)*L[i][2]   # as sharp as it is large
one=lambda i:BED(i,BEDS) if i in BEDS else 1.15 if INFO[i]['kind'] in('seed','straw','tuft') else D; nd=lambda i:BED(i,BEDS_S) if i in BEDS_S else .6 if INFO[i]['kind'].startswith('near') and i not in SHARP else D
def sheet2(items,width,name,q,dens,blur={}):
    # each plant at its own density
    import pack
    C={i:cutout(i,dens(i),blur.get(i,0)) for i in items}; old=pack.cutout; pack.cutout=lambda i,d,b=0:C[i]
    r=sheet(items,D,width,name,q); pack.cutout=old; return r
soft={48:1.5,51:1.6,52:1.2,53:1.3,49:1.9,50:1.9,54:.6,68:.7,69:.9,55:1.7,56:1.3}
far_=[i for i in BEDS if BEDS[i][2]<.65]; SB=sheet2(list(back),2048,'plants.avif',29,one,{i:.55 for i in far_}); SF=sheet2(list(front),1024,'near.avif',36,nd,soft); SS=sheet2(sorted(set(backS)|set(frontS)),1400,'plants-small.avif',30,nd,soft)
plans=dict(back=dict(grounds=[dict(picture='far',box=boxF,sway=.3),dict(picture='body',box=box,sway=.7)],picture='plants',density=D,plants=plants(back,SB,one)),
 front=dict(grounds=[],picture='near',density=D,plants=plants(front,SF,nd)),
 backSmall=dict(grounds=[dict(picture='bodySmall',box=boxS,sway=.7)],picture='plantsSmall',density=D,plants=plants(backS,SS,nd,PHONE)),
 frontSmall=dict(grounds=[],picture='plantsSmall',density=D,plants=plants(frontS,SS,nd,PHONE)))
json.dump(plans,open(OUT+'plans.json','w'),separators=(',',':'))
print('wide',sum(os.path.getsize(OUT+f) for f in('body.avif','far.avif','plants.avif','near.avif'))//1024,'small',sum(os.path.getsize(OUT+f) for f in('body-small.avif','plants-small.avif'))//1024)
