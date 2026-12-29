"""Makes dialogue faces out of real Egyptian carvings.

    pip install numpy opencv-python-headless pillow
    python3 tools/real-faces/make_faces.py <folder> [face:mood:paint ...]

The museum's photograph gives the shape, the light and the chisel marks. Outlines traced by hand (traces.py) say what is
skin, hair and cloth, and flat paint goes on top. A mood bends the real carving a little and paints the eye and brow again.
A paint is one of
the five in PAINTS, from 0, the lightest. Ordinary image work only, no generative AI. Photographs are downloaded once, into <folder>/photographs.
"""
import io,os,sys,urllib.request,cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageOps
from traces import F,CROPS,BUST
OUT=sys.argv[1] if len(sys.argv)>1 else 'faces'
PHOTO={
 "C128296": "https://openaccess-cdn.clevelandart.org/1951.285/1951.285_full.tif",
 "M549504": "https://images.metmuseum.org/CRDImages/eg/original/22.2.6_01.jpg",
 "M550155": "https://images.metmuseum.org/CRDImages/eg/original/1997.137.2_01.jpg",
 "C94118": "https://openaccess-cdn.clevelandart.org/1914.666.a/1914.666.a_full.tif",
 "M545917": "https://images.metmuseum.org/CRDImages/eg/original/66.99.48.jpg",
 "M544681": "https://images.metmuseum.org/CRDImages/eg/original/DP234729.jpg",
 "C127172": "https://openaccess-cdn.clevelandart.org/1949.495/1949.495_full.tif",
 "M566836": "https://images.metmuseum.org/CRDImages/eg/original/DP226021.jpg",
 "M551285": "https://images.metmuseum.org/CRDImages/eg/original/DP243478.jpg",
 "M561161": "https://images.metmuseum.org/CRDImages/eg/original/66.99.137.jpg",
 "M548466": "https://images.metmuseum.org/CRDImages/eg/original/LC-36_3_239_EGDP024963.jpg",
 "C127173": "https://openaccess-cdn.clevelandart.org/1949.496/1949.496_print.jpg",
 "M548465": "https://images.metmuseum.org/CRDImages/eg/original/LC-08_202_44_EGDP038316.jpg",
 "M544755": "https://images.metmuseum.org/CRDImages/eg/original/DP160302.jpg",
 "M555638": "https://images.metmuseum.org/CRDImages/eg/original/DP-16460-001.jpg",
 "M551360": "https://images.metmuseum.org/CRDImages/eg/original/DP243433.jpg",
 "M551316": "https://images.metmuseum.org/CRDImages/eg/original/DP243430.jpg",
 "M544005": "https://images.metmuseum.org/CRDImages/eg/original/DP352181.jpg",
 "M549363": "https://images.metmuseum.org/CRDImages/eg/original/LC-55_144_5_EGDP035842.jpg",
 "M545909": "https://images.metmuseum.org/CRDImages/eg/original/66.99.40_EGDP020839.jpg",
 "C128297": "https://openaccess-cdn.clevelandart.org/1951.286/1951.286_print.jpg",
 "M546032": "https://images.metmuseum.org/CRDImages/eg/original/dp165254xx.jpg",
 "M550439": "https://images.metmuseum.org/CRDImages/eg/original/1997.137.4_01.jpg",
 "M544009": "https://images.metmuseum.org/CRDImages/eg/original/DP322062.jpg",
 "M565093": "https://images.metmuseum.org/CRDImages/eg/original/DP234726.jpg",
 "C127171": "https://openaccess-cdn.clevelandart.org/1949.494/1949.494_full.tif",
 "C127174": "https://openaccess-cdn.clevelandart.org/1949.497/1949.497_full.tif",
 "C135658": "https://openaccess-cdn.clevelandart.org/1959.188/1959.188_full.tif",
 "C148794": "https://openaccess-cdn.clevelandart.org/1976.4/1976.4_full.tif",
 "M550756": "https://images.metmuseum.org/CRDImages/eg/original/DP-14816-019.jpg",
 "C138686": "https://openaccess-cdn.clevelandart.org/1963.100/1963.100_full.tif",
 "C94124": "https://openaccess-cdn.clevelandart.org/1914.670/1914.670_full.tif",
 "C101366": "https://openaccess-cdn.clevelandart.org/1920.1979/1920.1979_full.tif",
 "M555634": "https://images.metmuseum.org/CRDImages/eg/original/09.180.42_EGDP018685.jpg",
 "M545509": "https://images.metmuseum.org/CRDImages/eg/original/26.3.354cc_3152.jpg",
 "C127170": "https://openaccess-cdn.clevelandart.org/1949.493/1949.493_print.jpg",
 "C128298": "https://openaccess-cdn.clevelandart.org/1951.287/1951.287_print.jpg"
}
def crop(name):
  f,turn,b=CROPS[name];kept=f'{OUT}/photographs/{name}.png'
  if not os.path.exists(kept):
    Image.MAX_IMAGE_PIXELS=None
    q=urllib.request.Request(PHOTO[f],headers={'User-Agent':'Mozilla/5.0'})
    im=Image.open(io.BytesIO(urllib.request.urlopen(q,timeout=100).read())).convert('RGB');im.thumbnail((6000,6000))
    im=ImageOps.mirror(im) if turn else im;w,h=im.size;im=im.crop([int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)])
    s=1000/max(im.size);im.resize((round(im.width*s),round(im.height*s)),3).save(kept)
  return kept
N=900
hexc=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)
LOOK={ # skin, hair, cloth
'official':('#a8623a','#2a201b','#f0e6cf'),'oldman':('#a3643c','#c9c3b6','#efe4ca'),'stout':('#97562f','#2b201a','#efe4ca'),
'wife':('#c48f58','#241c1a','#f3ead3'),'cap':('#7d4526','#2a211d','#f0e6cf'),'nubian':('#5f3420','#33221a','#8a3a28')}
# Extras: collar colours (None: no collar), how wide the collar is, clothes on the shoulders, headdress and band colours
STYLE=dict(palm=dict(cloth=1),plaits=dict(cap='#b98a3a',cloth=1),smooth=dict(wide=.5),kneeling=dict(wide=.62,cloth=1),basket=dict(collar=0,cloth=1),goddess=dict(band='#b5432b',cloth=1),tall=dict(wide=.7),
queen=dict(cloth=1),child=dict(collar=0),chubby=dict(wide=.24,only=['#d2a62c']),longskull=dict(cloth=1),mesu=dict(wide=.6),saite=dict(collar=0),farmer=dict(collar=0),lotusman=dict(collar=0),nubianwig=dict(only=['#d2a62c','#1f7f74'],wide=.45),
capped=dict(collar=0,cloth=1),doctor=dict(cloth=1),son=dict(wide=.8),dark=dict(cloth=1,wide=.6),king=dict(only=['#d2a62c','#b5432b','#d2a62c','#1f7f74','#d2a62c']),veil=dict(collar=0,cloth=1),broken=dict(collar=0),flowers=dict(cloth=1,only=['#1f7f74','#d2a62c','#1f7f74'],wide=.55),ladies=dict(cloth=1,cap='#2c7a72',only=['#d2a62c','#b5432b','#d2a62c']),scribe=dict(wide=.6),crossed=dict(only=['#d2a62c','#e9d9b0','#5f9fb5','#5f9fb5','#5f9fb5']))
LOOK.update(palm=('#b98048','#221a18','#f0e6cf'),plaits=('#c99a63','#231b19','#f3ead3'),smooth=('#8a5230','#2a201b','#efe4ca'),kneeling=('#a96d3e','#251c19','#efe4ca'),basket=('#7a4527','#1f1816','#e6d8b8'),goddess=('#bd8650','#241b18','#f3ead3'),
tall=('#5a3522','#1d1614','#f0e6cf'),queen=('#94592f','#c9a14a','#f3ead3'),child=('#b67a45','#221917','#f0e6cf'),chubby=('#6d3f27','#2a201b','#f0e6cf'),gatekeeper=('#a5663a','#7d4d2f','#f0e6cf'),hatiay=('#8b5230','#2a201b','#efe4ca'),
longskull=('#a8683c','#2b211d','#f0e6cf'),lector=('#6b3e27','#1f1816','#f2ead6'),mesu=('#9a5a32','#241b18','#efe4ca'),saite=('#a3613a','#2a201b','#efe4ca'),crossed=('#a4522f','#1d1a1c','#f0e6cf'),farmer=('#7d4727','#201816','#efe4ca'),
scribe=('#b5683f','#26262b','#efe4ca'),gooseman=('#8f5530','#231a17','#f0e6cf'),lotusman=('#5b3421','#1c1513','#efe4ca'),nubianwig=('#4c2b1d','#1a1311','#f0e6cf'),painted=('#a4552f','#27304a','#f0e6cf'),capped=('#9c4f2c','#cfc6b4','#efe4ca'),
doctor=('#9b5a34','#2a1f1a','#f3ead3'),son=('#b0713f','#2a1e18','#efe4ca'),dark=('#3f251b','#17110f','#e8dcc0'),king=('#8f5631','#211917','#f0e6cf'),veil=('#7b492c','#e9dcc0','#e9dcc0'),broken=('#b06237','#3b3230','#efe4ca'),flowers=('#6a3e27','#1e1715','#f0e6cf'),ladies=('#b57543','#211917','#f3ead3'),bowing=('#4a2b1e','#181110','#efe4ca'),third=('#a86b41','#251b18','#efe4ca'))
BANDS=['#2f8f86','#e9d9b0','#b5432b','#1f5fa8','#d2a62c']
OLD=('official','oldman','stout','wife','cap','nubian')
MOODS=dict( # brow: back,front lift; open; look; corner lift; jaw drop; tilt; lower lid
calm=dict(b=(0,0),o=1,p=0,m=0,j=0,r=0,d=0),pleased=dict(b=(.10,.08),o=.78,p=0,m=.42,j=0,r=-2,d=0),
angry=dict(b=(.26,-.44),o=.72,p=.06,m=-.5,j=0,r=3,d=0),afraid=dict(b=(.10,.50),o=1.45,p=.14,m=-.25,j=.5,r=-4,d=0),
hurt=dict(b=(-.26,.46),o=.6,p=-.08,m=-.62,j=0,r=6,d=.10))
def smooth(p,n=10):
  p=np.array(p,np.float32);q=[]
  for i in range(len(p)):
    a,b,c,d=p[i-1],p[i],p[(i+1)%len(p)],p[(i+2)%len(p)]
    for t in np.arange(n)/n:q.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
  return np.array(q)
def curve(p,n=16):
  p=np.array(p,np.float32);e=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);q=[]
  for i in range(1,len(e)-2):
    a,b,c,d=e[i-1:i+3]
    for t in np.arange(n)/n:q.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
  return np.array(q+[p[-1]])
def fill(p,size,soft=.8):
  m=np.zeros((size[1],size[0]),np.uint8);cv2.fillPoly(m,[np.round(p*16).astype(np.int32)],255,cv2.LINE_AA,4)
  return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)/255
def whole(m):
  """The same shape with the holes inside it filled."""
  b=cv2.copyMakeBorder((m>.5).astype(np.uint8),2,2,2,2,cv2.BORDER_CONSTANT,value=0);o=b.copy();cv2.floodFill(o,None,(0,0),1);return ((b==1)|(o==0))[2:-2,2:-2]
def shade(name):
  """Light and shadow of the stone, evened out so the museum's lamp doesn't show."""
  im=cv2.imread(crop(name))
  if name in('oldman','stout'):im=cv2.fastNlMeansDenoisingColored(im,None,9 if name=='oldman' else 4,10,5,15)
  L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
  h,w=L.shape;m=np.ones_like(L)
  if F.get(name,{}).get('soft'):L=cv2.bilateralFilter(cv2.GaussianBlur(L,(0,0),1.1),0,.09,F[name]['soft'])
  if name in F and name in OLD:m=fill(smooth(F[name]['skin']),(w,h))+fill(smooth(F[name]['hair']),(w,h));m=(m>.5).astype(np.float32)
  elif name in F:  # hair and skin evened out apart from each other
    hm=sum((fill(smooth(F[name][k]),(w,h)) for k in('hair','hair2','cap') if k in F[name]),np.zeros((h,w),np.float32))>.5;sk=fill(smooth(F[name]['skin']),(w,h))+hm;sk=whole(sk+(fill(smooth(F[name]['ear']),(w,h)) if 'ear' in F[name] else 0))&~hm;S=np.ones_like(L)
    for q in(hm,sk):
      q=q.astype(np.float32);low=cv2.GaussianBlur(L*q,(0,0),55)/np.maximum(cv2.GaussianBlur(q,(0,0),55),.02);S=np.where(q>0,L/np.maximum(low,.05),S)
    m=None
  if m is not None:
   s=70;low=cv2.GaussianBlur(L*m,(0,0),s)/np.maximum(cv2.GaussianBlur(m,(0,0),s),.02)
   S=(L/np.maximum(low,.05));S=np.where(m>0,S,1)
  f=F.get(name,{})
  for k in('mend','mend2'):
    if k in f:a=cv2.GaussianBlur(fill(np.array(f[k],np.float32),(w,h)),(0,0),12);S=S*(1-a*.75)+a*.75
  if 'blank' in f:a=cv2.GaussianBlur(fill(np.array(f['blank'],np.float32),(w,h)),(0,0),22);S=S*(1-a)+a
  return S
def mended(S):
  a=cv2.GaussianBlur(fill(np.array([(320,560),(420,560),(440,760),(340,760)],np.float32),S.shape[::-1])+fill(np.array([(660,600),(800,600),(800,740),(660,740)],np.float32),S.shape[::-1]),(0,0),12);return S*(1-a*.8)+a*.8
def make(name,mood='calm',look=None):
  f=F[name];Z=STYLE.get(name,{});M=dict(MOODS[mood],**(dict(b=(.34,-.62),o=.66) if name=='nubian' and mood=='angry' else {}));skin,hair,cloth=map(hexc,look or LOOK[name]);S=shade(name);pad=120
  S=cv2.copyMakeBorder(S,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=1);H,W=S.shape
  if name=='wife':  # the top of her wig is broken off: carry the same curls on over the crown
    yy,xx=np.mgrid[0:H,0:W];x=xx-pad;y=yy-pad;edge=np.interp(x,[240,280,480,600,770],[60,62,122,152,160])
    px=250+np.abs((x-250)%460-230);py=150+np.abs((y+400)%560-280)
    T=cv2.remap(S.astype(np.float32),(px+pad).astype(np.float32),(py+pad).astype(np.float32),1);a=cv2.GaussianBlur((y<edge).astype(np.float32),(0,0),3)
    S=S*(1-a)+T*a
  B,E=np.array(f['eye'][0],np.float32),np.array(f['eye'][1],np.float32);hu,hd=f['eye'][2:];ln=np.linalg.norm(E-B)
  mc,mf=map(lambda q:np.array(q,np.float32),f['mouth']);ml=np.linalg.norm(mf-mc);bw=np.array(f['brow'],np.float32);u=ln*.9
  # Bending: (where, how far, how wide)
  pull=[(bw[0]+(bw[1]-bw[0])*.4,(0,-M['b'][0]*u*.6),u*.32),(bw[-2],(-max(0,-M['b'][1])*u*.1,-M['b'][1]*u*.6),u*.30),
        (mc,(-abs(max(0,M['m']))*ml*.22,-M['m']*ml*.62),ml*.36)]
  if M['j']:pull.append(((mc+mf)/2+(0,ml*.55),(-ml*.06,M['j']*ml*.55),ml*.55))
  if M['m']>0:pull.append((mc+(-ml*.55,-ml*.75),(0,-ml*.16),ml*.5))
  def move(p):
    p=np.array(p,np.float32);o=p.copy()
    for c,d,s in pull:
      g=np.exp(-((p-np.array(c,np.float32))**2).sum(-1)/(2*s*s));o=o+g[...,None]*np.array(d,np.float32)
    return o
  yy,xx=np.mgrid[0:H,0:W].astype(np.float32);g=np.stack([xx-pad,yy-pad],-1);src=g.copy()
  for _ in range(4):src=g-(move(src)-src)
  S=cv2.remap(S.astype(np.float32),src[...,0]+pad,src[...,1]+pad,1,borderValue=1)
  def A(pl,p,tilt=True):
    s,c,o=pl;q=(np.array(p,np.float32)-c)*s+o
    if tilt and M['r']:
      t=np.radians(M['r']*.7);k=np.array((400,860));q=(q-k)@np.array([[np.cos(t),np.sin(t)],[-np.sin(t),np.cos(t)]])+k
    return q.astype(np.float32)
  def put(Sx,pl,pd):
    tri=np.float32([[0,0],[500,0],[0,500]]);m=cv2.getAffineTransform(tri+pd,A(pl,tri));return cv2.warpAffine(Sx.astype(np.float32),m,(N,N),flags=cv2.INTER_AREA,borderValue=1)
  within=1;me=f['place'];col=np.zeros((N,N,3),np.float32);sh=np.ones((N,N),np.float32);al=np.zeros((N,N),np.float32)
  def over(mask,colour=None,shading=None,strength=1):
    nonlocal col,sh,al
    m=mask*strength
    if colour is not None:
      col=col*(1-m[...,None])+colour*m[...,None]
    if shading is not None:sh=sh*(1-m)+shading*m
    return m
  own=put(S,me,pad);poly=lambda p,mv=True:fill(A(me,move(smooth(p)) if mv else smooth(p)),(N,N))
  def collar(pl,outer,inner,Sx):
    o,i=curve(outer),curve(inner);bands=Z.get('only',BANDS);wide=Z.get('wide',1);t=np.linspace(0,1,60)
    r=lambda c:np.stack([np.interp(t,np.linspace(0,1,len(c)),c[:,k]) for k in (0,1)],1);o,i=r(o),r(i)
    if np.linalg.norm(o[0]-i[0])>np.linalg.norm(o[0]-i[-1]):i=i[::-1]
    edges=np.linspace(0,wide,len(bands)+1) if Z else [0,.2,.38,.56,.76,1]
    for k in range(len(bands)):
      a,b=i+(o-i)*edges[k],i+(o-i)*edges[k+1];m=fill(A(pl,np.vstack([a,b[::-1]])),(N,N),.6)*within;over(m,hexc(bands[::-1][k]),Sx);al[:]=np.maximum(al,m)
      for c in(a,b):
        l=np.zeros((N,N),np.uint8);cv2.polylines(l,[np.round(A(pl,c)*16).astype(np.int32)],False,255,3,cv2.LINE_AA,4);over(l/255.*within,hexc('#3a2416'),None,.55)
  if 'bust' in f:
    bs=shade('bearer');bs=bs if name in OLD else mended(bs);bs=put(bs,f['bust'],0);m=fill(A(f['bust'],smooth(BUST)),(N,N));al=np.maximum(al,m);over(m,skin,bs)
    robe=np.array([p for p in BUST if p[1]>515],np.float32);
    if name=='nubian' or Z.get('cloth'):over(fill(A(f['bust'],smooth(robe)),(N,N)),cloth,bs)
  m=poly(f['skin'])
  if name not in OLD:
    u=sum(poly(f[k]) for k in('skin','hair','hair2','cap','ear') if k in f);m=np.maximum(m,cv2.GaussianBlur((whole(u)&(sum(poly(f[k]) for k in('hair','hair2','cap') if k in f)+np.zeros((N,N))<.9)).astype(np.float32),(0,0),.8))
    if 'bust' in f:  # the neck runs down into the borrowed shoulders
      yy_,xx_=np.mgrid[0:N,0:N].astype(np.float32)
      if Z.get('cloth'):q=fill(np.stack([(404 if Z.get('collar',1) else 395)+(140 if Z.get('collar',1) else 100)*np.cos(np.linspace(0,6.28,80)),668+92*np.sin(np.linspace(0,6.28,80))],1).astype(np.float32),(N,N));m=m*np.where(yy_>690,np.maximum(q,1-(yy_-690)/8).clip(0,1),1);q=q*fill(A(f['bust'],smooth(BUST)),(N,N));over(q,skin,bs)
      m=m*np.clip((760-yy_)/50,0,1)
  al=np.maximum(al,m);over(m,skin,own)
  if 'linen' in f:
    lm=poly(f['linen'],False)*m;over(lm,cloth,1+(own-1)*.7)
    l=np.zeros((N,N),np.uint8);cv2.polylines(l,[np.round(A(me,smooth(f['linen']))*16).astype(np.int32)],True,255,5,cv2.LINE_AA,4);over(cv2.GaussianBlur(l,(0,0),1)/255.*m,hexc('#4a2c1a'),None,.7)
  for k,p in enumerate(f['lips']):over(poly(p),skin*np.array([.84,.66,.62]),None,.6 if skin.mean()>90 else .3)
  if 'collar' in f:collar(me,*f['collar'],own)
  if 'collar_at' in f and Z.get('collar',1):
    cs=put(shade('official'),f['collar_at'],0);within=1 if name in OLD else fill(A(f['bust'],smooth(BUST)),(N,N));collar(f['collar_at'],*F['official']['collar'],cs)
  if 'collar_at' in f:  # the head stands in front of the collar
    jaw=np.array(f['skin'],np.float32);
  for part in('hair2','cap','hair'):
    if part in f:h=poly(f[part]);al=np.maximum(al,h);e=np.clip(cv2.GaussianBlur(h,(0,0),5)*2,0,1)*(1-h);sh=sh*(1-.4*e*m);over(h,hexc(Z['cap']) if part=='cap' else hair,own)
  if 'ear' in f:over(poly(f['ear']),skin,own)
  if 'gold' in f:over(poly(f['gold']),hexc('#d2a02c'),own)
  if 'band' in f:
    c=curve(f['band']);b=c+np.array([0,-19]);e=c+np.array([0,19]);m=fill(A(me,np.vstack([b,e[::-1]])),(N,N))*al;over(m,hexc(Z.get('band','#c99b2b')),1+(own-1)*.1)
    for k,w,co in((b,4,'#3a2416'),(e,4,'#3a2416'),(b+(0,8),2,'#8c6a1c'),(e-(0,8),2,'#8c6a1c')):
      l=np.zeros((N,N),np.uint8);cv2.polylines(l,[np.round(A(me,k)*16).astype(np.int32)],False,255,w,cv2.LINE_AA,4);over(l/255.*al,hexc(co),None,.8)
  # eye and brow are paint, as on the real walls
  d=(E-B)/ln;nrm=np.array([d[1],-d[0]]);nrm=nrm if nrm[1]<0 else -nrm
  up,dn=hu*M['o'],hd*(M['o']*.6+.4)*(1.25 if mood=='afraid' else 1)
  T=np.linspace(0,1,30)[:,None]
  arch=lambda h,k:B+(E-B)*T+nrm*h*(np.sin(np.pi*T**k)**.85)
  top,bot=arch(up,.85),arch(-dn,1.05);eye=np.vstack([top,bot[::-1]]);me2=lambda p:A(me,p)
  sc=me[0];em=fill(me2(eye),(N,N),.7);over(em,hexc('#f4ecd8'),1+(own-1)*.12)
  c=B+(E-B)*(.52+M['p'])+nrm*(up-dn)*.5-nrm*M['d']*ln*.35;rad=max((hu+hd)*.56,1)*sc;im=np.zeros((N,N),np.uint8);q=me2(c)
  cv2.circle(im,tuple(int(v*16) for v in q),int(rad*16),255,-1,cv2.LINE_AA,4);over(im/255.*em,hexc('#1a100c'))
  def line(p,w0,w1,w2,colour,strength=1):
    p=me2(p);t=np.linspace(0,1,len(p));w=np.interp(t,[0,.5,1],[w0,w1,w2])*sc*ln/100
    dd=np.gradient(p,axis=0);dd/=np.maximum(np.linalg.norm(dd,axis=1,keepdims=True),1e-4);k=np.stack([-dd[:,1],dd[:,0]],1)
    m=fill(np.vstack([p+k*w[:,None],(p-k*w[:,None])[::-1]]),(N,N),.8);over(m,colour,1+(own-1)*.5,strength)
  ink=hexc('#19100c');tail=np.array(f['tail'],np.float32)
  line(curve([tail,(tail+B)/2+(0,-1),B+(0,-1)]),2.2,3.4,3.6,ink);line(top,3.4,3.8,2.4,ink);line(bot,2.6,2.2,2,ink)
  if skin.mean()<75:  # on dark skin a brow only shows against a lit ridge
    g=me2(curve(move(f['brow'])));k=nrm*ln*sc;lit=cv2.GaussianBlur(fill(np.vstack([g+k*.13,(g-k*.13)[::-1]]).astype(np.float32),(N,N)),(0,0),ln*sc*.035)
    over(lit,skin*1.12+6,np.full((N,N),1.5 if mood=='angry' else 1.3,np.float32),.85)
  line(curve(move(f['brow'])),1.6,5.4 if skin.mean()<75 else 4.6,3,hexc('#b9b2a5') if name=='oldman' else ink,.95)
  ml_=curve(move([mc,(mc+mf)/2+(0,0),mf]));
  if M['j']:
    g_=M['j']*ml*.42;op=np.vstack([curve(move([mc,(mc+mf)/2,mf]))+0*1]);lo=op.copy();tt=np.linspace(0,1,len(op));lo[:,1]+=g_*np.sin(np.pi*np.minimum(tt*.62,1));over(fill(me2(np.vstack([op,lo[::-1]])),(N,N))*np.maximum(poly(f['skin']),0),hexc('#3d140e'),1)
  line(ml_,1.6,1.7,1.2,hexc('#2a120c'),.85)
  # paint takes the light of the stone; a little is worn off
  s=np.clip(sh,.25,1.9);s=np.where(s<1,s**1.2,1+(s-1)*.6);dark=(col.mean(-1)<70)[...,None]
  grey=col.mean(-1,keepdims=True);col=grey+(col-grey)*.84
  out=col*s[...,None]+np.where(dark,np.clip(s-1,0,1)[...,None]*np.array([70,56,44]),0)
  r=np.random.default_rng(7);n=cv2.GaussianBlur(r.standard_normal((N,N)).astype(np.float32),(0,0),1.1)*1.6;n+=cv2.GaussianBlur(r.standard_normal((N,N)).astype(np.float32),(0,0),14)*14*.5
  out=out*(1+n[...,None]*.028)
  # cut into the wall: shadow inside the top left edge, a lit rim at the bottom right
  sft=lambda a,dx,dy,b:cv2.GaussianBlur(cv2.warpAffine(a,np.float32([[1,0,dx],[0,1,dy]]),(N,N),borderMode=cv2.BORDER_REPLICATE),(0,0),b)
  o=np.clip((1-sft(al,9,11,5)),0,1)*al;out=out*(1-.72*o[...,None])+np.array([28,11,3])*.72*o[...,None]
  rim=np.clip(sft(al,4,4,1)-al,0,1)*.7;a=al+rim*(1-al);rgb=(out*al[...,None]+np.array([255,240,207])*(rim*(1-al))[...,None])/np.maximum(a,1e-3)[...,None]
  return np.dstack([np.clip(rgb,0,255),a*255]).astype(np.uint8)
PAINTS=['#cf9f68','#b0713f','#8f5630','#6b3f28','#482a1d']
def paints(n):
  """The three paints a face comes in: the nearest to its own look, and two others."""
  m=lambda h:hexc(h).mean();own=LOOK[n][0];k=min(range(5),key=lambda i:abs(m(PAINTS[i])-m(own)))
  return sorted({k,(k+2)%5 if k<3 else k-2,(k+3)%5 if k<2 else k-1 if k in(2,3) else 1})
def job(j):
  n,mood,t=j;_,hair,cloth=LOOK[n];new=PAINTS[int(t)]
  if n=='gatekeeper':hair='#%02x%02x%02x'%tuple(int(v*.76) for v in hexc(new))  # a shaved head
  im=cv2.cvtColor(cv2.resize(make(n,mood,(new,hair,cloth)),(440,440),interpolation=cv2.INTER_AREA),cv2.COLOR_RGBA2BGRA)
  cv2.imwrite(f'{OUT}/{n}-{mood}-{t}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,78])
if __name__=='__main__':
  os.makedirs(f'{OUT}/photographs',exist_ok=True);J=[tuple(a.split(':')) for a in sys.argv[2:]] or [(n,m,t) for n in F for m in MOODS for t in paints(n)]
  for n in {j[0] for j in J}|{'official','bearer'}:crop(n)
  with ProcessPoolExecutor(4) as x:list(x.map(job,J,chunksize=5))
