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
# clumps for the edge of the card, of several plants: (mesh, x, size, turn, lean)
CLUMPS=[[(g2[1],0,1.0,2.2,0),(gm[0],.05,1.2,4.9,.1),(tall[2],-.03,1.0,5.2,-.07),(tall[0],.055,.82,1.3,.12),(sd[0],-.075,1.35,3.3,-.05),(g2[3],-.07,.7,1.2,-.15)],
 [(g2[2],0,.72,5.0,-.05),(gm[1],-.04,1.0,.9,-.12),(tall[1],.03,.72,2.9,.10)],
 [(g2[0],0,.95,.4,.05),(g2[3],.08,.85,4.2,.15),(tall[1],-.02,.88,.2,-.1),(sd[2],.06,1.25,5.6,.1),(gm[1],.13,.8,3.1,.2)]]
for c in CLUMPS: add('clump',c,1,0)
o=bpy.data.objects.new('c',bpy.data.cameras.new('c')); s.collection.objects.link(o); s.camera=o; o.data.type='ORTHO'
a=math.radians(11); up=Vector((0,math.sin(a),math.cos(a))); 
info=json.load(open(WORK+'s/info.json')) if os.path.exists(WORK+'s/info.json') else []; have={d['i'] for d in info}
for i,(kind,me,k,t,c,l) in enumerate(L):
    if i in have: continue
    PX=700 if kind=='near' else 900 if kind=='nearflower' else 1300
    ps=[put(s,m,x,0,0,z,u,(.05,b)) for m,x,z,u,b in me] if kind=='clump' else [put(s,me,0,0,0,k,t,l,c)]; bpy.context.view_layer.update()
    q=[p.matrix_world@v.co for p in ps for v in p.data.vertices]; x0,x1=min(v.x for v in q),max(v.x for v in q); y=[v@up for v in q]; y0,y1=min(y),max(y); m=.006
    w,h=x1-x0+2*m,y1-y0+2*m
    o.data.ortho_scale=max(w,h); o.location=Vector(((x0+x1)/2,0,0))+up*((y0+y1)/2)-Vector((0,math.cos(a),-math.sin(a)))*4; o.rotation_euler=(math.pi/2-a,0,0)
    s.render.resolution_x=round(w*PX); s.render.resolution_y=round(h*PX)
    s.render.filepath=f'{WORK}s/{i:02d}.png'; bpy.ops.render.render(write_still=True)
    info.append(dict(i=i,kind=kind,w=w,h=h,root=[(0-x0+m)/w,(0-y0+m)/h])); [bpy.data.objects.remove(p) for p in ps]
    json.dump(info,open(WORK+'s/info.json','w'))
