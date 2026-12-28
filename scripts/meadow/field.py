"""Light, materials and plants for the renders. See fetch.py."""
import bpy, math, os, random
from mathutils import Vector, Matrix
WORK=os.environ.get('MEADOW', '/tmp/meadow') + '/'; A=WORK+'a'
def reset(samples=48,threshold=.05):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles
    c.device='CPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=threshold
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=1; c.transmission_bounces=3; c.transparent_max_bounces=12
    c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4
    s.render.film_transparent=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.render.image_settings.color_depth='16'
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    s.render.use_persistent_data=True
    return s
def load(n):
    with bpy.data.libraries.load(f'{A}/{n}/{n}.blend') as (f,t): t.objects=f.objects
    return [o for o in t.objects if o and o.type=='MESH']
def light(s,strength=4.2,sky=.75):
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']
    b.inputs[0].default_value=(.42,.62,1,1); b.inputs[1].default_value=sky
    l=bpy.data.lights.new('sun','SUN'); l.energy=strength; l.angle=math.radians(1.5); l.color=(1,.91,.76)
    o=bpy.data.objects.new('sun',l); s.collection.objects.link(o)
    # travels: right, slightly towards the viewer (light from behind), down. Camera looks along +Y.
    o.rotation_euler=Vector((.80,-.40,-.62)).to_track_quat('-Z','Y').to_euler(); return o
def mat(old,kind):
    """Leaf and petal material: lit from the front, glowing when lit from behind. Varies per plant."""
    img={k:None for k in('diff','alpha','rough')}
    for n in old.node_tree.nodes:
        if n.type=='TEX_IMAGE' and n.image:
            for k in img:
                if f'_{k}' in n.image.name: img[k]=n.image
    m=bpy.data.materials.new('m_'+kind); m.use_nodes=True; t=m.node_tree; N=t.nodes; N.clear(); L=t.links.new
    def nd(k,**a):
        n=N.new(k)
        for x,y in a.items(): setattr(n,x,y)
        return n
    if not img['diff']: 
        print('no texture',old.name,[n.image.name for n in old.node_tree.nodes if n.type=='TEX_IMAGE' and n.image]); return old
    d=nd('ShaderNodeTexImage',image=img['diff']); info=nd('ShaderNodeObjectInfo')
    hsv=nd('ShaderNodeHueSaturation'); L(d.outputs[0],hsv.inputs['Color'])
    col=hsv.outputs[0]
    if kind=='grass':
        # olive to yellow-green to straw, by plant
        r=nd('ShaderNodeValToRGB'); e=r.color_ramp.elements
        e[0].position=0; e[0].color=(.60,.80,.40,1); e[1].position=1; e[1].color=(1.5,1.38,.86,1)
        for p,c in((.30,(.72,1.02,.40,1)),(.58,(.98,1.18,.42,1)),(.80,(1.18,1.22,.48,1)),(.90,(.90,.98,.46,1)),(.955,(1.3,1.28,.76,1))):
            q=e.new(p); q.color=c
        L(info.outputs['Random'],r.inputs[0]); mx=nd('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); mx.inputs[0].default_value=1
        L(col,mx.inputs[6]); L(r.outputs[0],mx.inputs[7]); col=mx.outputs[2]
        g=nd('ShaderNodeVectorMath',operation='SCALE'); g.inputs[3].default_value=1.35; L(col,g.inputs[0]); col=g.outputs[0]
    if kind=='petal':
        # white petals take the colour of the object; stems and pods keep theirs
        s=nd('ShaderNodeSeparateColor',mode='HSV'); L(d.outputs[0],s.inputs[0])
        a=nd('ShaderNodeMapRange'); a.inputs[1].default_value=.70; a.inputs[2].default_value=.48; L(s.outputs[1],a.inputs[0])
        b=nd('ShaderNodeMapRange'); b.inputs[1].default_value=.10; b.inputs[2].default_value=.22; L(s.outputs[2],b.inputs[0])
        k=nd('ShaderNodeMath',operation='MULTIPLY'); L(a.outputs[0],k.inputs[0]); L(b.outputs[0],k.inputs[1])
        mx=nd('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); L(k.outputs[0],mx.inputs[0]); L(col,mx.inputs[6]); L(info.outputs['Color'],mx.inputs[7]); col=mx.outputs[2]
        g=nd('ShaderNodeVectorMath',operation='SCALE'); g.inputs[3].default_value=1.25; L(col,g.inputs[0]); col=g.outputs[0]
    p=nd('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value=.55; p.inputs['Specular IOR Level'].default_value=.28; L(col,p.inputs[0])
    tr=nd('ShaderNodeBsdfTranslucent'); w=nd('ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); w.inputs[0].default_value=1
    w.inputs[7].default_value=(1.35,1.5,.6,1) if kind!='petal' else (1.15,1.05,1.05,1); L(col,w.inputs[6]); L(w.outputs[2],tr.inputs[0])
    mix=nd('ShaderNodeMixShader'); mix.inputs[0].default_value=.42; L(p.outputs[0],mix.inputs[1]); L(tr.outputs[0],mix.inputs[2])
    out=nd('ShaderNodeOutputMaterial')
    if img['alpha']:
        img['alpha'].colorspace_settings.name='Non-Color'
        al=nd('ShaderNodeTexImage',image=img['alpha']); ho=nd('ShaderNodeBsdfTransparent'); mm=nd('ShaderNodeMixShader')
        L(al.outputs[0],mm.inputs[0]); L(ho.outputs[0],mm.inputs[1]); L(mix.outputs[0],mm.inputs[2]); L(mm.outputs[0],out.inputs[0])
    else: L(mix.outputs[0],out.inputs[0])
    return m
CACHE={}
def plants(n,keys,kind):
    if n not in CACHE: CACHE[n]=load(n)
    obs={o.name:o for o in CACHE[n] if not any(w in o.name for w in('geo','Plane'))}; r=[]; made={}
    for k in keys:
        o=next(o for m,o in obs.items() if m.endswith(k)); me=o.data
        for i,x in enumerate(me.materials):
            if x.name.startswith('m_'): continue
            if x.name not in made: made[x.name]=mat(x,kind)
            me.materials[i]=made[x.name]
        # stand it on its root, metres
        f=.12 if n=='flower_gazania' else 1
        z=min(v.co.z for v in me.vertices); me.transform(Matrix.Scale(f,4)@Matrix.Translation((0,0,-max(z,-.02/f))))
        r.append(me)
    return r
def put(s,me,x,y,z,scale=1,turn=None,lean=(0,0),color=(1,1,1,1)):
    o=bpy.data.objects.new('p',me); s.collection.objects.link(o); o.location=(x,y,z); o.scale=(scale,)*3
    o.rotation_euler=(lean[0],lean[1],random.uniform(0,6.283) if turn is None else turn); o.color=color; return o
def noise(x,y,seed=0):
    from mathutils import noise as nz
    return nz.noise(Vector((x+seed*17.3,y+seed*9.1,seed*3.7)))
PINK=[(1.0,.30,.55,1),(.95,.38,.62,1),(.85,.22,.48,1),(1,.52,.70,1)]; BLUE=[(.22,.36,1,1),(.30,.46,1,1),(.20,.28,.85,1)]
