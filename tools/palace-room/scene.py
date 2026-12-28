import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
sys.argv=sys.argv[:1]+sys.argv[1:]
import bpy,bmesh,math,json,numpy as np
from mathutils import Vector,Matrix
from human import *
import os;T=os.environ.get('WORK','/tmp/palace-room')+'/tex/'
arg=dict(x.split('=') for x in sys.argv[1:])
view=arg.get('view','room');who=arg.get('who','pray');light=arg.get('light','lamp');shape=arg.get('shape','wide')
q=float(arg.get('q',1));spp=int(arg.get('spp',64));out=arg['out']
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;C=S.collection
# ---------- materials
def mat(name,col=(.8,.8,.8),rough=.7,metal=0,img=None,scale=None,bump=0,noise=0,emit=None,mapping='UV',tint=None,sub=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;p=n['Principled BSDF']
    p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if sub:p.inputs['Subsurface Weight'].default_value=sub;p.inputs['Subsurface Radius'].default_value=(.02,.008,.004)
    src=None
    if img:
        t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img,check_existing=True);src=t.outputs['Color']
        if scale:
            tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(*scale,1);l.new(tc.outputs['UV'],mp.inputs[0]);l.new(mp.outputs[0],t.inputs[0])
        if tint:
            mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;l.new(src,mx.inputs[6]);mx.inputs[7].default_value=(*tint,1);src=mx.outputs[2]
        l.new(src,p.inputs['Base Color'])
    if noise or bump:
        tc=n.new('ShaderNodeTexCoord');ns=n.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=noise or 8;ns.inputs['Detail'].default_value=8;l.new(tc.outputs['Object'],ns.inputs['Vector'])
        if bump:
            b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.01;l.new(ns.outputs[0],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
        if not img:
            r=n.new('ShaderNodeMix');r.data_type='RGBA';l.new(ns.outputs[0],r.inputs[0]);r.inputs[6].default_value=(*[c*.72 for c in col],1);r.inputs[7].default_value=(*[min(1,c*1.15) for c in col],1);l.new(r.outputs[2],p.inputs['Base Color'])
    if emit:p.inputs['Emission Color'].default_value=(*emit[0],1);p.inputs['Emission Strength'].default_value=emit[1]
    return m
def obj(name,me,m=None,smooth=False):
    o=bpy.data.objects.new(name,me);C.objects.link(o)
    if m:me.materials.append(m)
    if smooth:me.shade_smooth()
    return o
def quad(name,pts,m,uv=((0,0),(1,0),(1,1),(0,1))):
    me=bpy.data.meshes.new(name);me.from_pydata(pts,[],[(0,1,2,3)]);u=me.uv_layers.new()
    for i in range(4):u.data[i].uv=uv[i]
    return obj(name,me,m)
def box(name,c,s,m,bev=.004,rot=0):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=s,verts=bm.verts)
    if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=2,affect='EDGES')
    me=bpy.data.meshes.new(name);bm.to_mesh(me);o=obj(name,me,m);o.location=c;o.rotation_euler[2]=rot;return o
def lathe(name,c,prof,m,seg=40):
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in prof:v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        for j in range(n-1):f.append((i*n+j,((i+1)%seg)*n+j,((i+1)%seg)*n+j+1,i*n+j+1))
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=obj(name,me,m,True);o.location=c;return o
def tube(name,pts,rad,m,sub=3):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=4;cu.use_fill_caps=True
    sp=cu.splines.new('NURBS' if len(pts)>2 else 'POLY');sp.points.add(len(pts)-1)
    for i,p in enumerate(pts):sp.points[i].co=(*p,1);sp.points[i].radius=rad[i] if hasattr(rad,'__len__') else rad
    if len(pts)>2:sp.use_endpoint_u=True;sp.order_u=3
    o=bpy.data.objects.new(name,cu);C.objects.link(o);cu.materials.append(m);return o
def lamp(loc,power,size=.03,col=(1,.68,.38)):
    d=bpy.data.lights.new('l','POINT');d.energy=power;d.shadow_soft_size=size;d.color=col;o=bpy.data.objects.new('l',d);C.objects.link(o);o.location=loc;return o
plaster=mat('plaster',(.72,.58,.38),.95,noise=3,bump=.15)
cream=mat('cream',(.78,.68,.50),.95,noise=2.2,bump=.12)
wood=mat('wood',(.20,.085,.035),.45,noise=14,bump=.06)
cedar=mat('cedar',(.36,.17,.07),.5,noise=11,bump=.05)
gold=mat('gold',(.95,.62,.20),.28,1,noise=20,bump=.05)
linen=mat('linen',(.86,.80,.68),.9,noise=60,bump=.12)
blue=mat('blue',(.05,.15,.36),.6);red=mat('red',(.42,.06,.03),.7);green=mat('green',(.08,.28,.20),.6);white=mat('white',(.85,.78,.62),.8);black=mat('black',(.012,.010,.010),.5)
ala=mat('alabaster',(.9,.72,.46),.35,emit=((1,.50,.18),2.2 if light=='lamp' else 0),sub=.3)
clay=mat('clay',(.45,.2,.1),.8,noise=9)
flame=mat('flame',(1,.6,.2),1,emit=((1,.55,.16),60))
W,D,H=2.6,5.2,3.05
wallm=mat('wall',.0 and 0 or (1,1,1),.92,img=T+'wall.jpg',bump=.12,noise=6)
wallside=mat('wallside',(1,1,1),.92,img=T+'wall.jpg',scale=(-1,1),bump=.12,noise=6)
bord=mat('border',(1,1,1),.9,img=T+'border.jpg',scale=(5,1))
ceilm=mat('ceil',(1,1,1),.95,img=T+'ceiling.jpg',scale=(2.6,2.6*1024/1000*1))
floorm=mat('floor',(1,1,1),.42,img=T+'floor.jpg',bump=.05,noise=5)
# ---------- the room
h1=1.44;h2=1.44+.30
for nm,a,b,wm in(('back',(-W,D),(W,D),wallm),('left',(-W,0),(-W,D),wallside),('right',(W,D),(W,0),wallside)):
    def pt(e,z):return(e[0],e[1],z)
    quad(nm+'1',[pt(a,0),pt(b,0),pt(b,h1),pt(a,h1)],wm)
    quad(nm+'2',[pt(a,h1),pt(b,h1),pt(b,h2),pt(a,h2)],bord)
    if nm!='back':quad(nm+'3',[pt(a,h2),pt(b,h2),pt(b,H),pt(a,H)],cream)
# back wall above, with two high windows
wz0,wz1=2.02,2.72;xs=[-W,-1.95,-.95,.95,1.95,W]
quad('b3',[(-W,D,h2),(W,D,h2),(W,D,wz0),(-W,D,wz0)],cream);quad('b4',[(-W,D,wz1),(W,D,wz1),(W,D,H),(-W,D,H)],cream)
for i in(0,2,4):quad('b5',[(xs[i],D,wz0),(xs[i+1],D,wz0),(xs[i+1],D,wz1),(xs[i],D,wz1)],cream)
for c in(-1.45,1.45):
    for k in range(9):box('bar',(c-.44+k*.11,D+.06,2.37),(.045,.1,.7),cream,.006)
    box('bar2',(c,D+.06,2.37),(1,.09,.06),cream,.005)
    for z in(wz0-.03,wz1+.03):box('fr',(c,D+.0,z),(1.14,.09,.07),red,.01)
    for sx in(-.54,.54):box('fr',(c+sx,D,2.37),(.07,.09,.76),red,.01)
quad('ceiling',[(-W,D,H),(W,D,H),(W,0,H),(-W,0,H)],ceilm);quad('floor',[(-W,0,0),(W,0,0),(W,D,0),(-W,D,0)],floorm)
for y in(1.0,2.6,4.2):box('beam',(0,y,H-.09),(2*W,.2,.18),red,.01);box('beam2',(0,y,H-.185),(2*W,.14,.02),blue,0)
# wooden columns carved as papyrus, as in the palace at Malqata
for x in(-1.75,1.75):
    y=4.25
    lathe('base',(x,y,0),[(0,.1),(.19,.1),(.21,.07),(.21,0)],white)
    lathe('shaft',(x,y,.1),[(.075,0),(.105,.12),(.1,.5),(.088,1.9),(.085,2.02)],cedar)
    for z,mm in((.12,green),(1.92,blue),(1.97,gold),(2.02,red),(2.07,gold),(2.12,blue)):lathe('band',(x,y,z+.02),[(.094,0),(.103,.012),(.103,.03),(.094,.042)],mm)
    lathe('bell',(x,y,2.18),[(.085,0),(.10,.12),(.14,.28),(.23,.42),(.255,.46),(.245,.475),(0,.475)],green)
    for k in range(16):
        a=k*math.pi/8;pts=[(x+math.cos(a)*r,y+math.sin(a)*r,2.18+z) for r,z in((.09,0),(.107,.12),(.147,.28),(.235,.42))];tube('leaf',pts,[.012,.012,.012,.004],gold if k%2 else blue)
    box('abacus',(x,y,2.76),(.2,.2,.2),red)
# ---------- shrine on the left wall, facing the room
sx,sy=-1.98,3.25;shr0=set(C.objects)
box('plinth',(sx-.05,sy,.22),(.62,.74,.44),cedar,.01);box('ptop',(sx-.05,sy,.455),(.70,.82,.035),gold,.008)
bz=.475
box('n_back',(sx-.27,sy,bz+.42),(.03,.56,.84),gold);
for dy in(-.27,.27):box('n_side',(sx-.05,sy+dy,bz+.42),(.44,.03,.84),gold)
box('n_floor',(sx-.05,sy,bz+.015),(.46,.56,.03),gold)
box('n_top',(sx-.05,sy,bz+.86),(.5,.62,.05),blue);box('n_top2',(sx-.03,sy,bz+.92),(.58,.72,.075),gold,.02)
for k in range(9):box('cav',(sx+.262,sy-.32+k*.08,bz+.92),(.012,.045,.06),[blue,red,green][k%3],.002)
for s in(-1,1): # doors standing wide open
    o=box('door',(sx+.19+.02*(s>0),sy+s*(.28+.135),bz+.42),(.02,.27,.80),gold,.004);o.rotation_euler[2]=s*-.12
# Hathor, small and golden: cow horns and the sun
gx,gy,gz=sx-.06,sy,bz+.03
lathe('st0',(gx,gy,gz),[(0,.06),(.09,.06),(.09,0)],black)
lathe('st1',(gx,gy,gz+.06),[(.045,0),(.05,.03),(.045,.18),(.055,.25),(.04,.31),(.055,.38),(.06,.41),(.02,.44),(.02,.46)],gold)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.036,location=(gx,gy,gz+.545));o=bpy.context.object;o.data.materials.append(gold);o.scale=(1,.9,1.2);o.data.shade_smooth()
lathe('wig',(gx-.006,gy,gz+.44),[(.055,0),(.052,.08),(.046,.13),(.02,.155),(0,.157)],blue)
for s in(-1,1):
    tube('arm',[(gx,gy+s*.055,gz+.46),(gx,gy+s*.068,gz+.35),(gx+.01,gy+s*.055,gz+.24)],.013,gold)
    tube('horn',[(gx,gy+s*.012,gz+.6),(gx,gy+s*.05,gz+.63),(gx,gy+s*.052,gz+.69),(gx,gy+s*.036,gz+.73)],[.008,.008,.006,.002],gold)
o=lathe('sun',(gx,gy,gz+.665),[(0,.007),(.034,.005),(.036,0),(.034,-.005),(0,-.007)],mat('sun',(.8,.12,.03),.3));o.rotation_euler[1]=math.pi/2
# the whole shrine is turned a little towards the room
bpy.context.view_layer.update();R_=Matrix.Translation((sx,sy,0))@Matrix.Rotation(math.radians(-24),4,'Z')@Matrix.Translation((-sx,-sy,0))
for o in set(C.objects)-shr0:o.matrix_world=R_@o.matrix_world
# offerings before it
tz=0
box('mat',(-1.10,sy-.32,.006),(1.05,.80,.012),mat('mat',(.52,.40,.2),.95,noise=40,bump=.4),.002)
def dish(x,y,z,r,mm):return lathe('dish',(x,y,z),[(0,.012),(r*.8,.02),(r,.05),(r*1.02,.05),(r*.85,.008),(r*.4,0),(0,0)],mm)
box('otab',(sx+.72,sy-.75,.21),(.34,.34,.02),cedar);
for dx in(-.13,.13):
    for dy in(-.13,.13):box('otl',(sx+.72+dx,sy-.75+dy,.1),(.028,.028,.2),cedar)
dish(sx+.72,sy-.75,.22,.12,clay)
rr=np.random.default_rng(2)
fig=mat('fig',(.16,.03,.05),.5)
for k in range(9):
    a=k*2.4;r=.07 if k<6 else .03
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.028,location=(sx+.72+math.cos(a)*r,sy-.75+math.sin(a)*r,.265+(.03 if k>=6 else 0)));o=bpy.context.object;o.data.materials.append(fig);o.data.shade_smooth()
# lotus in a blue jar
def jar(x,y,z,s,mm):return lathe('jar',(x,y,z),[(a*s,b*s) for a,b in((0,0),(.05,0),(.11,.08),(.125,.17),(.10,.26),(.065,.31),(.06,.37),(.075,.40),(.065,.40),(.05,.36))],mm)
jarblue=mat('jb',(.13,.32,.52),.45,noise=16)
jar(sx+.05,sy+.85,0,1.35,jarblue)
def lotus(x,y,z,s,lean):
    tube('stem',[(x-lean[0]*.9,y-lean[1]*.9,z-.35),(x-lean[0]*.3,y-lean[1]*.3,z-.12),(x,y,z)],.006,green)
    for r,n,op,mm in((.05,8,.55,green),(.055,8,.35,white),(.05,6,.15,blue)):
        for k in range(n):
            a=2*math.pi*k/n+op;ca,sa=math.cos(a),math.sin(a)
            tube('petal',[(x,y,z),(x+ca*r*op*1.3*s,y+sa*r*op*1.3*s,z+.05*s),(x+ca*r*op*2.2*s,y+sa*r*op*2.2*s,z+.11*s)],[.007*s,.017*s,.001],mm)
for x,y,z,l in((0,0,.78,(0,0)),(.10,-.05,.70,(.12,-.06)),(-.08,.05,.72,(-.1,.06)),(.03,.1,.66,(.04,.12))):lotus(sx+.05+x,sy+.85+y,z,1.25,l)
# ---------- bed against the right wall
bx0,bx1,by0,by1,bzz=1.42,2.42,2.35,4.45,.44
for x in(bx0,bx1):tube('rail',[(x,by0,bzz),(x,(by0+by1)/2,bzz-.03),(x,by1,bzz)],.036,wood)
for y in(by0,by1):tube('cross',[(bx0,y,bzz),(bx1,y,bzz)],.034,wood)
for x in(bx0,bx1):
    for y,s in((by0,1),(by1,1)):
        tube('leg',[(x,y,bzz),(x,y+.05,.32),(x,y-.02,.16),(x,y+.0,.07)],[.05,.052,.028,.034],wood)
        o=lathe('paw',(x,y-.02,.0),[(0,.07),(.034,.07),(.048,.045),(.05,.02),(.04,0)],gold);o.scale=(1,1.45,1)
def cloth(name,x0,x1,y0,y1,z,m,thick,seed=1,hang=0):
    nx,ny=46,80;v=[];f=[];r=np.random.default_rng(seed);ph=r.uniform(0,6,8)
    for j in range(ny):
        for i in range(nx):
            u,w=i/(nx-1),j/(ny-1);x=x0+(x1-x0)*u;y=y0+(y1-y0)*w
            zz=z+thick*(1-(2*u-1)**6)*(1-(2*w-1)**8)+.007*math.sin(9*w*3+ph[0]+4*u)*math.sin(5*u+ph[1])+.004*math.sin(31*w+13*u+ph[2])
            if hang and u<.14:
                t=(.14-u)/.14;zz-=t*hang*(1+.12*math.sin(24*w+ph[3]));x=x0+(x1-x0)*.14-.05*t+.014*math.sin(30*w+ph[4])*t
            v.append((x,y,zz))
    for j in range(ny-1):
        for i in range(nx-1):a=j*nx+i;f.append((a,a+1,a+nx+1,a+nx))
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);o=obj(name,me,m,True);return o
cloth('mattress',bx0+.0,bx1-.02,by0+.05,by1-.03,bzz+.0,linen,.10,1)
stripe=mat('stripe',(.10,.20,.34),.92,noise=50,bump=.15)
cloth('cover',bx0-.22,bx1-.03,by0+.10,by0+1.10,bzz+.012,stripe,.105,3,hang=.26)
cloth('cover2',bx0-.225,bx1-.03,by0+1.05,by0+1.18,bzz+.016,mat('edge',(.62,.45,.16),.9,noise=50),.105,3,hang=.26)
# footboard at the foot, as Egyptian beds had, and the headrest at the other end
box('foot',((bx0+bx1)/2,by0-.01,bzz+.21),(.94,.04,.40),wood,.01)
for k in(-1,0,1):box('fpanel',((bx0+bx1)/2+k*.30,by0-.035,bzz+.21),(.25,.012,.30),gold,.006);
for k in(-1,0,1):box('fpanel2',((bx0+bx1)/2+k*.30,by0-.043,bzz+.21),(.19,.008,.24),blue,.004)
hx,hy=1.92,4.12
box('hr0',(hx,hy,bzz+.125),(.26,.10,.02),cedar,.008);lathe('hr1',(hx,hy,bzz+.13),[(.03,0),(.022,.05),(.03,.1)],cedar)
tube('hr2',[(hx-.13,hy,bzz+.31),(hx-.09,hy,bzz+.245),(hx,hy,bzz+.225),(hx+.09,hy,bzz+.245),(hx+.13,hy,bzz+.31)],.02,cedar)
# ---------- cosmetic table by the bed: box, mirror, kohl
tx,ty=.72,4.72
box('ttop',(tx,ty,.52),(.78,.42,.03),cedar)
for dx in(-.34,.34):
    for dy in(-.16,.16):tube('tl',[(tx+dx,ty+dy,.51),(tx+dx*1.05,ty+dy*1.05,.25),(tx+dx*1.0,ty+dy*1.0,0)],[.02,.017,.022],cedar)
box('cbox',(tx-.17,ty+.02,.615),(.27,.2,.15),wood);box('cboxi',(tx-.17,ty-.083,.615),(.22,.006,.10),mat('ivory',(.85,.72,.5),.4),.002)
o=box('clid',(tx-.17,ty+.135,.77),(.27,.012,.19),wood);o.rotation_euler[0]=-.35
o=lathe('mir',(tx+.17,ty+.05,.80),[(0,.006),(.10,.004),(.105,0),(.10,-.004),(0,-.006)],mat('mir',(.95,.70,.36),.12,1));o.rotation_euler=(math.pi/2-.2,0,0);o.scale=(1.08,.94,1)
tube('mh',[(tx+.17,ty+.02,.55),(tx+.17,ty+.035,.70)],[.013,.017],mat('mh',(.03,.25,.2),.4))
for dx,mm in((.03,jarblue),(.31,mat('kohl',(.03,.03,.04),.3)),(.05,ala)):jar(tx+dx,ty-.09-.03*(dx==.05),.535,.22 if dx!=.05 else .15,mm)
# ---------- the chair (after Hatnefer's), for sitting and talking
chx,chy,chr_=(-.15,2.75,math.radians(24)) if who!='pray' else (.72,4.0,math.radians(-20))
ch=bpy.data.objects.new('chair',None);C.objects.link(ch);before=set(C.objects)
def cb(c,s,m,b=.006):return box('ch',c,s,m,b)
sh=.36
cb((0,0,sh),(.56,.52,.035),mat('cane',(.55,.38,.17),.9,noise=70,bump=.5))
for x in(-.28,.28):cb((x,0,sh),(.045,.56,.05),cedar)
for y in(-.26,.26):cb((0,y,sh),(.56,.045,.05),cedar)
for x in(-.27,.27):
    for y in(-.24,.25):
        tube('chl',[(x,y,sh),(x,y-.02,.24),(x,y+.015,.12),(x,y,.05)],[.032,.034,.019,.024],cedar);o=lathe('chp',(x,y-.012,0),[(0,.05),(.024,.05),(.034,.03),(.03,0)],gold);o.scale=(1,1.4,1)
quad('cbk',[(-.28,.292,sh+.03),(.28,.292,sh+.03),(.28,.272,sh+.53),(-.28,.272,sh+.53)],cedar)
box('cbk2',(0,.30,sh+.28),(.56,.03,.5),cedar)
quad('cbkimg',[(-.25,.268,sh+.10),(.25,.268,sh+.10),(.25,.268,sh+.51),(-.25,.268,sh+.51)],mat('hatn',(1,1,1),.5,img=T+'chair_src.jpg'),uv=((.292,.47),(.632,.47),(.638,.785),(.288,.785)))
for o in set(C.objects)-before:o.parent=ch
ch.location=(chx,chy,0);ch.rotation_euler[2]=chr_
# a stool for the pharaoh and a chest for clothes
if who!='pray':
    box('stool',(-1.02,2.62,.36),(.44,.40,.04),linen,.02,.5)
    for s in(-1,1):
        for t in(-1,1):
            a=.5;dx,dy=s*.17,t*.15;c,sn=math.cos(a),math.sin(a);tube('sl',[(-1.02+dx*c-dy*sn,2.62+dx*sn+dy*c,.35),(-1.02-dx*c-dy*sn,2.62-dx*sn+dy*c,.01)],.017,black)
box('chest',(2.2,1.55,.28),(.55,.85,.42),cedar,.01);box('chl',(2.2,1.55,.52),(.6,.9,.06),red,.02)
for k in range(5):box('chp',(1.921,1.23+k*.16,.28),(.01,.12,.30),[blue,gold,green,gold,blue][k],.003)
# ---------- lamps
lit=light=='lamp'
def standlamp(x,y,h,power):
    lathe('ls',(x,y,0),[(0,.03),(.12,.03),(.14,0)],cedar);tube('lp',[(x,y,.02),(x,y,h)],[.02,.013],cedar);lathe('lc',(x,y,h),[(0,0),(.03,.005),(.085,.05),(.095,.085),(.085,.085),(.07,.05),(0,.03)],ala)
    if lit:
        lathe('fl',(x,y,h+.07),[(0,0),(.010,.012),(.009,.03),(.004,.055),(0,.07)],flame);lamp((x,y,h+.17),power,.035)
standlamp(-1.05,4.75,1.05,16 if who=='pray' else 14);standlamp(1.15,2.15,1.12,22 if who!='pray' else 13)
dish(sx+.33,sy-.30,bz-.0,.0001,ala)
lathe('sl',(sx+.24,sy+.0,bz),[(0,0),(.05,0),(.065,.03),(.055,.03),(0,.012)],ala)
if lit:lathe('fl',(sx+.24,sy,bz+.03),[(0,0),(.009,.012),(.008,.03),(.004,.05),(0,.065)],flame);lamp((sx+.27,sy,bz+.13),9,.03)
if lit and view=='room':lamp((.3,-1.6,2.5),30,.9,(1,.74,.46));(lamp((-.9,.9,1.9),14,.3) if who=='sit' else 0)
# moon
d=bpy.data.lights.new('moon','SUN');d.energy=.9 if lit else 2.6;d.color=(.45,.62,1);d.angle=.02;o=bpy.data.objects.new('moon',d);C.objects.link(o);o.rotation_euler=(math.radians(-52),0,math.radians(14))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.17,.38,1);w.node_tree.nodes['Background'].inputs[1].default_value=.22 if lit else .5
# ---------- her
def woman(loc,rotz,kind):
    m,a,P=body()
    if kind=='pray':
        aims={}
        for s,k in((1,'L'),(-1,'R')):
            aims['upperleg01.'+k]=(s*.16,-.22,1);aims['upperleg02.'+k]=(s*.16,-.22,1);aims['lowerleg01.'+k]=(-s*.05,-.10,-1);aims['lowerleg02.'+k]=(-s*.05,-.10,-1);aims['foot.'+k]=(-s*.08,-.35,-1)
            aims['upperarm01.'+k]=(s*.28,-.55,.8);aims['upperarm02.'+k]=(s*.28,-.55,.8);aims['lowerarm01.'+k]=(s*.02,.75,.66);aims['lowerarm02.'+k]=(s*.02,.75,.66);aims['wrist.'+k]=(-s*.02,.95,.30)
        extra={'spine04':[((1,0,0),5)],'neck01':[((1,0,0),7)],'head':[((1,0,0),4)]}
    else:
        aims={}
        for s,k in((1,'L'),(-1,'R')):
            aims['upperleg01.'+k]=(s*.13,-.10,1);aims['upperleg02.'+k]=(s*.10,-.10,1);aims['lowerleg01.'+k]=(-s*.02,-1,-.10+.10*s);aims['lowerleg02.'+k]=(-s*.02,-1,-.10+.10*s);aims['foot.'+k]=(s*.1,-.45,1)
        aims['upperarm01.L']=(.30,-1,.12);aims['upperarm02.L']=(.30,-1,.12);aims['lowerarm01.L']=(-.34,-.52,1);aims['lowerarm02.L']=(-.34,-.52,1);aims['wrist.L']=(-.34,-.20,1)
        aims['upperarm01.R']=(-.30,-1,.16);aims['upperarm02.R']=(-.30,-1,.16);aims['lowerarm01.R']=(.44,-.50,1);aims['lowerarm02.R']=(.44,-.50,1);aims['wrist.R']=(.5,-.18,1)
        extra={'neck01':[((0,1,0),-9)],'head':[((0,1,0),-12),((0,0,1),-3),((1,0,0),2)],'spine04':[((1,0,0),2)]}
    Q,dom,J=pose(m,a,P,aims,extra)
    k=.098
    M=np.array([[1,0,0],[0,0,-1],[0,1,0]])*k     # y up, z forward -> z up, -y forward
    conv=lambda X:X@M.T
    V=conv(Q);reg=a['regions'];F=a['faceVerts'].reshape(-1,4);uvf=a['faceUVs'].reshape(-1,4);uv=a['uvs'].reshape(-1,2)
    skinv=np.arange(len(V))<13380
    low=V[:13380,2].min() if kind=='pray' else None
    root=bpy.data.objects.new('her',None);C.objects.link(root)
    def mesh(name,V,F,m,uvv=None,uvf=None,smooth=True):
        me=bpy.data.meshes.new(name);me.from_pydata(V.tolist(),[],[tuple(dict.fromkeys(map(int,f))) for f in F]);
        if uvv is not None:
            u=me.uv_layers.new();i=0
            for f,g in zip(F,uvf):
                seen=set()
                for x,y in zip(f,g):
                    if x in seen:continue
                    seen.add(x);u.data[i].uv=uvv[y];i+=1
        o=obj(name,me,m,smooth);o.parent=root;return o
    body_dom=np.array([d.split('.')[0] for d in dom])
    hidden=np.isin(body_dom,['root','spine05','spine04','spine03','spine02','pelvis','breast','upperleg01','upperleg02','lowerleg01'])
    covered=hidden|np.isin(body_dom,['lowerleg02','clavicle','spine01','shoulder01','upperarm01','upperarm02'])
    keep=~hidden[F].all(1)
    skin=mat('skin',(1,1,1),.5,img=A+'textures/skin_young_caucasian_female.jpg',tint=(.56,.37,.24),sub=.12)
    # kohl round the eyes
    b=mesh('skin',V[:13380],F[keep],skin,uv,uvf[keep]);md=b.modifiers.new('s','SUBSURF');md.levels=md.render_levels=1
    for f,mm in(('eyes_high-poly',mat('eye',(1,1,1),.1,img=A+'textures/eyes_darkbrown.png')),):
        pm,pa,PV=proxy(f,Q);o=mesh('eye',conv(PV),pa['faceVerts'].reshape(-1,4),mm,pa['uvs'].reshape(-1,2),pa['faceUVs'].reshape(-1,4))
    def cut(name,file,tex,tint=None,push=0,stretch=None,rough=.6):
        pm,pa,PV=proxy(file,Q);X=conv(PV)
        if stretch:X=stretch(X)
        mm=mat(name,(1,1,1),rough,img=A+'textures/'+tex,tint=tint);n=mm.node_tree.nodes;t=[q for q in n if q.type=='TEX_IMAGE'][0];mm.node_tree.links.new(t.outputs['Alpha'],n['Principled BSDF'].inputs['Alpha'])
        return mesh(name,X,pa['faceVerts'].reshape(-1,4),mm,pa['uvs'].reshape(-1,2),pa['faceUVs'].reshape(-1,4))
    cut('brow','eyebrows_eyebrow001','eyebrows_eyebrow001.png',(.05,.04,.04));cut('lash','eyelashes_eyelashes02','eyelashes_eyelashes02.png',(.02,.02,.02))
    # wig: a heavy black one with a gold band, modelled strand by strand round the skull
    hd=conv(Q[:13380][(body_dom[:13380]=='head')|np.char.startswith(body_dom[:13380].astype(str),'temporalis')|np.char.startswith(body_dom[:13380].astype(str),'oculi')]);
    top=hd[:,2].max();Jc={n:conv(v[None])[0] for n,v in J.items()}
    neck=Jc['neck01'];eL,eR=Jc['eye.L'],Jc['eye.R'];side=(eL-eR);side/=np.linalg.norm(side);up=Jc['head']-neck;eye=(eL+eR)/2
    ctr=(hd.max(0)+hd.min(0))/2
    fwd=np.cross([0,0,1.],side);fwd=fwd/np.linalg.norm(fwd);fwd=fwd if fwd@(eye-Jc['head'])>0 else -fwd
    upv=np.cross(side,fwd);upv*=np.sign(upv[2])
    # skull ellipsoid from the head points above the eyes
    cp=hd[(hd-eye)@upv>.02];rel=cp-eye
    rs=np.abs(rel@side).max()+.014;f1=(rel@fwd).max()+.012;f0=(rel@fwd).min()-.018;ru=(rel@upv).max()+.016
    cf=(f0+f1)/2;rf=(f1-f0)/2
    hair=mat('hair',(.018,.013,.012),.38)
    for i in range(120):
        th=2*math.pi*i/120  # 0 = front
        cx,cy=math.cos(th),math.sin(th)
        front=max(0,cx)
        pts=[]
        for t in(0.02,.25,.5,.75,1):
            ph=t*math.pi/2;pts.append(eye+upv*(ru*math.cos(ph)*1.0+.012)+fwd*(cf+rf*math.sin(ph)*cx)+side*(rs*math.sin(ph)*cy))
        if abs(th if th<math.pi else th-2*math.pi)<1.02: # fringe
            L=.012 ;pts[-1]=pts[-1]+upv*(.030);pts.append(pts[-1]-upv*.004)
            rad=[.004,.0062,.0066,.0066,.0064,.005]
        else:
            fl=1.10;base=pts[-1]-eye-upv*((pts[-1]-eye)@upv)
            q0=eye+base
            back=cx<-.2
            Ltot=.27 if back else .255
            for t in(.3,.65,1):
                w=q0+base*(.10*t+.10*math.sin(t*2.6))-np.array([0,0,1.])*Ltot*t
                if not back:w=w+fwd*(.030*t)
                else:w=w-fwd*(.02*t)
                pts.append(w)
            rad=[.004,.0062,.0066,.0068,.0068,.0072,.0074,.0060]
        o=tube('hair',[tuple(p) for p in pts],rad,hair);o.parent=root;o.data.bevel_resolution=2
    # gold band and lotus
    ring=[]
    for i in range(49):
        th=2*math.pi*i/48;ring.append(tuple(eye+upv*(ru*.50+.010)+fwd*(cf+rf*.90*math.cos(th)*1.06)+side*(rs*.90*math.sin(th)*1.06)))
    for dz,mm,r in((0,gold,.0055),(.009,mat('car',(.6,.08,.03),.3),.004),(-.009,mat('lap',(.03,.10,.45),.3),.004)):
        o=tube('band',[tuple(np.array(p)+upv*dz) for p in ring],r,mm);o.parent=root
    # dress: linen, made from the covered part of the body, swollen and smoothed so that it falls between the limbs
    cf_=covered[F].all(1);me=bpy.data.meshes.new('dress');vv=V[:13380]
    me.from_pydata(vv.tolist(),[],[tuple(dict.fromkeys(map(int,f))) for f in F[cf_]])
    pl=bpy.data.materials.new('pleats');pl.use_nodes=True;n=pl.node_tree.nodes;l=pl.node_tree.links;p=n['Principled BSDF'];p.inputs['Base Color'].default_value=(.90,.84,.72,1);p.inputs['Roughness'].default_value=.85;p.inputs['Subsurface Weight'].default_value=.15;p.inputs['Subsurface Radius'].default_value=(.03,.02,.01)
    tc=n.new('ShaderNodeTexCoord');wv=n.new('ShaderNodeTexWave');wv.bands_direction='X';wv.inputs['Scale'].default_value=16;wv.inputs['Distortion'].default_value=1.6;wv.inputs['Detail Scale'].default_value=.6;bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.012;l.new(tc.outputs['Object'],wv.inputs[0]);l.new(wv.outputs[1],bp.inputs['Height']);l.new(bp.outputs[0],p.inputs['Normal'])
    dr=obj('dress',me,pl);dr.parent=root
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');bm.normal_update()
    bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=200);bm.to_mesh(me);bm.free()
    # a skirt between and round the legs
    def hull(names,grow):
        pts=vv[np.isin(body_dom[:13380],names)];b=bmesh.new()
        for p in pts[::3]:b.verts.new(p)
        r=bmesh.ops.convex_hull(b,input=b.verts);bmesh.ops.delete(b,geom=[v for v in b.verts if not v.link_faces],context='VERTS');mm=bpy.data.meshes.new('h');b.to_mesh(mm);b.free();o=obj('hull',mm);o.parent=root;return o
    parts=[hull(['upperleg01','upperleg02','pelvis'],0)]
    parts.append(hull(['lowerleg01','lowerleg02'] if kind!='pray' else ['upperleg02','lowerleg01','lowerleg02'],0))
    bpy.context.view_layer.update()
    for o in bpy.context.selected_objects:o.select_set(False)
    for o in parts+[dr]:o.select_set(True)
    bpy.context.view_layer.objects.active=dr;bpy.ops.object.join()
    for typ,kw in(('REMESH',dict(mode='VOXEL',voxel_size=.011)),('DISPLACE',dict(strength=.013,mid_level=0)),('SMOOTH',dict(factor=.6,iterations=7))):
        md=dr.modifiers.new(typ,typ);[setattr(md,a_,b_) for a_,b_ in kw.items()]
    dg=bpy.context.evaluated_depsgraph_get();ev=bpy.data.meshes.new_from_object(dr.evaluated_get(dg));dr.modifiers.clear();ev.materials.clear();ev.materials.append(pl);dr.data=ev;ev.shade_smooth()
    # broad collar of beads: rings of colour by distance from the neck
    nb=neck+np.array([0,0,.012]);co=np.empty(len(ev.vertices)*3);ev.vertices.foreach_get('co',co);co=co.reshape(-1,3);no=np.empty_like(co).ravel();ev.vertices.foreach_get('normal',no);no=no.reshape(-1,3)
    dist=np.linalg.norm((co-nb)*[1,1,1.0],axis=1);cols=[gold,blue,red,mat('tq',(.05,.42,.42),.3),gold,blue,gold]
    fc=[tuple(p.vertices) for p in ev.polygons];fd=np.array([dist[list(f)].mean() for f in fc]);r0,r1=.055,.165
    sel=[i for i in range(len(fc)) if fd[i]<r1+.02 and co[list(fc[i])][:,2].mean()<neck[2]+.05]
    used=sorted({v for i in sel for v in fc[i]});rm={v:i for i,v in enumerate(used)}
    colr=mat('beads',(1,1,1),.35);n=colr.node_tree.nodes;l=colr.node_tree.links;at=n.new('ShaderNodeAttribute');at.attribute_name='far';cr=n.new('ShaderNodeValToRGB');cr.color_ramp.interpolation='CONSTANT'
    ring=[(.85,.55,.17),(.03,.10,.36),(.50,.06,.03),(.85,.55,.17),(.05,.36,.36),(.03,.10,.36),(.85,.55,.17)];el=cr.color_ramp.elements
    el[0].position=0;el[0].color=(*ring[0],1);el[1].position=.14;el[1].color=(*ring[1],1)
    for i in range(2,7):el.new(i*.143).color=(*ring[i],1)
    l.new(at.outputs['Fac'],cr.inputs[0]);l.new(cr.outputs[0],n['Principled BSDF'].inputs['Base Color']);mt=n.new('ShaderNodeMath');mt.operation='LESS_THAN';mt.inputs[1].default_value=1;l.new(at.outputs['Fac'],mt.inputs[0]);l.new(mt.outputs[0],n['Principled BSDF'].inputs['Alpha'])
    me=bpy.data.meshes.new('collar');me.from_pydata((co[used]+no[used]*.007).tolist(),[],[tuple(rm[v] for v in fc[i]) for i in sel]);o=obj('collar',me,colr,True);me.attributes.new('far','FLOAT','POINT').data.foreach_set('value',np.clip((dist[used]-r0)/(r1-r0),0,2).astype('f'))
    o.parent=root
    # bracelets
    for kx in('L','R'):
        w0,e0=Jc['wrist.'+kx],Jc['lowerarm01.'+kx];d=(e0-w0)/np.linalg.norm(e0-w0);u=np.cross(d,[0,0,1.]);u/=np.linalg.norm(u);v=np.cross(d,u)
        for t,mm in((.035,gold),(.047,blue),(.059,gold)):
            c=w0+d*t;o=tube('br',[tuple(c+(u*math.cos(x)+v*math.sin(x))*.030) for x in np.linspace(0,2*math.pi,17)],.006,mm);o.parent=root
    zmin=min(V[:13380,2][np.isin(body_dom[:13380],['foot','lowerleg02','lowerleg01','upperleg02','toe1-1','toe2-1'])].min(),co[:,2].min())
    if kind=='pray':root.location=(loc[0],loc[1],loc[2]-zmin)
    else:
        hip=vv[np.isin(body_dom[:13380],['pelvis','upperleg01'])][:,2].min();root.location=(loc[0],loc[1],loc[2]-hip+.01)
    root.rotation_euler[2]=rotz
    # origin between the hips
    c=(Jc['upperleg01.L']+Jc['upperleg01.R'])/2;off=Matrix.Rotation(rotz,3,'Z')@Vector((c[0],c[1],0));root.location.x-=off.x;root.location.y-=off.y
    bpy.context.view_layer.update();return root.matrix_world@Vector(eye)
marks={}
if who=='pray':e=woman((-1.0,sy-.36,.012),math.radians(-114),'pray')          # facing the shrine
elif who=='sit':
    f=Matrix.Rotation(chr_,3,'Z')@Vector((0,.05,0));e=woman((chx+f.x,chy+f.y,sh+.02),chr_,'sit')
else:e=Vector((0,0,0))
marks.update(her=e,shrine=(sx,sy,bz+.5),bed=(1.9,3.3,.6),box=(tx,ty,.68),window=(1.45,D,2.37),chair=(chx,chy,.6))
if view=='room':
    fk=mat('floork',(.50,.36,.20),.55,noise=2,bump=.08);quad('floor0',[(-W,-4,0),(W,-4,0),(W,0,0),(-W,0,0)],fk);quad('ceil0',[(-W,0,H),(W,0,H),(W,-D,H),(-W,-D,H)],ceilm)
    for x in(-W,W):quad('w0',[(x,-4,0),(x,0,0),(x,0,H),(x,-4,H)],cream)
    for y in(-.6,-2.2):box('beam',(0,y,H-.09),(2*W,.2,.18),red,.01)
# ---------- outside her door
if view=='door':
    dxc=-.35;dw=.52;dh=2.12;cy=0
    pal=mat('dado',(1,1,1),.9,img=T+'border.jpg',scale=(3,1))
    for a,b in((-3.2,dxc-dw),(dxc+dw,3.2)):
        quad('fw',[(a,-.25,0),(b,-.25,0),(b,-.25,H),(a,-.25,H)],cream);quad('fwb',[(b,.001,0),(a,.001,0),(a,.001,H),(b,.001,H)],cream)
    quad('fl',[(dxc-dw,-.25,dh),(dxc+dw,-.25,dh),(dxc+dw,-.25,H),(dxc-dw,-.25,H)],cream)
    for s in(-1,1):
        quad('rev',[(dxc+s*dw,-.25,0),(dxc+s*dw,0,0),(dxc+s*dw,0,dh),(dxc+s*dw,-.25,dh)],cream)
        box('jamb',(dxc+s*(dw+.09),-.28,dh/2),(.18,.07,dh),red,.01);box('jamb2',(dxc+s*(dw+.09),-.32,dh/2),(.10,.02,dh-.08),mat('jy',(.72,.48,.16),.8),.004)
        for k in range(7):box('jb',(dxc+s*(dw+.09),-.333,.22+k*.29),(.07,.01,.19),[blue,green][k%2],.004)
    quad('revt',[(dxc-dw,-.25,dh),(dxc+dw,-.25,dh),(dxc+dw,0,dh),(dxc-dw,0,dh)],cream)
    box('lintel',(dxc,-.29,dh+.09),(2*dw+.36,.09,.18),red,.01)
    # cavetto cornice, coloured like the gilded one from the same palace
    prof=[(-.34,.20),(-.345,.26),(-.37,.34),(-.43,.41),(-.50,.45)]
    n=24;L=2*dw+.42
    for k in range(n):
        x0=dxc-L/2+k*L/n;x1=x0+L/n*.86
        for (a,z0),(b,z1) in zip(prof,prof[1:]):quad('cv',[(x0,a,dh+z0),(x1,a,dh+z0),(x1,b,dh+z1),(x0,b,dh+z1)],[blue,gold,red,gold][k%4])
    box('cvb',(dxc,-.31,dh+.325),(L,.05,.27),gold,0);box('cvt',(dxc,-.40,dh+.48),(L+.04,.24,.06),gold,.01)
    # winged sun
    o=lathe('disc',(dxc,-.345,dh+.09),[(0,.02),(.05,.015),(.065,0)],mat('sd',(.75,.1,.03),.3));o.rotation_euler[0]=math.pi/2
    for s in(-1,1):
        for r_,mm in((0,blue),(1,green),(2,gold)):
            for k in range(9):box('fe',(dxc+s*(.10+k*.048),-.338-.001*r_,dh+.125-r_*.034-.0012*k*r_),(.043,.006,.03),mm,.003)
    # painted panels either side: real paintings from the palace at Malqata
    quad('bull',[(dxc+dw+.38,-.256,.70),(dxc+dw+2.03,-.256,.70),(dxc+dw+2.03,-.256,1.81),(dxc+dw+.38,-.256,1.81)],mat('bull',(1,1,1),.92,img=T+'bull.jpg'))
    quad('calf',[(dxc-dw-2.13,-.256,.76),(dxc-dw-.38,-.256,.76),(dxc-dw-.38,-.256,1.69),(dxc-dw-2.13,-.256,1.69)],mat('calf',(1,1,1),.92,img=T+'calf.jpg'))
    for a,b in((-3.2,dxc-dw-.2),(dxc+dw+.2,3.2)):
        quad('dd',[(a,-.257,0),(b,-.257,0),(b,-.257,.42),(a,-.257,.42)],mat('ddm',(.05,.07,.12),.8,noise=6));quad('dd2',[(a,-.258,.42),(b,-.258,.42),(b,-.258,.62),(a,-.258,.62)],mat('dd2',(1,1,1),.9,img=T+'border.jpg',scale=((b-a)/1.3,1)))
        quad('dd3',[(a,-.258,2.02),(b,-.258,2.02),(b,-.258,2.22),(a,-.258,2.22)],mat('dd3',(1,1,1),.9,img=T+'border.jpg',scale=((b-a)/1.3,1)))
    quad('cfl',[(-3.2,-5,0),(3.2,-5,0),(3.2,0,0),(-3.2,0,0)],mat('cfl',(.30,.20,.11),.5,noise=2,bump=.1));quad('cce',[(-3.2,0,H),(3.2,0,H),(3.2,-5,H),(-3.2,-5,H)],mat('cce',(.16,.10,.06),.9))
    for x in(-3.2,3.2):quad('csw',[(x,-5,0),(x,0,0),(x,0,H),(x,-5,H)],cream)
    # the door leaf, hung on the right, standing open inwards
    lf=bpy.data.objects.new('leaf',None);C.objects.link(lf);bf=set(C.objects)
    box('leafb',(-dw,0,dh/2),(2*dw-.02,.05,dh-.02),cedar,.006)
    for z in(.3,.8,1.3,1.8):box('bat',(-dw,-.035,z),(2*dw-.06,.025,.09),wood,.006)
    for z in(.55,1.05,1.55):box('pan',(-dw,-.03,z),(2*dw-.16,.012,.30),blue,.004);box('pan2',(-dw,-.036,z),(2*dw-.26,.012,.22),gold,.004)
    for o in set(C.objects)-bf:o.parent=lf
    lf.location=(dxc+dw-.01,.02,0);lf.rotation_euler[2]=math.radians(-64)
    lamp((-2.6,-2.2,2.3),26,.2);lamp((2.3,-2.8,2.4),34,.4)
    if lit:lamp((-.9,2.3,1.7),20,.25)
    marks['door']=(dxc,0,1.1)
# ---------- camera
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.objects.link(co);S.camera=co
def look(p,t,lens,sensor=36):
    co.location=p;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();cam.lens=lens;cam.sensor_width=sensor
wide=shape=='wide'
if view=='room':
    if who=='pray' and wide:look((.15,-2.2,1.55),(-.05,3.5,1.18),30)
    elif who=='pray':look((.35,-2.6,1.5),(-.95,3.2,1.12),34)
    elif who=='sit' and wide:look((.1,-1.0,1.42),(-.10,3.5,1.08),30)
    elif who=='sit':look((.1,-1.5,1.4),(-.16,3.0,.92),36)
    elif wide:look((.15,-2.2,1.55),(-.05,3.5,1.18),30)
    else:look((-.6,-2.0,1.5),(.75,3.4,1.05),30)
else:
    if wide:look((.42,-4.3,1.5),(-.12,0,1.28),31)
    else:look((.42,-4.3,1.45),(-.36,0,1.42),44)
if 'close' in arg:
    d_=Vector((.35,-1,.12))if who=='sit' else Vector((-.2,-1,.05));look(e+d_*1.9,e-Vector((0,0,.28)),float(arg['close']))
if 'close' not in arg:
    if wide:cam.shift_x={'sit':.15,'pray':.0,'none':.0}[who] if view=='room' else .11
    else:cam.shift_y={'sit':-.17,'pray':-.14,'none':-.12}[who] if view=='room' else -.13
R=S.render;R.engine='CYCLES';R.resolution_x,R.resolution_y=(1600,900) if wide else (900,1600);cam.sensor_fit='AUTO' if wide else 'VERTICAL'
if not wide:cam.sensor_height=48
R.resolution_percentage=int(100*q);cy=S.cycles;cy.samples=spp;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;cy.max_bounces=6;cy.sample_clamp_indirect=4;cy.caustics_reflective=cy.caustics_refractive=False
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=float(arg.get('ev',1.0 if lit else 3.6))
R.image_settings.file_format='PNG';R.filepath=out;R.threads_mode='FIXED';R.threads=4
from bpy_extras.object_utils import world_to_camera_view as wc
bpy.context.view_layer.update()
json.dump({k:[round(c,4) for c in(lambda p:(p.x,1-p.y))(wc(S,co,Vector(v)))] for k,v in marks.items()},open(out+'.json','w'))
bpy.ops.render.render(write_still=True)
