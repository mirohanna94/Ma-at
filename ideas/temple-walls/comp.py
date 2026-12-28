import numpy as np,cv2,sys
from PIL import Image,ImageDraw,ImageFont
W,H=2400,1060
rng=np.random.default_rng(7)
TG=np.array([232,216,186],np.float32)
def load(i,b):
    return np.asarray(Image.open(f'src/{i}.jpg').convert('RGB').crop(b))
def part(i,b,poly,scale,mirror=False,feather=7,gain=1.0,tight=False,cool=False,protect=(),key=.8,lift=None):
    """crop -> scaled rgb with ground tone shifted to TG, soft alpha"""
    a=load(i,b);h,w=a.shape[:2];s=scale
    a=cv2.resize(a,(round(w*s),round(h*s)),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    m=np.zeros(a.shape[:2],np.uint8)
    for p in poly: cv2.fillPoly(m,[np.round((np.array(p)-[b[0],b[1]])*s).astype(np.int32)],255)
    f=a.astype(np.float32)
    # ground pixels: unsaturated, light, inside mask
    mx=f.max(2);mn=f.min(2);lum=f.mean(2)
    sel=m>0
    rb=f[...,0]-f[...,2]
    g=(lum>150)&((rb<34)&(rb>-40) if cool else (rb>20)&(rb<78))&(f[...,0]-f[...,1]<34)
    med=np.median(f[g&sel],0); g&=(np.abs(f-med).sum(2)<95)
    sg=max(20,70*1)
    n=cv2.GaussianBlur(g.astype(np.float32),(0,0),sg)+1e-3
    loc=np.dstack([cv2.GaussianBlur(f[...,c]*g,(0,0),sg)+med[c]*1e-3 for c in range(3)])/n[...,None]
    k=np.clip(TG*gain/loc,.75,1.45)
    f=np.clip(f*k,0,255)
    al=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),feather)
    if tight: al=np.clip(al*2-1,0,1) if feather>2 else al
    else: al=np.clip(al*2-1,0,1)
    pm=np.zeros(a.shape[:2],np.uint8)
    for p in protect: cv2.fillPoly(pm,[np.round((np.array(p)-[b[0],b[1]])*s).astype(np.int32)],255)
    soft=cv2.GaussianBlur((g&(pm==0)).astype(np.float32),(0,0),1.1)
    al=al*(1-key*np.clip(soft*1.25-.1,0,1))
    if lift is not None: f=f+(255-f)*lift*(~g)[...,None]
    if mirror:f=f[:,::-1];al=al[:,::-1]
    return f,al
def paste(C,p,x,y,op=1):
    f,a=p;h,w=a.shape;x=int(x);y=int(y)
    x0,y0=max(0,x),max(0,y);x1,y1=min(W,x+w),min(H,y+h)
    f=f[y0-y:y1-y,x0-x:x1-x];a=a[y0-y:y1-y,x0-x:x1-x,None]*op
    C[y0:y1,x0:x1]=C[y0:y1,x0:x1]*(1-a)+f*a
def noise(sx,sy,amp):
    n=rng.standard_normal((H,W)).astype(np.float32);n=cv2.GaussianBlur(n,(0,0),sigmaX=sx,sigmaY=sy);return n/n.std()*amp
def ground():
    G=np.ones((H,W,3),np.float32)*TG
    # brushed gypsum: broad arcs of a wide brush at two slants, not a weave
    def strokes(ang,amp,L=34):
        n=rng.standard_normal((H,W)).astype(np.float32);k=np.zeros((2*L+1,2*L+1),np.float32)
        c=np.cos(ang);d=np.sin(ang);cv2.line(k,(int(L-L*c),int(L-L*d)),(int(L+L*c),int(L+L*d)),1,2)
        n=cv2.filter2D(n,-1,k/k.sum());return n/n.std()*amp
    sel=1/(1+np.exp(-noise(130,110,3)))
    b=noise(150,110,4)+noise(45,40,2.5)+strokes(1.25,1.7,16)*sel+strokes(1.9,1.6,20)*(1-sel)+strokes(.5,1.0,12)+noise(9,9,1.6)+noise(.8,.8,2)
    t=noise(110,90,1);G+=b[...,None]*np.array([1,1.03,1.12]);G+=t[...,None]*np.array([1.5,0,-4.5])
    sp=np.clip(noise(1.6,1.6,1)-3.0,0,1)[...,None];G=G*(1-sp)+np.array([176,146,104])*sp
    return G
def paint_mask(C,m,col,seed=0,strength=.93,wob=7,amp=.8):
    """lay a line mask down as dry brush paint"""
    r=np.random.default_rng(seed)
    n=cv2.GaussianBlur(r.standard_normal((H,W)).astype(np.float32),(0,0),sigmaX=5,sigmaY=1.6);n/=n.std()
    l=cv2.GaussianBlur(r.standard_normal((H,W)).astype(np.float32),(0,0),14);l/=l.std()
    dx=cv2.GaussianBlur(r.standard_normal((H,W)).astype(np.float32),(0,0),wob);dy=cv2.GaussianBlur(r.standard_normal((H,W)).astype(np.float32),(0,0),wob)
    X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    m=cv2.remap(m.astype(np.float32),X+dx/dx.std()*amp,Y+dy/dy.std()*amp,cv2.INTER_LINEAR)
    a=np.clip(m*strength*np.clip(.86+.13*n+.10*l,.15,1),0,1)[...,None]
    C[:]=C*(1-a)+(np.array(col,np.float32)+n[...,None]*5)*a
F={}
def font(s):
    if s not in F:F[s]=ImageFont.truetype('hiero.ttf',s)
    return F[s]
FILL=np.zeros((H,W),np.float32)
def gl(M,ch,cx,y,size,mirror=False,maxw=None,bold=1):
    """draw a glyph with its ink top at y, centred on cx; returns ink height"""
    f=font(int(size*3));bb=f.getbbox(ch);w,h=bb[2]-bb[0],bb[3]-bb[1]
    im=Image.new('L',(w+24,h+24),0);ImageDraw.Draw(im).text((12-bb[0],12-bb[1]),ch,font=f,fill=255,stroke_width=bold)
    if mirror:im=im.transpose(Image.FLIP_LEFT_RIGHT)
    k=1/3
    if maxw and w/3>maxw:k=maxw/w
    im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
    a=np.asarray(im,np.float32)/255;x=int(cx-a.shape[1]/2);y=int(y-12*k)
    M[y:y+a.shape[0],x:x+a.shape[1]]=np.maximum(M[y:y+a.shape[0],x:x+a.shape[1]],a)
    b8=(a>.4).astype(np.uint8);ff=np.pad(b8,1);mk=np.zeros((ff.shape[0]+2,ff.shape[1]+2),np.uint8);cv2.floodFill(ff,mk,(0,0),2)
    body=(ff[1:-1,1:-1]!=2).astype(np.float32);FILL[y:y+a.shape[0],x:x+a.shape[1]]=np.maximum(FILL[y:y+a.shape[0],x:x+a.shape[1]],body)
    return h*k
def column(M,rows,cx,y,size,colw,mirror=False,gap=7,maxy=None):
    """rows: list of strings; signs in a row sit side by side"""
    for r in rows:
        ws=[font(int(size*3)).getbbox(c) for c in r];w=[(b[2]-b[0])/3 for b in ws];hh=[(b[3]-b[1])/3 for b in ws]
        tot=sum(w)+4*(len(r)-1);k=min(1,(colw-8)/tot);rh=max(hh)*k
        x=cx-tot*k/2;order=range(len(r)) if not mirror else range(len(r)-1,-1,-1)
        for j in order:
            gl(M,r[j],x+w[j]*k/2,y+(rh-hh[j]*k)/2,size*k,mirror);x+=(w[j]+4)*k
        y+=rh+gap
    return y
def rect(M,x0,y0,x1,y1):M[int(y0):int(y1),int(x0):int(x1)]=1
RED=(166,62,34);BLK=(52,47,44);BLU=(62,98,112)
# ---- the parts ----
KING=[[60,760],[180,700],[330,730],[420,860],[560,960],[720,1120],[830,950],[920,770],[1060,690],[1110,700],[1120,560],[1090,500],[1140,400],[1140,140],[1230,150],[1400,90],[1620,120],[1760,260],[1850,480],[1850,690],[2000,770],[2060,880],[2020,1010],[1960,1130],[1970,1250],[1880,1290],[1800,1480],[1690,1560],[1720,1900],[1800,2230],[1840,2620],[1960,3130],[2030,3600],[1470,3690],[1000,3730],[350,3730],[270,3690],[480,2960],[590,2560],[560,2510],[830,2020],[860,1900],[830,1800],[840,1600],[880,1400],[860,1390],[740,1500],[590,1400],[540,1310],[300,1080],[270,980]]
QUEEN=[[2430,220],[2560,150],[3020,130],[3170,260],[3130,480],[3130,1000],[3290,1080],[3290,2530],[3010,2530],[3000,3660],[2560,3660],[2530,2700],[2440,2200],[2380,2100],[2400,2480],[2120,2480],[2120,2230],[2230,2060],[2300,1600],[2330,900],[2440,770],[2560,700],[2440,520]]
def king(s):return part(544561,(40,60,2100,3740),[KING],s,feather=4,cool=True,key=.97,protect=[[[590,2530],[830,2020],[1130,1790],[1640,1560],[1700,1900],[1750,2540]],[[860,1830],[930,1880],[700,2620],[330,3690],[290,3690],[640,2600]]])
def queen(s):return part(544561,(2050,100,3330,3680),[QUEEN],s,feather=4,cool=True,key=.97,protect=[[[2480,760],[2980,1100],[2990,2000],[3000,3640],[2600,3640],[2560,2500],[2540,2000],[2600,1500]]])
MA=[[120,760],[200,740],[880,970],[980,920],[1060,900],[1250,980],[1900,1180],[2150,1230],[2170,1040],[2280,860],[2390,740],[2420,320],[2560,230],[2670,270],[2640,700],[2900,1000],[2960,1500],[2920,1720],[2790,1760],[2800,2700],[2600,2990],[3100,3210],[3070,3300],[2780,3880],[850,3880],[380,3640],[130,3240],[1030,3240],[700,3180],[270,2990],[700,2730],[1080,2560],[1500,2400],[1280,2390],[1270,2240],[1500,2110],[1960,1900],[900,1620],[640,1430],[280,1100],[160,880]]
def maat(s):
    f,a=part(566408,(100,220,3120,3890),[MA],s,feather=3)
    # the Siptah copy is a clean restoration, so bring it down to the wall's level of wear
    l=f.mean(2,keepdims=True);f=(l+(f-l)*.86)*.97+7
    r=np.random.default_rng(3);h,w=a.shape
    st=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),sigmaX=1.0,sigmaY=6);st/=st.std()
    lw=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),22);lw/=lw.std()
    sp=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),2.2);sp/=sp.std();wear=np.clip((sp*.9+st*.35+lw*.9-2.15)*1.6,0,.8)[...,None]
    f=f*(1-wear)+(TG+6)*wear
    f+=st[...,None]*5
    return np.clip(f,0,255),a
TROOP=[[950,150],[3330,130],[3420,560],[3470,1150],[3400,1300],[3430,1500],[3560,1700],[3740,1770],[3740,1845],[980,1845],[920,1500]]
def troop(s,ghost=False):
    b=(900,120,3780,1860)
    f,a=part(557733,b,[[[930,150],[2560,150],[2640,240],[3340,150],[3380,540],[3480,980],[3420,1190],[3400,1330],[3470,1560],[3560,1690],[3560,1845],[930,1845],[900,1500]]],s,feather=5)
    l=f.mean(2,keepdims=True);red=np.clip((f[...,0]-f[...,2]-60)/50,0,1)[...,None]
    f=f-red*(np.array([22,30,30])*.8);dk=(l<175)&(red<.3);f=np.where(dk,f*.8,f)
    return np.clip(f,0,255),a
def ghostify(f,a,x1,s):
    """strip the colour from figures left of x1: keep only the red layout line"""
    r=f[...,0]-f[...,2];g=np.clip((r-78)/45,0,1);dark=np.clip((130-f.mean(2))/40,0,1)
    fig=np.maximum(g,dark);fig=cv2.GaussianBlur(cv2.morphologyEx(fig,cv2.MORPH_CLOSE,np.ones((5,5))),(0,0),1.1)
    gx=cv2.Sobel(fig,cv2.CV_32F,1,0);gy=cv2.Sobel(fig,cv2.CV_32F,0,1);e=np.hypot(gx,gy);e=np.clip(e/1.5-.22,0,1)
    return e*a
def drummer(s):return part(557733,(290,170,1010,1860),[[[290,330],[480,220],[640,200],[760,300],[800,200],[960,200],[950,480],[850,700],[660,740],[640,900],[720,1100],[800,1500],[930,1720],[1000,1780],[1000,1845],[780,1845],[600,1300],[520,1180],[290,1110]]],s,feather=4)
def horse(s):return part(557687,(90,170,2930,2370),[[[90,240],[1400,240],[2900,210],[2910,2330],[90,2330]]],s,mirror=True,feather=9,lift=.10)
def huy(b,s,poly=None):
    x0,y0,x1,y1=b;return part(548571,b,[poly or [[x0+4,y0+4],[x1-4,y0+4],[x1-4,y1-4],[x0+4,y1-4]]],s,feather=4)
W1=[[540,1500],[590,1330],[700,1120],[850,980],[912,958],[990,1012],[1000,968],[1062,985],[1130,1100],[1192,1290],[1180,1320],[960,1340],[930,1420],[1010,1500],[960,1570],[1080,1650],[1270,1625],[1275,1650],[1180,1690],[1100,1715],[960,1640],[930,1700],[1000,1770],[1000,1795],[560,1795]]
W2=[[1850,1420],[1880,1300],[2030,1180],[2130,1190],[2180,1300],[2160,1400],[2110,1430],[2120,1500],[2070,1600],[2290,1625],[2270,1650],[2130,1665],[2060,1655],[2040,1690],[2095,1742],[2160,1775],[2150,1800],[1860,1800]]
def w1(s):return part(545140,(520,900,1300,1810),[W1],s,feather=3)
def w2(s):return part(545140,(1830,1160,2320,1815),[W2],s,feather=3)
def band(w,h):
    a=load(557830,(60,3040,3370,3310)).astype(np.float32);hh,ww=a.shape[:2]
    M=np.float32([[1,0,0],[34/ww,1,0]]);a=cv2.warpAffine(a,M,(ww,hh))
    a=a[34:262];s=h/a.shape[0];a=cv2.resize(a,(round(ww*s),h),interpolation=cv2.INTER_AREA)
    a=np.concatenate([a,a[:,::-1]]*8,1)[:,:w];return a
def losses(C,spots,seed=5):
    """plaster breaks: ragged edge, bare mud plaster beneath, lit lip"""
    r=np.random.default_rng(seed);X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    def n(a):
        q=cv2.GaussianBlur(r.standard_normal((H,W)).astype(np.float32),(0,0),a);return q/q.std()
    e=n(22)*.30+n(8)*.16+n(3)*.07;d=np.full((H,W),9.,np.float32)
    for x,y,a,b in spots:d=np.minimum(d,np.hypot((X-x)/a,(Y-y)/b))
    fl=n(9)+n(26)*.6;v=np.clip((1-(d+e))*14,0,1);v=np.maximum(v,np.clip((fl-3.15)*9,0,1))
    mud=np.array([197,170,126],np.float32)+(n(2)*4+n(14)*7+n(.8)*4)[...,None]*np.array([1,1,.9])
    sh=np.clip(np.roll(np.roll(1-v,3,0),2,1)*v,0,1)[...,None]
    a=v[...,None];C[:]=C*(1-a)+mud*a;C[:]=C*(1-sh*.32)+np.array([110,82,50])*sh*.32
    li=np.clip(np.roll(v,2,0)*(1-v),0,1)[...,None]*.5;C[:]=C*(1-li)+np.array([250,240,218])*li
def crack(C,pts,seed):
    r=np.random.default_rng(seed);m=np.zeros((H,W),np.uint8);x,y=pts[0];P=[]
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        n=int(np.hypot(x1-x0,y1-y0)/7);dv=0
        for t in np.linspace(0,1,n,endpoint=False):
            dv=dv*.93+r.normal(0,1.5);P.append((x0+(x1-x0)*t,y0+(y1-y0)*t+dv))
    wd=1.5
    for p,q in zip(P,P[1:]):
        wd=np.clip(wd+r.normal(0,.5),1,4)
        if r.random()<.985:cv2.line(m,tuple(map(int,p)),tuple(map(int,q)),255,int(wd),cv2.LINE_AA)
    a=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),.6)[...,None]*.85;C[:]=C*(1-a)+np.array([243,231,207])*a
    sh=np.roll(a,1,0)*(1-a)*.3;C[:]=C*(1-sh)+np.array([140,108,72])*sh
MAN=[ # one marching soldier, traced from the Tjanuny troop
 [[1190,425],[1178,340],[1200,275],[1262,245],[1345,246],[1402,282],[1412,325],[1330,318],[1300,345],[1290,400],[1262,430],[1190,425]],
 [[1404,328],[1406,372],[1424,404],[1406,420],[1402,448],[1368,474],[1352,500],[1372,518],[1450,535],[1530,565],[1560,650],[1590,800],[1625,950],[1665,1060],[1700,1118],[1650,1142],[1592,1100],[1542,960],[1495,800],[1478,700]],
 [[1258,430],[1250,505],[1130,530],[1084,600],[1050,720],[1008,832],[1100,832],[1210,795],[1340,752],[1356,690],[1320,680],[1250,712],[1142,742],[1165,640]],
 [[1180,735],[1205,800],[1232,852]],[[1478,700],[1452,800],[1412,902]],
 [[1232,852],[1190,1000],[1130,1232],[1290,1165],[1400,1112],[1560,1205],[1490,1030],[1412,902],[1320,888],[1232,852]],
 [[1400,1112],[1370,1000],[1412,902]],
 [[1130,1232],[1080,1400],[1010,1560],[958,1640],[978,1682],[1015,1690],[1045,1640],[1066,1560],[1180,1380],[1290,1168]],
 [[1372,1130],[1440,1300],[1555,1560],[1612,1760],[1690,1806],[1800,1806],[1770,1776],[1700,1730],[1652,1600],[1602,1400],[1545,1198]],
 [[1330,376],[1352,362],[1384,372],[1352,384],[1330,376]],[[1322,352],[1352,342],[1390,350]]]
def curve(p,n=9):
    p=np.array(p,float);q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for i in range(1,len(q)-2):
        a,b,c,d=q[i-1:i+3]
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o.append(p[-1]);return np.array(o)
def sketch(M,ox,oy,s,seed):
    r=np.random.default_rng(seed);SS=4;L=np.zeros((H*SS//2,W*SS//2),np.uint8);k=SS//2
    for p in MAN:
        c=curve(p);
        for q in range(1 if len(p)<6 else 2):
            j=r.normal(0,3,2)*q;cv2.polylines(L,[np.round(((c+j)*s+[ox,oy])*k*16).astype(np.int32)],False,255 if q==0 else 90,3,cv2.LINE_AA,shift=4)
    M[:]=np.maximum(M,cv2.resize(L,(W,H),interpolation=cv2.INTER_AREA)/255.)
def cartouche(M,rows,cx,y,w,h,size,mirror=False):
    m=np.zeros((H,W),np.uint8);r=w//2
    def rr(o,v):
        x0,y0,x1,y1=cx-w//2+o,y+o,cx+w//2-o,y+h-o;q=max(4,r-o-6)
        cv2.rectangle(m,(x0,y0+q),(x1,y1-q),v,-1);cv2.rectangle(m,(x0+q,y0),(x1-q,y1),v,-1)
        for X in(x0+q,x1-q):
            for Y in(y0+q,y1-q):cv2.circle(m,(X,Y),q,v,-1,cv2.LINE_AA)
    rr(0,255);rr(5,0);cv2.rectangle(m,(cx-w//2-2,y+h),(cx+w//2+2,y+h+5),255,-1)
    M[:]=np.maximum(M,m/255.);column(M,rows,cx,y+16,size,w-12,mirror,6)
