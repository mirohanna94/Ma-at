"""Cuts the people of the court menu, and the village woman and the baskets of the hungry year, into the game's stone, for public/court/. No generative AI.

    pip install numpy scipy opencv-python-headless pillow
    python3 tools/carve-walls/court_figures.py <folder for the museum pictures> <NotoSansEgyptianHieroglyphs-Regular.ttf>

Each figure is lit like the walls in carve.py, but saved without the stone behind it, so that it can stand on any part of
the wall. "bare" is the same figure with its paint gone, for somebody who can't be seen again this season.
"""
import os,re,sys,unicodedata,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
import make_walls
from court_outlines import WHERE,OUTLINE,HOLES,KEEP,GROW,MEND,TURN,TALL,PAINT,LINES,CALM
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/court')
H=700
FULL=420 # how tall a standing figure is saved, in pixels
# Real titles, in Gardiner's sign numbers: first servant of the god, overseer of the army, mayor, king's wife, vizier,
# physician, eyes of the king, scribe, trader, king's son, king's daughter.
TITLES={
'priest':'R8 U36','general':'G17 D21 A12','governor':'F4 D36','queen':'M23 X1 N41 X1','vizier':'G47 X1 Z4',
'doctor':'T11 W24 A1','eyes':'D4 D4 M23 X1','scribe':'Y3 A1','trader':'N37 G43 M17 M17 X1 Z4',
'son':'M23 X1 G39','daughter':'M23 X1 G39 X1',
}
def sign(code):
  letter,number=re.match(r'([A-Z]+)(\d+)',code).groups()
  return unicodedata.lookup(f'EGYPTIAN HIEROGLYPH {letter}{int(number):03d}')
def cut(n,folder):
  i,b=WHERE[n];im=cv2.imread(make_walls.fetch(i,folder))
  h=b[3]-b[1];g=round(.02*h)
  im=cv2.copyMakeBorder(im,g,g,g,g,cv2.BORDER_REPLICATE)[b[1]:b[3]+2*g,b[0]:b[2]+2*g]
  s=H/h;im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC);o=g*s;q=H/1000
  sz=im.shape[:2]
  def sh(ps):
    m=np.zeros(sz,np.uint8)
    for p in ps:cv2.fillPoly(m,[np.int32(np.round(np.array(p)*q+o))],255)
    return m>0
  if n in MEND:
    im=cv2.inpaint(im,cv2.dilate(sh(MEND[n]).astype(np.uint8),np.ones((5,5))),7,cv2.INPAINT_TELEA)
  m=sh(OUTLINE[n])&~sh(HOLES.get(n,[]));keep=m if KEEP.get(n)=='all' else sh(KEEP.get(n,[]))
  if n in CALM:
    hsv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32);hsv[...,0]=(hsv[...,0]+7)%180;hsv[...,1]*=CALM[n];hsv[...,2]*=.93
    im=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2BGR)
  for place,shape,what in PAINT.get(n,[]):im=fill(im,sh([shape])&m,np.int32(np.round(np.array(place)*q+o)),what)
  for line in LINES.get(n,[]):cv2.polylines(im,[np.int32(np.round(np.array(line)*q+o))],False,(18,38,78),3,cv2.LINE_AA)
  sm=cv2.bilateralFilter(im,7,24,5)
  lab=cv2.cvtColor(sm.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
  k=lambda u:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*u+1,2*u+1))
  ring=(cv2.dilate(m.astype(np.uint8),k(14))>0)&~(cv2.dilate(m.astype(np.uint8),k(5))>0)
  bg=np.median(lab[ring],0);near=np.sqrt((((lab-bg)*np.array([.75,1.5,1.5]))**2).sum(2))<13
  wide=cv2.dilate(m.astype(np.uint8),k(9))>0 if n in GROW else m
  inner=cv2.erode(m.astype(np.uint8),k(15))>0
  free=near&~(keep&m)&~inner
  lb,_=nd.label(free|~wide);ids=np.unique(lb[~wide]);out=np.isin(lb,ids[ids>0])
  r=wide&~out
  r=cv2.morphologyEx(r.astype(np.uint8),cv2.MORPH_OPEN,k(1))
  lb,c=nd.label(r);z=np.bincount(lb.ravel());z[0]=0;r=np.isin(lb,np.nonzero(z>250)[0])
  r=nd.binary_fill_holes(r)&~(sh(HOLES.get(n,[]))) if HOLES.get(n) else r|(nd.binary_fill_holes(r)&m)
  return sm,r
def fill(im,where,place,what):
  # Closes a hole in the old plaster with the colour found beside it. `what` goes: 0 what is paler, 1 everything, 2 all
  # that isn't nearly that colour already.
  x,y=place;colour=np.median(im[max(y-6,0):y+7,max(x-6,0):x+7].reshape(-1,3),0)
  a=im.astype(np.float32);off=np.abs(a-colour).max(2)
  bad=[(off>38)&(a.mean(2)>colour.mean()-25),off>-1,off>30][what]&where
  bad=cv2.dilate(bad.astype(np.uint8),np.ones((5,5)))>0;soft=cv2.GaussianBlur((bad&where).astype(np.float32),(0,0),1.2)[...,None]
  grain=cv2.GaussianBlur(np.random.default_rng(6).normal(0,1,im.shape[:2]).astype(np.float32),(0,0),2.5)[...,None]*14
  return np.clip(a*(1-soft)+(colour+grain)*soft,0,255).astype(np.uint8)
def repaint(im,m):
  # The painted basket is a hand high in the museum's photo. Its weave and the grain on top are drawn again, the way the
  # same painter drew them on the heaps of grain in the row below.
  h,w=m.shape;ys,xs=np.nonzero(m);top,left,right=ys.min(),xs.min(),xs.max();rim=int(top+(ys.max()-top)*.39)
  r=np.random.default_rng(3);out=im.astype(np.float32);line=(38,62,128)
  heap=np.arange(h)[:,None]<rim;out=np.where((heap&m)[...,None],out*.35+np.array([92,168,214])*.65,out);out=np.clip(out,0,255).astype(np.uint8)
  middle=(left+right)/2;foot=ys.max()
  for k in range(-5,6):cv2.line(out,(int(middle+k*(right-left)*.088),rim),(int(middle+k*(right-left)*.058),foot),line,5,cv2.LINE_AA)
  for y in np.linspace(rim,foot,6)[1:-1]:cv2.line(out,(left,int(y)),(right,int(y)),line,5,cv2.LINE_AA)
  cv2.line(out,(left,rim),(right,rim),line,11,cv2.LINE_AA)
  for y in range(top+34,rim-14,32):
    for x in range(left+20,right-14,38):
      cx,cy=x+int(r.integers(-8,9)),y+int(r.integers(-6,7));cv2.line(out,(cx,cy),(cx+13,cy-9),(50,92,150),6,cv2.LINE_AA)
  out[~m]=im[~m]
  return out
def carve(sm,mask):
  pad=16
  a=cv2.GaussianBlur(mask.astype(np.float32),(0,0),1.6);fig=(a>.5).astype(np.float32)
  bd=lambda x:cv2.copyMakeBorder(x,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=0)
  col=cv2.copyMakeBorder(sm,pad,pad,pad,pad,cv2.BORDER_REPLICATE).astype(np.float32)/255;fig=bd(fig)
  lab=cv2.cvtColor(col,cv2.COLOR_BGR2LAB);g=lab[...,0];hh,ww=fig.shape
  el=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9));bh=cv2.morphologyEx(g,cv2.MORPH_CLOSE,el)-g;th=g-cv2.morphologyEx(g,cv2.MORPH_OPEN,el)
  ln=np.clip((np.maximum(bh,.6*th)-6)/16,0,1)*fig
  lb,_=nd.label(ln>.25,np.ones((3,3)));z=np.bincount(lb.ravel());ok=z>45;ok[0]=False;ln=(ln*nd.binary_dilation(ok[lb],iterations=2)).astype(np.float32)
  e=sum(np.hypot(cv2.Sobel(c,cv2.CV_32F,1,0),cv2.Sobel(c,cv2.CV_32F,0,1)) for c in cv2.split(cv2.GaussianBlur(lab,(0,0),1.6)))
  cutl=np.clip((e-38)/70,0,1)*cv2.erode(fig,np.ones((7,7)))
  din=cv2.distanceTransform((fig>.5).astype(np.uint8),cv2.DIST_L2,5);do=cv2.distanceTransform((fig<=.5).astype(np.uint8),cv2.DIST_L2,5)
  ht=np.where(fig>.5,-10+9.2*(1-np.exp(-din/13)),-1.5*np.exp(-do/2.2)).astype(np.float32)
  ht=cv2.GaussianBlur(ht,(0,0),1.3)-5.5*np.clip(cv2.GaussianBlur(np.maximum(ln,cutl*.8),(0,0),1.1)*1.3,0,1)
  r=np.random.default_rng(4);N=sum(cv2.resize(r.random((hh//q+2,ww//q+2)).astype(np.float32),(ww,hh),interpolation=cv2.INTER_CUBIC)*v for q,v in((60,.4),(18,.3),(6,.2),(2,.1)))
  ht+=(N-.5)*2.2*fig
  gx=cv2.Sobel(ht,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(ht,cv2.CV_32F,0,1,ksize=3)/8
  L=np.array([-.45,-.62,.64]);L/=np.linalg.norm(L);sh=(-gx*L[0]-gy*L[1]+L[2])/np.sqrt(gx*gx+gy*gy+1)/L[2]
  sd=np.zeros_like(ht)
  for i in range(1,15):sd=np.maximum(sd,cv2.warpAffine(ht,np.float32([[1,0,i*.6],[0,1,i*.8]]),(ww,hh),borderMode=cv2.BORDER_REPLICATE)-ht-i*.62)
  sd=cv2.GaussianBlur(np.clip(sd/3.5,0,1),(0,0),1.1);ao=np.clip((cv2.GaussianBlur(ht,(0,0),7)-ht)/9,0,1)
  far=np.clip(1-do/12,0,1) # nothing at all by the edge of the picture
  li=(1+(np.clip(sh,.38,1.5)*(1-.36*sd)*(1-.3*ao)-1)*far)[...,None]
  G=li*(1-np.clip(1-li,0,1)*(1-np.array([.86,.95,1.03])*.95))
  hsv=cv2.cvtColor(col,cv2.COLOR_BGR2HSV);hsv[...,1]=np.clip(hsv[...,1]*1.15,0,1);p=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)
  # every museum photo has its own exposure: bring them to one white
  wp=np.percentile(p[fig>.5].max(1),97);p=np.clip(p*np.clip(.93/wp,.9,1.35)*np.array([.93,.97,1.]),0,1)
  p=p*(.9+.2*N[...,None])
  ed=1-np.exp(-din/3.);al=cv2.GaussianBlur((fig*(.75+.25*ed)*.96).astype(np.float32),(0,0),.7)[...,None]
  t=np.array([.55,.72,.86]) # the wall, on average, blue first
  def layer(al,k=1):
    A=1-np.minimum((G.min(2,keepdims=True))*(1-al)*k,1)
    C=p*G*al+t*np.maximum(G*(1-al)*k-(1-A),0)
    return np.dstack([np.clip(C/np.maximum(A,1e-3),0,1),A[...,0]])
  return layer(al),layer(al*0,1-.05*fig[...,None])
def title(codes,font):
  # Small signs, cut and filled with dark blue, as on real walls
  f=ImageFont.truetype(font,150);text=' '.join(map(sign,codes.split()));x0,y0,x1,y1=f.getbbox(text)
  m=Image.new('L',(x1-x0+40,190));ImageDraw.Draw(m).text((20-x0,170-y1),text,255,f)
  line=np.array(m)>127;m=nd.binary_fill_holes(line)
  im=np.where(line[...,None],(60,32,16),(150,98,48)).astype(np.uint8);im[nd.distance_transform_edt(m)<4]=(60,32,16)
  return carve(im,m)[0]
def chiselled(m):
  # What is left once somebody has cut the picture away: a pit of slanting chisel marks where it was
  r=np.random.default_rng(9);h,w=m.shape;inside=cv2.erode(m.astype(np.uint8),np.ones((15,15)));marks=np.zeros((h,w),np.uint8)
  for y in range(0,h,58):
    for x in range(0,w,70):
      cx,cy=x+r.integers(-14,15),y+r.integers(-10,11);long=r.integers(50,84);a=np.radians(r.integers(-68,-40))
      if 0<=cx<w and 0<=cy<h and inside[cy,cx]:
        d=np.array([np.cos(a),np.sin(a)])*long/2;cv2.line(marks,tuple(int(v) for v in (cx,cy)-d),tuple(int(v) for v in (cx,cy)+d),255,int(r.integers(17,28)))
  marks[~m]=0
  return carve(np.full((h,w,3),(118,160,190),np.uint8),marks>0)[1]
def save(o,name,scale):
  # shrink with the colours weighted by how solid they are, or pale edges appear
  a=o[...,3:];x=cv2.resize(np.dstack([o[...,:3]*a,a]).astype(np.float32),None,fx=scale,fy=scale,interpolation=cv2.INTER_AREA);a=x[...,3:]
  cv2.imwrite(os.path.join(OUT,name+'.webp'),(np.clip(np.dstack([x[...,:3]/np.maximum(a,1e-3),a]),0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
def main(folder,font):
  os.makedirs(OUT,exist_ok=True)
  for n in OUTLINE:
    sm,m=cut(n,folder)
    if n=='basket':sm=repaint(sm,m)
    if n in TURN:sm,m=sm[:,::-1].copy(),m[:,::-1].copy()
    ys,xs=np.nonzero(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    sm,m=sm[y0:y1,x0:x1],m[y0:y1,x0:x1]
    for look,o in zip(('','-bare'),carve(sm,m)):
      if n+look!='villager-bare':save(o,n+look,FULL*TALL.get(n,1)/(y1-y0))
    if n=='basket':save(chiselled(m),'basket-gone',FULL*TALL[n]/(y1-y0))
  for n,codes in TITLES.items():save(title(codes,font),'title-'+n,60/190)
if __name__=='__main__':main(*sys.argv[1:3])
