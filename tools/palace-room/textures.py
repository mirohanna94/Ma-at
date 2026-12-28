import os
WORK=os.environ.get('WORK','/tmp/palace-room')
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance,ImageOps
import numpy as np
Image.MAX_IMAGE_PIXELS=None
M=WORK+'/met/';O=WORK+'/tex/'
op=lambda n:Image.open(M+n+'.jpg').convert('RGB')
def tileable(im,axis,b):
    a=np.asarray(im).astype(np.float32)
    if axis==1:a=a.transpose(1,0,2)
    n=a.shape[0]-b; w=np.linspace(0,1,b)[:,None,None]
    out=a[:n].copy(); out[:b]=a[:b]*w+a[n:n+b]*(1-w)
    if axis==1:out=out.transpose(1,0,2)
    return Image.fromarray(out.astype('uint8'))
# ceiling
c=op('566618');k=4000/1400
b=50
half=c.crop((int(90*k),int(290*k),int(1020*k)+b,int(290*k)+int(441*k)+b))
half=tileable(tileable(half,1,b),0,b)
w,h=half.size
t=Image.new('RGB',(w,2*h));t.paste(half,(0,0))
sh=Image.new('RGB',(w,h));sh.paste(half.crop((w//2,0,w,h)),(0,0));sh.paste(half.crop((0,0,w//2,h)),(w-w//2,0));t.paste(sh,(0,h))
ImageEnhance.Color(t.resize((1024,int(1024*2*h/w)))).enhance(1.15).save(O+'ceiling.jpg',quality=92)
# wall: Green Room, niches made into dark dovecote holes
g=op('548565');s=2.0
d=ImageDraw.Draw(g)
def niche(x0,y0,x1,y1):
    x0,y0,x1,y1=[int(v*s) for v in(x0,y0,x1,y1)]
    im=Image.new('RGB',(x1-x0,y1-y0));p=np.zeros((y1-y0,x1-x0,3),np.float32)
    yy=np.linspace(0,1,y1-y0)[:,None];xx=np.linspace(0,1,x1-x0)[None]
    v=0.25+0.75*np.clip(yy*1.3-0.2,0,1);v=v*np.where(xx<0.16,0.45,1)
    p[:]=np.array([92,58,30]);p*=v[...,None];g.paste(Image.fromarray(p.astype('uint8')),(x0,y0))
for x0,y0,x1,y1 in[(252,2,314,66),(547,2,609,68),(858,2,924,86),(1171,2,1239,84),(1473,2,1541,90),(1766,2,1832,76),(403,221,463,323),(698,222,754,320),(1001,222,1058,317),(1305,228,1358,328),(1606,227,1662,328)]:niche(x0,y0,x1,y1)
ImageEnhance.Brightness(ImageEnhance.Color(g.crop((int(150*s),4,int(1890*s),int(486*s)))).enhance(1.25)).enhance(1.35).save(O+'wall.jpg',quality=93)
water=g.crop((int(1000*s),int(356*s),int(1890*s),int(424*s)))
segs=[g.crop((int(a*s),int(128*s),int(b*s),int(350*s))) for a,b in[(152,388),(472,690),(764,992),(1068,1298),(1366,1596)]]
W=sum(i.width for i in segs)-40*(len(segs)-1);marsh=Image.new('RGB',(W,segs[0].height));x=0
for i in segs:
    m=Image.new('L',i.size,255);q=np.full((i.height,i.width),255,np.uint8)
    if x:q[:,:40]=np.linspace(0,255,40).astype('uint8');m=Image.fromarray(q)
    marsh.paste(i,(x,0),m);x+=i.width-40
# floor: pool in the middle, marsh round it, as in the painted floors of Amarna
F=2400;fl=Image.new('RGB',(F,F),(196,160,104))
rng=np.random.default_rng(3)
n=Image.fromarray(rng.integers(0,255,(60,60),dtype='uint8')).resize((F,F),3)
fl=Image.composite(fl,Image.new('RGB',(F,F),(178,138,84)),n)
def strip(src,L,H):
    r=src.resize((int(src.width*H/src.height),H))
    o=Image.new('RGB',(L,H));x=0;i=0
    while x<L:
        o.paste(ImageOps.mirror(r) if i%2 else r,(x,0));x+=r.width;i+=1
    return o
B=430 # marsh depth
m0=150 # margin
L=F-2*m0
for a in range(4):
    st=strip(marsh if a%2==0 else ImageOps.mirror(marsh),L,B)
    mask=Image.new('L',(L,B),0);ImageDraw.Draw(mask).polygon([(0,0),(L,0),(L-B,B),(B,B)],fill=255)
    lay=Image.new('RGB',(F,F));ml=Image.new('L',(F,F));lay.paste(st,(m0,m0));ml.paste(mask,(m0,m0))
    fl.paste(lay.rotate(90*a),(0,0),ml.rotate(90*a))
p0=m0+B;P=F-2*p0;rows=9;H=P//rows+1
pool=Image.new('RGB',(P,P))
for r in range(rows):
    st=strip(water,P+700,H).crop((r*173%700,0,r*173%700+P,H));pool.paste(st,(0,r*H))
fl.paste(pool,(p0,p0));d=ImageDraw.Draw(fl)
for o,wd,col in[(p0-14,14,(40,30,22)),(m0-10,26,(70,105,150)),(m0-34,20,(232,214,170)),(m0-56,22,(150,52,32)),(m0-80,20,(232,214,170))]:
    d.rectangle([o,o,F-o,F-o],outline=col,width=wd)
fl=ImageEnhance.Brightness(ImageEnhance.Color(fl).enhance(1.2)).enhance(1.2);fl.resize((2048,2048)).save(O+'floor.jpg',quality=92)
# border of rosettes
r=op('566617');k=2;y0=2900
bd=r.crop((213*k,y0+192*k,1130*k+30,y0+478*k));bd=tileable(bd,1,30)
ImageEnhance.Contrast(ImageEnhance.Color(bd).enhance(1.7)).enhance(1.25).save(O+'border.jpg',quality=92)
b=op('557751');b.crop((330,170,3820,2520)).resize((1745,1175)).save(O+'bull.jpg',quality=92)
b=op('566620');print(b.size);b.crop((320,250,3850,2120)).resize((1765,935)).save(O+'calf.jpg',quality=92)
b=op('551605');b.crop((330,200,2850,3830)).resize((1024,1475)).save(O+'spirals.jpg',quality=92)
b=op('551606');b.resize((1400,996)).save(O+'cornice_src.jpg')
ch=op('543868');ch.resize((1500,1200)).save(O+'chair_src.jpg')
bx=op('543955');bx.resize((1200,1210)).save(O+'box_src.jpg')
s=Image.new('RGB',(1500,1300))
for n,(x,y,w,h) in dict(ceiling=(0,0,500,470),wall=(500,0,1000,290),floor=(500,290,700,700),border=(0,480,480,140),bull=(0,640,400,270),calf=(0,920,480,260),cornice_src=(1210,300,280,200),chair_src=(1210,520,280,230)).items():
    s.paste(Image.open(O+n+'.jpg').resize((w,h)),(x,y))
s.save(O+'sheet.png')
