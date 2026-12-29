"""Makes dialogue faces out of real Egyptian carvings.

    pip install numpy opencv-python-headless pillow
    python3 tools/real-faces/make_faces.py <folder> [face:mood ...]

The museum's photograph gives the shape, the light and the chisel marks. Outlines traced by hand (traces.py) say what is
skin, hair and cloth, and flat paint goes on top. A mood bends the real carving a little and paints the eye and brow again.
Ordinary image work only, no generative AI. Photographs are downloaded once, into <folder>/photographs.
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
 "C127172": "https://openaccess-cdn.clevelandart.org/1949.495/1949.495_full.tif"
}
def crop(name):
  f,turn,b=CROPS[name];kept=f'{OUT}/photographs/{name}.png'
  if not os.path.exists(kept):
    Image.MAX_IMAGE_PIXELS=None
    q=urllib.request.Request(PHOTO[f],headers={'User-Agent':'Mozilla/5.0'})
    im=Image.open(io.BytesIO(urllib.request.urlopen(q,timeout=100).read())).convert('RGB');im.thumbnail((3000,3000))
    im=ImageOps.mirror(im) if turn else im;w,h=im.size;im=im.crop([int(b[0]*w),int(b[1]*h),int(b[2]*w),int(b[3]*h)])
    s=1000/max(im.size);im.resize((round(im.width*s),round(im.height*s)),3).save(kept)
  return kept
N=900
hexc=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)
LOOK={ # skin, hair, cloth
'official':('#a8623a','#2a201b','#f0e6cf'),'oldman':('#a3643c','#c9c3b6','#efe4ca'),'stout':('#97562f','#2b201a','#efe4ca'),
'wife':('#c48f58','#241c1a','#f3ead3'),'cap':('#7d4526','#2a211d','#f0e6cf'),'nubian':('#5f3420','#33221a','#8a3a28')}
BANDS=['#2f8f86','#e9d9b0','#b5432b','#1f5fa8','#d2a62c']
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
def shade(name):
  """Light and shadow of the stone, evened out so the museum's lamp doesn't show."""
  im=cv2.imread(crop(name))
  if name in('oldman','stout'):im=cv2.fastNlMeansDenoisingColored(im,None,9 if name=='oldman' else 4,10,5,15)
  L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
  h,w=L.shape;m=np.ones_like(L)
  if name in F:m=fill(smooth(F[name]['skin']),(w,h))+fill(smooth(F[name]['hair']),(w,h));m=(m>.5).astype(np.float32)
  s=70;low=cv2.GaussianBlur(L*m,(0,0),s)/np.maximum(cv2.GaussianBlur(m,(0,0),s),.02)
  S=(L/np.maximum(low,.05));S=np.where(m>0,S,1)
  f=F.get(name,{})
  if 'mend' in f:a=cv2.GaussianBlur(fill(np.array(f['mend'],np.float32),(w,h)),(0,0),12);S=S*(1-a*.75)+a*.75
  if 'blank' in f:a=cv2.GaussianBlur(fill(np.array(f['blank'],np.float32),(w,h)),(0,0),22);S=S*(1-a)+a
  return S
def make(name,mood='calm',look=None):
  f=F[name];M=MOODS[mood];skin,hair,cloth=map(hexc,look or LOOK[name]);S=shade(name);pad=120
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
  me=f['place'];col=np.zeros((N,N,3),np.float32);sh=np.ones((N,N),np.float32);al=np.zeros((N,N),np.float32)
  def over(mask,colour=None,shading=None,strength=1):
    nonlocal col,sh,al
    m=mask*strength
    if colour is not None:
      col=col*(1-m[...,None])+colour*m[...,None]
    if shading is not None:sh=sh*(1-m)+shading*m
    return m
  own=put(S,me,pad);poly=lambda p,mv=True:fill(A(me,move(smooth(p)) if mv else smooth(p)),(N,N))
  def collar(pl,outer,inner,Sx):
    o,i=curve(outer),curve(inner);t=np.linspace(0,1,60)
    r=lambda c:np.stack([np.interp(t,np.linspace(0,1,len(c)),c[:,k]) for k in (0,1)],1);o,i=r(o),r(i)
    if np.linalg.norm(o[0]-i[0])>np.linalg.norm(o[0]-i[-1]):i=i[::-1]
    edges=[0,.2,.38,.56,.76,1]
    for k in range(5):
      a,b=i+(o-i)*edges[k],i+(o-i)*edges[k+1];m=fill(A(pl,np.vstack([a,b[::-1]])),(N,N),.6);over(m,hexc(BANDS[::-1][k]),Sx);al[:]=np.maximum(al,m)
      for c in(a,b):
        l=np.zeros((N,N),np.uint8);cv2.polylines(l,[np.round(A(pl,c)*16).astype(np.int32)],False,255,3,cv2.LINE_AA,4);over(l/255.,hexc('#3a2416'),None,.55)
  if 'bust' in f:
    bs=put(shade('bearer'),f['bust'],0);m=fill(A(f['bust'],smooth(BUST)),(N,N));al=np.maximum(al,m);over(m,skin,bs)
    robe=np.array([p for p in BUST if p[1]>515],np.float32);
    if name=='nubian':over(fill(A(f['bust'],smooth(robe)),(N,N)),cloth,bs)
  m=poly(f['skin']);al=np.maximum(al,m);over(m,skin,own)
  if 'linen' in f:
    lm=poly(f['linen'],False)*m;over(lm,cloth,1+(own-1)*.7)
    l=np.zeros((N,N),np.uint8);cv2.polylines(l,[np.round(A(me,smooth(f['linen']))*16).astype(np.int32)],True,255,5,cv2.LINE_AA,4);over(cv2.GaussianBlur(l,(0,0),1)/255.*m,hexc('#4a2c1a'),None,.7)
  for k,p in enumerate(f['lips']):over(poly(p),skin*np.array([.84,.66,.62]),None,.6 if skin.mean()>90 else .3)
  if 'collar' in f:collar(me,*f['collar'],own)
  if 'collar_at' in f:
    cs=put(shade('official'),f['collar_at'],0);collar(f['collar_at'],*F['official']['collar'],cs)
  h=poly(f['hair']);al=np.maximum(al,h);e=np.clip(cv2.GaussianBlur(h,(0,0),5)*2,0,1)*(1-h);sh=sh*(1-.4*e*m);over(h,hair,own)
  if 'ear' in f:over(poly(f['ear']),skin,own)
  if 'band' in f:
    c=curve(f['band']);b=c+np.array([0,-19]);e=c+np.array([0,19]);m=fill(A(me,np.vstack([b,e[::-1]])),(N,N))*al;over(m,hexc('#c99b2b'),1+(own-1)*.1)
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
  line(curve(move(f['brow'])),1.6,4.6,3,hexc('#b9b2a5') if name=='oldman' else ink,.95)
  ml_=curve(move([mc,(mc+mf)/2+(0,0),mf]));
  if M['j']:
    g_=M['j']*ml*.42;op=np.vstack([curve(move([mc,(mc+mf)/2,mf]))]);lo=op.copy();tt=np.linspace(0,1,len(op));lo[:,1]+=g_*np.sin(np.pi*np.minimum(tt*.62,1));over(fill(me2(np.vstack([op,lo[::-1]])),(N,N))*np.maximum(poly(f['skin']),0),hexc('#3d140e'),1)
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
def job(j):
  cv2.imwrite(f'{OUT}/{j[0]}-{j[1]}.png',cv2.cvtColor(make(*j),cv2.COLOR_RGBA2BGRA))
if __name__=='__main__':
  os.makedirs(f'{OUT}/photographs',exist_ok=True)
  for n in CROPS:crop(n)
  with ProcessPoolExecutor(4) as x:list(x.map(job,[tuple(a.split(':')) for a in sys.argv[2:]] or [(n,m) for n in F for m in MOODS]))
