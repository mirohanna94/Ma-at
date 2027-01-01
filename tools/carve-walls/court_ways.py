"""Cuts the ways out of the court into the game's stone, for public/court/: a palace to walk through, the moon for slipping
out at night, and rolled-up scrolls for the scribe's room. No generative AI.

    pip install numpy scipy opencv-python-headless pillow
    python3 tools/carve-walls/court_ways.py <folder for the museum pictures>

The palace is a house from a tomb wall, traced by hand. Holes in its plaster are closed with the colour of the wall beside
them. The moon and the scrolls are small objects from tombs and not paintings, so their shapes are traced and their colours
are painted flat, as on a wall. "bare" is the same picture without its paint, for when you can't go there.
"""
import os,sys,cv2,numpy as np
import make_walls
from court_figures import carve,save
SAVED=360 # the height at which they are saved, in pixels
INK=(28,38,70) # the outline, blue first
def shapes(size,polygons):
  m=np.zeros(size[:2],np.uint8)
  for p in polygons:cv2.fillPoly(m,[np.int32(np.round(p))],255)
  return m>0
def grain(size,seed=6):return cv2.GaussianBlur(np.random.default_rng(seed).normal(0,1,size[:2]).astype(np.float32),(0,0),2.5)[...,None]*14
def read(number,folder):return cv2.imread(make_walls.fetch(number,folder))

# The house of Nebamun, with the date palms behind it. All points are in the part of the picture that is cut out below.
HOUSE=[[(124,412),(935,405),(930,1118),(122,1112)],[(113,741),(353,741),(350,754),(338,762),(350,1104),(119,1104),(122,756),(113,754)],
 [(272,287),(372,330),(550,413),(272,415)],[(606,412),(865,292),(864,408),(606,414)],[(156,560),(290,560),(290,570),(156,572)]]
NOT_WALL=[[(156,558),(290,558),(290,572),(277,575),(277,742),(162,742),(162,575),(156,572)],[(355,514),(487,514),(487,526),(478,530),(478,680),(488,680),(488,693),(364,693),(364,680),(374,680),(374,530),(355,526)],
 [(670,510),(798,510),(798,524),(790,528),(790,672),(806,672),(806,688),(672,688),(672,674),(688,674),(688,528),(670,524)],[(108,736),(356,736),(354,1115),(108,1115)]]
DATES=[[(400,128),(420,92),(445,78),(482,86),(502,105),(482,132),(440,140)],[(385,150),(430,150),(455,180),(458,215),(435,222),(400,207),(388,180)],
 [(550,185),(580,145),(620,133),(648,145),(637,185),(592,210),(555,204)],[(650,178),(672,195),(684,222),(688,258),(650,282),(628,260),(612,228),(638,205)]]
FRONDS=[(34,[(268,24),(238,60),(234,100),(252,132),(292,150)]),(34,[(318,28),(296,60),(295,100),(318,130),(350,142)]),(40,[(408,32),(372,60),(365,100),(388,134)]),
 (15,[(105,133),(170,137),(245,148)]),(14,[(135,178),(190,165),(245,155)]),(15,[(135,228),(210,190),(295,160)]),(21,[(155,265),(210,215),(295,165)]),(21,[(195,302),(230,245),(295,170)]),
 (24,[(292,170),(286,220),(300,270),(325,306)]),(36,[(322,165),(317,230),(342,280),(385,306)]),(36,[(378,150),(372,190),(396,250),(445,304)]),
 (26,[(290,150),(390,140),(440,150)]),(40,[(440,150),(475,180),(508,230),(526,280),(527,410)]),(34,[(580,410),(578,340),(588,260),(620,200),(650,170)]),(28,[(650,170),(700,145),(790,138)]),
 (32,[(645,30),(680,60),(692,100),(672,150)]),(30,[(770,36),(784,70),(766,110),(735,142)]),(26,[(812,25),(842,60),(830,100),(795,135)]),
 (20,[(932,40),(900,85),(850,110),(800,135)]),(15,[(945,103),(880,112),(800,137)]),(20,[(950,192),(900,155),(800,140)]),(26,[(960,265),(910,200),(800,145)]),(24,[(930,280),(870,215),(800,150)]),(20,[(903,325),(855,250),(800,155)]),
 (36,[(672,182),(712,210),(718,260),(690,295),(664,314)]),(36,[(758,165),(790,210),(783,270),(738,326)])]
def bent(points):
  # a smooth line through the points
  p=np.array(points,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);out=[]
  for a,b,c,d in zip(p,p[1:],p[2:],p[3:]):
    for t in np.linspace(0,1,12,endpoint=False):out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
  return np.array(out+[p[-2]])
def palace(folder):
  im=read(545114,folder)[965:2136,2667:3811];body=shapes(im.shape,HOUSE)
  wall=body&~shapes(im.shape,NOT_WALL);lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
  colour=np.median(im[850:1080,450:900].reshape(-1,3),0);level=np.median(lab[850:1080,450:900,0])
  holes=cv2.dilate(((cv2.GaussianBlur(lab[...,0],(0,0),2)>level+5)&wall).astype(np.uint8),np.ones((13,13)))>0
  soft=cv2.GaussianBlur((holes&wall).astype(np.float32),(0,0),1.5)[...,None]*wall[...,None]
  im=np.clip(im*(1-soft)+(colour+grain(im.shape))*soft,0,255).astype(np.uint8)
  # the outline of the house, which was lost together with the plaster
  for line in ([(124,414),(935,407)],[(274,413),(274,289),(545,412)],[(610,411),(864,294),(864,408)],[(126,414),(123,740)],[(934,407),(929,1116)]):cv2.polylines(im,[np.int32(line)],False,(28,40,130),6,cv2.LINE_AA)
  m=body|shapes(im.shape,DATES);leaves=np.zeros(im.shape[:2],np.uint8)
  for wide,line in FRONDS:
    points=bent(line);n=len(points);trunk=line[0] in((440,150),(580,410))
    for k,(x,y) in enumerate(points):
      share=k/(n-1);thin=1 if trunk else min(1,.3+2.2*min(share,1-share*.75))
      cv2.circle(leaves,(round(x),round(y)),max(3,round(wide*thin/2)),255,-1)
  return im,m|(leaves>0)

# The moon that a baboon of the god Thoth carries on his head: the full moon lying in the crescent of the new one.
def moon(folder):
  im=read(550995,folder);pale=np.median(im[500:600,600:860].reshape(-1,3),0)
  blue=np.array([138,98,54.]) # as in the family's paint on the wall
  S=700;out=np.zeros((S,S,3),np.float32)+blue;middle=(S//2,310);across=236
  y,x=np.mgrid[:S,:S];disc=(x-middle[0])**2+(y-middle[1])**2<across**2
  crescent=((x-S/2)**2+(y-360)**2<310**2)&~((x-S/2)**2+(y-232)**2<306**2)
  photo=cv2.resize(im[432:732,548:954],(2*across,2*across)).astype(np.float32) # its own speckles, without the cobra in front
  speck=photo-cv2.GaussianBlur(photo,(0,0),9);speck=np.clip(speck,-26,8);speck[int(across*1.1):]=0
  out[disc]=pale;top,left=middle[1]-across,middle[0]-across
  part=out[top:top+2*across,left:left+2*across];part+=speck*disc[top:top+2*across,left:left+2*across,None]
  out=np.clip(out+grain(out.shape),0,255).astype(np.uint8)
  cv2.circle(out,middle,across,INK,8,cv2.LINE_AA)
  return out,disc|crescent

# Three papyrus rolls, as long and as thick as the ones of blue faience from the tomb of Thutmose IV, tied with cord.
# Their colour is that of the papyrus in the scribe's room.
def scrolls(_):
  here=os.path.dirname(os.path.abspath(__file__));sheet=cv2.imread(os.path.join(here,'../../public/scribe/papyrus.webp'))[...,:3]
  colour=np.median(sheet.reshape(-1,3),0);S=(760,760,3);out=np.zeros(S,np.uint8)+np.uint8(colour);m=np.zeros(S[:2],bool)
  def roll(at,lean,long,thick,shade):
    nonlocal out,m
    turn=cv2.getRotationMatrix2D(at,lean,1);w,h=thick/2,long/2;x,y=at
    face=np.zeros(S,np.float32)+colour*shade
    fibre=cv2.resize(np.random.default_rng(int(x)).normal(0,1,(S[0]//40,S[1])).astype(np.float32),(S[1],S[0]))[...,None]*5;face=np.clip(face+fibre+grain(S,int(x)),0,255).astype(np.uint8)
    edge=int(x+w*.38);cv2.line(face,(edge,int(y-h+20)),(edge,int(y+h)),(52,92,140),6,cv2.LINE_AA) # where the sheet ends
    cv2.ellipse(face,(int(x),int(y-h+18)),(int(w),24),0,0,360,(np.array(colour)*.86).tolist(),-1,cv2.LINE_AA)
    for size in(1,.62,.26):cv2.ellipse(face,(int(x),int(y-h+18)),(int(w*size)-2,int(24*size)),0,0,360,INK,5,cv2.LINE_AA)
    one=np.zeros(S[:2],np.uint8);cv2.rectangle(one,(int(x-w),int(y-h+18)),(int(x+w),int(y+h-12)),255,-1);cv2.ellipse(one,(int(x),int(y-h+18)),(int(w),24),0,0,360,255,-1);cv2.ellipse(one,(int(x),int(y+h-12)),(int(w),16),0,0,360,255,-1)
    face=cv2.warpAffine(face,turn,S[1::-1],flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);one=cv2.warpAffine(one,turn,S[1::-1])>127
    rim=cv2.morphologyEx(one.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((7,7)))>0;face[rim&one]=INK;out[one]=face[one];m|=one
  roll((262,380),13,600,128,.93);roll((498,380),-13,600,128,.93);roll((380,372),0,660,140,1.05)
  red=(38,50,150)
  for y in(396,420,444):cv2.ellipse(out,(380,y-10),(172,16),0,10,170,red,13,cv2.LINE_AA)
  cord=np.zeros(S[:2],np.uint8)
  for y in(396,420,444):cv2.ellipse(cord,(380,y-10),(172,16),0,10,170,255,13)
  return out,m|(cord>0)
def main(folder):
  for name,make,most in(('palace',palace,1),('moon',moon,.8),('scrolls',scrolls,.8)):
    im,m=make(folder);ys,xs=np.nonzero(m);im,m=(a[ys.min():ys.max()+1,xs.min():xs.max()+1] for a in(im,m))
    s=700/m.shape[0];im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);m=cv2.resize(m.astype(np.uint8)*255,im.shape[1::-1],interpolation=cv2.INTER_AREA)>127
    for look,o in zip(('','-bare'),carve(cv2.bilateralFilter(im,5,18,3),m)):save(o,name+look,SAVED*most/m.shape[0])
if __name__=='__main__':main(sys.argv[1])
