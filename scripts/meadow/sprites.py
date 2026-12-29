"""Every flower, seed head and tuft as a cut-out of its own, seen by the same camera angle in the same light. Goes on where it stopped. See fetch.py."""
import json; from field import *
s=reset(26,.07); light(s,4.6,.75); s.view_settings.exposure=.45; random.seed(5)
hs=plants('flower_heliophila',['small_LOD0','medium_LOD0'],'petal'); ur=plants('flower_ursinia',['a_LOD0','b_LOD0','c_LOD0'],'flower')
ga=plants('flower_gazania',['g_LOD0','h_LOD0','e_LOD0','d_LOD0'],'flower'); tall=plants('grass_medium_01',['tall_a_LOD0','tall_b_LOD0','tall_c_LOD0'],'grass')
sd=plants('grass_bermuda_01',['01_seedling_a','01_seedling_b','01_seedling_d'],'grass'); g2=plants('grass_medium_02',['_b','_c','_d','_e'],'grass')
gm=plants('grass_medium_01',['mid_a_LOD0','mid_b_LOD0'],'grass')
W=(1,1,1,1); L=[]
def add(kind,me,scale,turn,color=W,lean=(0,0)): L.append((kind,me,scale,turn,color,lean))
# blue and pink stars
for i,(m,t,c,k) in enumerate([(0,.2,0,1.0),(0,1.9,1,.92),(1,.7,2,.8),(1,2.6,0,.72),(0,3.5,2,.85),(1,4.4,1,.76)]): add('blue',hs[m],k,t,BLUE[c],(.10,0))
for i,(m,t,c,k) in enumerate([(0,5.3,0,1.05),(1,1.5,1,.78),(1,5.5,2,.84),(0,2.8,3,.95),(1,3.3,0,.7),(0,4.3,1,.9),(1,.1,3,.8),(0,1.1,2,1.0)]): add('pink',hs[m],k,t,PINK[c],(.10,0))
for m,t,k,l in [(0,.3,1.15,.30),(1,1.9,1.2,.42),(2,3.3,1.25,.35),(0,2.7,1.05,.5),(1,4.6,1.1,.25),(2,.9,1.15,.55),(0,5.0,1.2,.38)]: add('orange',ur[m],k,t,W,(l,0))
for m,t,k,l in [(0,.4,1.0,.35),(1,2.2,.95,.45),(2,1.2,1.05,.5),(3,3.9,1.1,.4),(1,5.1,1.0,.6)]: add('orange',ga[m],k,t,W,(l,0))
for m,t,k in [(0,.3,1.1),(0,2.4,1.25),(1,1.0,1.15),(1,4.0,1.3),(2,.4,1.2),(2,3.0,1.35),(0,4.6,.95)]: add('seed',tall[m],k,t,W,(0,random.uniform(-.1,.1)))
for m,t,k in [(0,.6,1.7),(1,2.0,1.9),(2,.9,1.7),(2,3.9,1.5)]: add('seed',sd[m],k,t,W,(0,random.uniform(-.12,.12)))
for m,t,k in [(1,.5,1.1),(2,1.7,.95),(3,.4,.85),(3,2.9,.72),(0,1.0,1.3),(2,4.0,1.0),(1,3.6,1.2),(3,4.9,.9)]: add('tuft',g2[m],k,t,W,(.05,0))
for m,t,k in [(0,.8,1.15),(1,2.5,1.3),(0,3.7,1.05)]: add('tuft',gm[m],k,t,W,(.05,0))
for m,t,k in [(3,1.3,1),(3,5.6,1),(2,2.6,1),(1,5.0,1)]: add('near',g2[m],k,t,W,(.05,0))
for m,t,k in [(0,1.2,1),(1,5.6,1)]: add('near',tall[m],k,t,W,(0,.05))
add('nearflower',ur[2],1,5.2,W,(.45,0)); add('nearflower',ga[0],1,2.9,W,(.5,0)); add('nearflower',hs[0],1,2.2,PINK[1],(.1,0))
# more of the same, each turned another way: blue plants to take single flowers from, seed heads, dry tufts, blades close by
for m,t,k in [(0,4.1,.95),(1,5.2,.7)]: add('blue',hs[m],k,t,BLUE[0],(.10,0))
for m,t,k in [(0,3.6,1.3),(1,5.5,1.2),(2,1.7,1.4),(1,2.5,1.25)]: add('seed',tall[m],k,t,W,(0,random.uniform(-.12,.12)))
for me,t,k in [(g2[1],5.3,1.0),(gm[0],2.1,1.2),(g2[2],.2,1.1),(gm[1],5.4,1.1),(g2[0],3.2,1.15)]: add('straw',me,k,t,W,(.05,0))
for m,t,k in [(2,5.0,1),(0,2.3,1)]: add('near',g2[m],k,t,W,(.05,0))
# clumps for the edge of the card, of several plants: (mesh, x, height in metres, turn, lean). Many reach nearly as high as the tallest, so that the part above the edge is full
lg=plants('grass_medium_01',['large_a_LOD0','large_b_LOD0','large_c_LOD0'],'grass')
CLUMPS=[[(lg[1],0,.27,2.6,.02),(lg[0],-.05,.25,.7,-.07),(lg[2],.05,.23,4.4,.09),(tall[2],-.03,.29,5.2,-.05),(tall[0],.035,.30,1.3,.06),(tall[0],-.08,.23,.6,-.12),(tall[2],.08,.24,2.4,.14),(g2[1],-.02,.29,2.2,-.05),(g2[2],.03,.28,3.4,.06)],
 [(lg[2],0,.23,.4,-.03),(lg[1],.04,.20,3.4,.09),(tall[1],.02,.25,2.9,.06),(tall[0],-.03,.22,4.7,-.09),(g2[2],0,.24,5.0,-.04),(g2[0],.03,.23,1.9,.08)],
 [(lg[0],.03,.26,5.5,.04),(lg[2],-.03,.24,2.9,-.06),(lg[1],.09,.22,1.1,.12),(tall[1],-.02,.29,.2,-.06),(tall[2],.03,.27,3.3,.03),(tall[1],.12,.21,1.6,.18),(g2[0],0,.28,.4,.03),(g2[1],.06,.26,4.0,.10),(g2[3],-.06,.22,4.2,-.12)]]
CLUMPS=[[(m,x,h/max(v.co.z for v in m.vertices),u,b) for m,x,h,u,b in c] for c in CLUMPS]
for c in CLUMPS: add('clump',c,1,0)
# beds: a few plants grown together, for a full meadow. Each once. (mesh, x, y, size, turn, lean, colour)
random.seed(21); WHITE=[(1,1,1,1)]
def bed(sort,n,wide):
    P=[]
    for j in range(n):
        x=(j+random.uniform(.2,.8))/n*wide-wide/2; y=random.uniform(-.09,.09); t=random.uniform(0,6.28)
        if sort in('blue','pink'): P.append((random.choice(hs),x,y,random.uniform(.62,1.0),t,.10,random.choice(BLUE if sort=='blue' else PINK)))
        elif sort=='orange': P.append((random.choice(ur+ga[:3]),x,y,random.uniform(.85,1.35),t,random.uniform(.3,.6),W))
        else: P.append((random.choice(ur),x,y,random.uniform(.6,.95),t,random.uniform(.35,.65),W))
    return P
BEDS=[('bed',s,n,w) for s,n,w in [('blue',4,.34),('pink',4,.34),('pink',5,.42),('blue',3,.26),('pink',3,.28),('blue',5,.40),('pink',4,.36),('blue',4,.30),('pink',5,.38),('blue',4,.36),
 ('pink',3,.24),('blue',3,.30),('pink',4,.32),('blue',5,.44),('pink',5,.44),('blue',3,.22)]]+[('marigold','orange',n,w) for n,w in [(4,.36),(5,.42),(3,.28),(4,.32),(5,.38),(3,.24),(4,.40),(5,.44)]]+[('daisy','white',n,w) for n,w in [(3,.26),(4,.34),(3,.22),(4,.30)]]
for k,s_,n,w in BEDS: add(k,bed(s_,n,w),1,0)
o=bpy.data.objects.new('c',bpy.data.cameras.new('c')); s.collection.objects.link(o); s.camera=o; o.data.type='ORTHO'
a=math.radians(11); up=Vector((0,math.sin(a),math.cos(a))); 
info=json.load(open(WORK+'s/info.json')) if os.path.exists(WORK+'s/info.json') else []; have={d['i'] for d in info}
for i,(kind,me,k,t,c,l) in enumerate(L):
    if i in have: continue
    PX=700 if kind=='near' else 900 if kind=='nearflower' else 1300
    ps=[put(s,m,x,0,0,z,u,(.05,b)) for m,x,z,u,b in me] if kind=='clump' else [put(s,m,x,y,0,z,u,(b,0),q) for m,x,y,z,u,b,q in me] if type(me) is list else [put(s,me,0,0,0,k,t,l,c)]
    if kind=='clump':   # upright: the broad blades drawn in to half their spread
        for p in ps:
            k_=.5 if p.data in lg else .8; p.scale=(p.scale[0]*k_,p.scale[1]*k_,p.scale[2])
    bpy.context.view_layer.update()
    q=[p.matrix_world@v.co for p in ps for v in p.data.vertices]; x0,x1=min(v.x for v in q),max(v.x for v in q); y=[v@up for v in q]; y0,y1=min(y),max(y); m=.006
    w,h=x1-x0+2*m,y1-y0+2*m
    o.data.ortho_scale=max(w,h); o.location=Vector(((x0+x1)/2,0,0))+up*((y0+y1)/2)-Vector((0,math.cos(a),-math.sin(a)))*4; o.rotation_euler=(math.pi/2-a,0,0)
    s.render.resolution_x=round(w*PX); s.render.resolution_y=round(h*PX)
    s.render.filepath=f'{WORK}s/{i:02d}.png'; bpy.ops.render.render(write_still=True)
    info.append(dict(i=i,kind=kind,w=w,h=h,root=[(0-x0+m)/w,(0-y0+m)/h])); [bpy.data.objects.remove(p) for p in ps]
    json.dump(info,open(WORK+'s/info.json','w'))
