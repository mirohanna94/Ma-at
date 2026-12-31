"""Makes the great wife's crown for the carved faces: the gold vulture with tall feathers that Nefertari wears in her tomb.

    python3 tools/real-faces/make_crown.py <folder> [face:mood:paint]

Writes <folder>/crown-vulture.webp, and one face wearing it as <face>-crowned.png. The crown is cut out of the Met's painted copy of the wall
(30.4.142, public domain) along a hand-traced outline, and its painted lines become grooves in the stone. No generative AI.
"""
import io,os,sys,urllib.request,cv2,numpy as np
from PIL import Image
sys.argv=sys.argv[:1]+(sys.argv[1:] or ['faces'])
import make_faces as faces
COPY='https://images.metmuseum.org/CRDImages/eg/original/DP167142.jpg'
CORNER=(380,60,980,1400) # where the crown is in the photograph; the outlines below count from its top left
FEATHERS=[[(103,745),(98,600),(92,400),(85,200),(84,110),(98,72),(140,54),(180,64),(207,90),(220,140),(230,212),(242,300),(262,745)],
 [(235,745),(240,300),(241,120),(255,82),(300,60),(340,68),(368,98),(382,150),(398,265),(413,369),(434,517),(452,660),(466,752)]]
RING=[(103,732),(280,738),(468,748),(466,764),(440,780),(422,836),(300,815),(200,800),(142,808),(131,768),(103,745)]
BIRD=[(142,806),(122,826),(71,793),(53,812),(37,858),(37,900),(53,935),(99,919),(128,952),(117,1020),(104,1075),(103,1140),(118,1205),
 (150,1250),(196,1278),(230,1289),(239,1260),(241,1205),(249,1140),(251,1075),(244,1050),(230,1011),(227,974),(247,945),(277,955),(302,934),(325,927),(371,923),
 (445,925),(456,921),(469,905),(471,880),(491,879),(524,884),(539,890),(541,877),(524,857),(487,847),(456,853),(448,890),(436,866),(419,833),(350,800),(280,790),(200,792)]
# Three points of the crown and where they sit on each face, on the 900-wide picture: the front of the brow, the ear, the back of the head.
SEAT=dict(wife=[(714,277),(434,268),(196,250)]);FROM=[(445,925),(238,945),(131,955)]
def photograph():
  kept=f'{faces.OUT}/photographs/crown.png'
  if not os.path.exists(kept):
    q=urllib.request.Request(COPY,headers={'User-Agent':'Mozilla/5.0'})
    Image.open(io.BytesIO(urllib.request.urlopen(q,timeout=60).read())).convert('RGB').crop(CORNER).save(kept)
  return cv2.cvtColor(cv2.imread(kept),cv2.COLOR_BGR2RGB).astype(np.float32)
def round_off(p):
  """The traced outline without the corners of the tracing."""
  p=np.array(p,np.float32);q=np.vstack([p[:1]*.5+p[1:2]*.5]+[p[[i%len(p)]]*.75+p[[(i+k)%len(p)]]*.25 for i in range(1,len(p)+1) for k in(-1,1)]);return q
def crown():
  """The crown as stone, painted: colours from the wall, light from the top left as on the faces."""
  im=photograph();h,w=im.shape[:2]
  m=np.max([faces.fill(p,(w,h),.9) for p in(np.array(FEATHERS[0],np.float32),np.array(FEATHERS[1],np.float32),np.array(RING,np.float32),round_off(BIRD))],0)
  grey=im.mean(-1);line=cv2.GaussianBlur(grey,(0,0),14)-cv2.GaussianBlur(grey,(0,0),1.1);groove=np.clip(line/38,0,1)*(m>.5)
  part=lambda p,s:np.sqrt(np.clip(cv2.GaussianBlur(faces.fill(np.array(p,np.float32),(w,h)),(0,0),s)*2-1,0,1))*s
  high=part(FEATHERS[0],9);high=np.maximum(high,part(FEATHERS[1],9));high=np.where(faces.fill(np.array(RING,np.float32),(w,h))>.5,5+part(RING,9),high);high=np.where(faces.fill(np.array(BIRD,np.float32),(w,h))>.5,6+part(BIRD,14),high)
  yy,xx=np.mgrid[0:h,0:w];high=np.maximum(high,np.where((xx-262)**2+(yy-655)**2<66**2,14,0))
  high=cv2.GaussianBlur(high-groove*3.2,(0,0),1.3);gy,gx=np.gradient(high);light=np.clip(1+(gx+gy)*.42,.42,1.65)
  r=np.random.default_rng(3);g=cv2.GaussianBlur(r.standard_normal((h,w)).astype(np.float32),(0,0),1.6);light*=1+g*.09
  gold=np.array([236,170,52],np.float32);red=np.array([178,62,38],np.float32)
  yy,xx=np.mgrid[0:h,0:w];isred=(faces.fill(np.array(RING,np.float32),(w,h))>.5)&(yy>751+(xx-280)*.04)&(faces.fill(np.array(BIRD,np.float32),(w,h))<.5);isred=cv2.GaussianBlur(isred.astype(np.float32),(0,0),2)[...,None]
  # her own gold leaf is ochre paint: keep its unevenness, and take the tone from the bands already on the faces
  base=gold*(1-isred)+red*isred;own=np.clip(cv2.GaussianBlur(grey,(0,0),7)/165,.8,1.15)[...,None]
  col=base*own*(1-groove[...,None]*.5)+np.array([92,34,16])*groove[...,None]*.5
  return np.dstack([np.clip(col*light[...,None],0,255),m*255])
def wear(name,mood,paint):
  look=(faces.PAINTS[int(paint)],*faces.LOOK[name][1:]);faces.F[name].pop('band',None)
  head=faces.make(name,mood,look).astype(np.float32);up=1010;head=cv2.copyMakeBorder(head,up,0,0,0,cv2.BORDER_CONSTANT,value=0);H,W=head.shape[:2]
  M=cv2.estimateAffinePartial2D(np.float32(FROM),np.float32(SEAT[name])+np.float32([0,up]))[0]
  c=crown();c[...,:3]*=c[...,3:]/255;c=cv2.warpAffine(c,M,(W,H),flags=cv2.INTER_AREA);a=c[...,3]/255
  bird=cv2.warpAffine(faces.fill(np.array(BIRD,np.float32),(600,1340)),M,(W,H))
  ha=head[...,3]/255
  # hair that would stand above the crown is under it
  top=np.argmax(bird>.5,0);top=np.where(bird.max(0)>.5,top,H);yy=np.arange(H)[:,None];xs=np.where(top<H)[0]
  back=np.arange(W)[None]<xs[0]+110;keep=np.where((yy<top[None])&~back&(top[None]<H),0,1).astype(np.float32);ha*=cv2.GaussianBlur(keep,(0,0),1)
  cast=np.clip(cv2.GaussianBlur(cv2.warpAffine(a,np.float32([[1,0,7],[0,1,10]]),(W,H)),(0,0),6)-a,0,1)
  rgb=head[...,:3]*(1-.55*cast[...,None]);inner=np.clip(1-cv2.GaussianBlur(cv2.warpAffine(a,np.float32([[1,0,6],[0,1,7]]),(W,H)),(0,0),4),0,1)*a*(1-ha)
  cc=c[...,:3]*(1-.6*inner[...,None]);oa=a+ha*(1-a);rgb=(cc+rgb*(ha*(1-a))[...,None])/np.maximum(oa,1e-3)[...,None]
  rim=np.clip(cv2.GaussianBlur(cv2.warpAffine(oa,np.float32([[1,0,4],[0,1,4]]),(W,H)),(0,0),1)-oa,0,1)*.6;fa=oa+rim*(1-oa)
  rgb=(rgb*oa[...,None]+np.array([255,240,207])*(rim*(1-oa))[...,None])/np.maximum(fa,1e-3)[...,None]
  return np.dstack([np.clip(rgb,0,255),fa*255]).astype(np.uint8)
if __name__=='__main__':
  os.makedirs(f'{faces.OUT}/photographs',exist_ok=True);name,mood,paint=(sys.argv[2] if len(sys.argv)>2 else 'wife:calm:0').split(':')
  for n in(name,'official','bearer'):faces.crop(n)
  Image.fromarray(crown().astype(np.uint8)).save(f'{faces.OUT}/crown-vulture.webp',quality=82)
  Image.fromarray(wear(name,mood,paint)).save(f'{faces.OUT}/{name}-crowned.png')
