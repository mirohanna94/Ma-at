# City seals of blue and green faience, the clay they leave on the papyrus, and the clay that closes the scroll.
import json,cv2,numpy as np
from PIL import Image
G=json.load(open('seal-strokes.json'));N=220
cities=dict(sais='𓈤',bubastis='𓈳',memphis='𓈠',herakleopolis='𓉌',hermopolis='𓉆',abydos='𓈽',thebes='𓈹',edfu='𓈷',elephantine='𓈶')
# The signs of the guilds, from src/guilds/text.js, and the guilds that are in the draft: now, and two years later.
guilds=dict(scribes='𓏞',builders='𓊨',artists='𓏟',smiths='𓋊',soldiers='𓀎',boatmen='𓊞',merchants='𓍝',keepers='𓃢',physicians='𓄿',winemakers='𓋆',canalmen='𓈘',papyrusmakers='𓇅',weavers='𓋲',miners='𓈋')
drawn=dict(memphis=['builders','smiths'],edfu=['soldiers'],abydos=['keepers'],thebes=['artists'],sais=['weavers'],hermopolis=['papyrusmakers'],bubastis=['winemakers'],elephantine=['boatmen'])
def emblem(ch,box,thick,top=False,guild=None):
    if guild:  # the city's own sign above, and the guild's below a line
        u=one(ch,box*.80,thick,True,-.21,.42);v=one(guilds[guild],box*.80,thick,False,.25,.44)
        line=np.zeros((N*4,N*4),np.uint8);w=int(box*.40*4);cv2.line(line,(N*2-w,int(N*2.09)),(N*2+w,int(N*2.09)),255,int(thick*3.4),cv2.LINE_AA)
        return np.maximum(np.maximum(u,v),cv2.resize(line,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255)
    return one(ch,box,thick,top)
def one(ch,box,thick,top=False,down=0,tall=1):
    g=G[ch]
    if top:  # only the sign itself, without the standard it's carried on, so that it can be read when it's small
        st=[q for q in g['s'] if max(q[1::3])<g['h']*.60 and min(q[1::3])<g['h']*.42];xs=[v for q in st for v in q[0::3]];ys=[v for q in st for v in q[1::3]]
        g=dict(w=max(xs)-min(xs),h=max(ys)-min(ys),s=[[v-(min(xs),min(ys),0)[i%3] for i,v in enumerate(q)] for q in st])
    s=min(box/g['w'],box*tall/.8/g['h']) if down else box/max(g['w'],g['h']);m=np.zeros((N*4,N*4),np.uint8)
    ox,oy=(N-g['w']*s)/2,(N-g['h']*s)/2+down*box/.8
    for q in g['s']:
        p=np.array([[(ox+q[i]*s)*4,(oy+q[i+1]*s)*4] for i in range(0,len(q),3)],np.int32)
        cv2.polylines(m,[p],False,255,int(thick*4),cv2.LINE_AA)
    return cv2.resize(m,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def light(h):  # from the top left
    h=h.astype(np.float32)
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/4;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/4;return (gx+gy)
ros=cv2.imread('dl/ros.jpg');x0,y0,x1,y1=368,352,1428,1410
d=cv2.resize(ros[y0:y1,x0:x1],(N,N),interpolation=cv2.INTER_AREA)
hsv=cv2.cvtColor(d,cv2.COLOR_BGR2HSV);yy,xx=np.mgrid[:N,:N];r=np.hypot(xx-N/2+.5,yy-N/2+.5)/(N/2)
a=(((hsv[...,1]>38)|(d.max(2)<205))&(r<1.0)).astype(np.uint8)*255
a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((25,25)));a=np.where(r<.965,255,0).astype(np.uint8);a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3))),(3,3),0)
inner=np.clip((.82-r)/.05,0,1)[...,None]
big=cv2.resize(ros,(0,0),fx=.35,fy=.35)
flat=np.full((N,N,3),np.median(d[(r<.8)&(hsv[...,1]>90)],axis=0),np.float32)
rng=np.random.default_rng(4)
def mottle(s,k): n=rng.normal(size=(N,N)).astype(np.float32);n=cv2.GaussianBlur(n,(0,0),s);return n/n.std()*k
rim=d.astype(np.float32)
def tint(img,hue,sat,val):
    h=cv2.cvtColor(np.clip(img,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32);h[...,0]=(h[...,0]+hue)%180;h[...,1]*=sat;h[...,2]*=val;return cv2.cvtColor(np.clip(h,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR)
tints=[(0,1,1),(-38,.85,.92),(14,1.25,.72),(-14,.9,.9),(-66,.75,.95)]
clay=cv2.imread('dl/heq.jpg')[1040:1230,1620:1810].astype(np.float32);clay=cv2.resize(clay,(N,N));cd=clay-cv2.GaussianBlur(clay,(0,0),14)
def save(img,al,f,w=N,q=86):
    im=Image.fromarray(np.dstack([cv2.cvtColor(np.clip(img,0,255).astype(np.uint8),cv2.COLOR_BGR2RGB),al.astype(np.uint8)]));im.thumbnail((w,w),Image.LANCZOS);im.save(f'out/{f}.webp',quality=q)
every=[(i,n,ch,g) for i,(n,ch) in enumerate(cities.items()) for g in [None]+drawn.get(n,[])]
for i,n,ch,g in every:
    e=emblem(ch,128,3.4) if not g else emblem(ch,154,3.6,guild=g);n+='-'+g if g else ''
    ground=flat+(mottle(9,5)+mottle(1.2,2.5))[...,None]
    ground=ground*(1+.10*((N-xx-yy)/N))[...,None]
    img=rim*(1-inner)+ground*inner
    # the step down from the rim, and the cut lines with old dirt in them
    step=light(cv2.GaussianBlur((r>.80).astype(np.float32),(0,0),2.2));cut=-cv2.GaussianBlur(e,(0,0),1.0)
    img=img*(1+1.0*step+1.5*light(cut))[...,None]
    img=tint(img,*tints[[0,1,2,3,0,4,2,3,1][i]]).astype(np.float32)
    dirt=(e*.72)[...,None];img=img*(1-dirt)+np.array([38,52,60],np.float32)*dirt
    save(img,a,'seal-'+n)
    # clay: lines stand up, edge is uneven
    ang=np.arctan2(yy-N/2,xx-N/2);ph=rng.uniform(0,6,4)
    edge=.90+.035*np.sin(2*ang+ph[0])+.025*np.sin(3*ang+ph[1])+.014*np.sin(7*ang+ph[2])
    al=np.clip((edge-r)/.012,0,1)*255
    dome=np.sqrt(np.clip(1-(r/edge)**4,0,1));stamp=(r<.72).astype(np.float32)
    h=dome*9-cv2.GaussianBlur(stamp,(0,0),2)*3.2+cv2.GaussianBlur(emblem(ch,112 if not g else 138,6,True,g),(0,0),1.6)*5
    base=np.array([98,122,146],np.float32)+cd*.55+mottle(12,4)[...,None]
    img=base*np.clip(1+.55*light(h),.35,1.7)[...,None]
    e2=emblem(ch,112 if not g else 138,5,True,g)[...,None];img=img*(1+.10*e2)
    save(img,al,'clay-'+n,150)
# the clay that closed a real letter
im=cv2.imread('dl/heq.jpg');im=cv2.resize(im,(0,0),fx=.3,fy=.3,interpolation=cv2.INTER_AREA)
lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);bg=cv2.GaussianBlur(lab,(0,0),1)
al=np.clip((lab[...,2]-133)/6,0,1);body=np.clip((178-lab[...,0])/12,0,1);al=np.maximum(al,body*(np.abs(lab[...,2]-128)>2.2));al[:, :235]=0
al[640:, :]*=(lab[640:,:,2]>136);bin=(al>.4).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(cv2.dilate(bin,np.ones((3,3))));k=1+np.argmax(s[1:,4])
core=cv2.morphologyEx(((l==k)&(bin>0)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15)));core[:185]=0;core[690:]=0;al=np.maximum(al*(l==k),core)
P=Image.fromarray(np.dstack([im[...,::-1],(cv2.GaussianBlur(al.astype(np.float32),(3,3),0)*255).astype(np.uint8)]));P=P.crop(P.getchannel('A').point(lambda v:255*(v>60)).getbbox());P.thumbnail((400,480));P.save('out/closing.webp',quality=86);print(P.size)
S=Image.new('RGB',(1440,760),'#4a3424');S.paste((226,200,150),(0,380,1440,760))
for i,(_,n,_,g) in enumerate(every):
    f=n+('-'+g if g else '');x=Image.open(f'out/seal-{f}.webp').resize((150,150));S.paste(x,(i%9*158,10+i//9*170),x)
    x=Image.open(f'out/clay-{f}.webp').resize((110,110),Image.LANCZOS);S.paste(x,(i%9*158,390+i//9*180),x);x=x.resize((50,50),Image.LANCZOS);S.paste(x,(i%9*158+105,390+i//9*180),x)
S.save('x/s2.png')
