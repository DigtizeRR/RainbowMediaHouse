"""Renders the field of grass, or with `far` the one far behind it. See fetch.py."""
import sys; from field import *
far=sys.argv[1]=='far'
res,spp=(1100,28) if far else (2800,36); s=reset(spp,.06); light(s,4.6,.62); random.seed(77 if far else 11)
big=plants('grass_medium_01',['large_a_LOD0','large_b_LOD0','large_c_LOD0'],'grass')
mid=plants('grass_medium_01',['mid_a_LOD0','mid_b_LOD0','mid_c_LOD0','small_a_LOD0','small_b_LOD0'],'grass')
soft=plants('grass_medium_02',['_a','_b','_c','_d'],'grass'); tall=plants('grass_medium_01',['tall_a_LOD0','tall_b_LOD0','tall_c_LOD0'],'grass')
weed=plants('weed_plant_02',['a_LOD0','b_LOD0','c_LOD0'],'leaf')+plants('dandelion_01',['c_LOD0','d_LOD0'],'leaf')
D=6.0; PITCH=11; WIDE=4.6 if far else 2.7   # metres across
n1,n2,n3=(8,9,5) if far else (1,2,3)   # which hills
def ground(x,y): return .20*noise(x*.55,y*.35,n1)+.05*noise(x*1.3,y*1.1,n2)+.03*y
# ground
N=90; me=bpy.data.meshes.new('g'); X=[(-6+12*i/N) if far else (-4+8*i/N) for i in range(N+1)]; Y=[-3.2+4.5*j/N for j in range(N+1)]
me.from_pydata([(x,y,ground(x,y)-.01) for y in Y for x in X],[],[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(N) for i in range(N)])
g=bpy.data.objects.new('g',me); s.collection.objects.link(g); m=bpy.data.materials.new('soil'); m.use_nodes=True
m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.030,.034,.014,1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1; me.materials.append(m)
def lush(x,y): return .5+.9*noise(x*.7,y*.8,n3)+.35*noise(x*2.1,y*2,4)   # tall here, low there
n=0
first,gap,last=(-1.5,.1,1.7) if far else (-2.75,.085,1.35)
for y in [first+i*gap for i in range(int((last-first)/gap))]:
    w=WIDE/2*(D+y)/D+.2; x=-w
    while x<w:
        X_=x+random.uniform(-.06,.06); Y_=y+random.uniform(-.06,.06); L=lush(X_,Y_); z=ground(X_,Y_); r=random.random()
        k=.78+.5*max(0,min(1,L)); tip=(random.uniform(-.12,.12),random.uniform(-.05,.22))
        if r<.30: put(s,random.choice(big),X_,Y_,z,k*random.uniform(.8,1.15),lean=tip)
        elif r<.66: put(s,random.choice(mid),X_,Y_,z,k*random.uniform(.85,1.25),lean=tip)
        elif r<.95: put(s,random.choice(soft),X_,Y_,z,k*random.uniform(.75,1.25),lean=tip)
        else: put(s,random.choice(weed),X_,Y_,z,random.uniform(.8,1.3),lean=(0,0))
        if random.random()<(.30 if Y_>.75 else .07)*(L>.45): put(s,random.choice(tall),X_,Y_,z,random.uniform(.8,1.1),lean=tip)
        n+=1; x+=random.uniform(.06,.125)
if far:   # a few flowers
    hs=plants('flower_heliophila',['small_LOD0'],'petal'); ur=plants('flower_ursinia',['b_LOD0'],'flower')
    for cx,cy,q in [(-1.9,.6,0),(-1.7,.3,0),(1.2,.7,1),(2.1,.2,0),(2.3,.6,2),(-.2,.5,2)]:
        for i in range(random.randint(2,6)):
            X_=cx+random.gauss(0,.16); Y_=cy+random.gauss(0,.2); put(s,ur[0] if q==2 else hs[0],X_,Y_,ground(X_,Y_),1.2,color=random.choice([PINK,BLUE,PINK][q]))
print('plants',n)
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o
c.sensor_width=36; c.lens=36*D/WIDE; a=math.radians(PITCH)
o.location=(0,-D*math.cos(a),D*math.sin(a)+.05); o.rotation_euler=(math.pi/2-a,0,0)
c.dof.use_dof=True; c.dof.focus_distance=D-.3; c.dof.aperture_fstop=5
RATIO=.14 if far else .275; c.shift_y=.045 if far else 0
s.view_settings.exposure=.55; s.render.resolution_x=res; s.render.resolution_y=round(res*RATIO); s.render.filepath=WORK+('far.png' if far else 'body.png'); bpy.ops.render.render(write_still=True)
