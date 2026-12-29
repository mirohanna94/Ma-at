import cv2,numpy as np
from PIL import Image
from cut import load,cut,save
# palette without the ground between it and the brushes
im=load('pal',1480);a=cut(im,(160,300,1190,470));lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(int)
g=((abs(lab[...,1]-128)<6)&(abs(lab[...,2]-128)<7)&(lab[...,0]>110)).astype(np.uint8)*255
a[g>0]=0;a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((9,9)));n,l,s,_=cv2.connectedComponentsWithStats((a>90).astype(np.uint8));k=1+np.argmax(s[1:,4])
a=cv2.morphologyEx(np.where(l==k,255,0).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((41,41)));save(im,cv2.GaussianBlur(a,(3,3),0),'palette',(900,300),-15,88)
# a brush from the same photograph
im=cv2.imread('dl/pal.jpg');g=im[1480:1960,1650:2960];lab=cv2.cvtColor(g,cv2.COLOR_BGR2LAB).astype(int)
m=((lab[...,2]>136)|(lab[...,0]<120)).astype(np.uint8)*255;m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)))
n,l,s,c=cv2.connectedComponentsWithStats(m);ks=sorted(range(1,n),key=lambda k:-s[k,2])[:4];print([s[k].tolist() for k in ks])
m=np.where(l==ks[0],255,0).astype(np.uint8);ys,xs=np.nonzero(m);ang=np.degrees(np.arctan(np.polyfit(xs,ys,1)[0]));print(ang)
save(g,cv2.GaussianBlur(m,(3,3),0),'brush',(1000,60),ang,90)
# papyrus
p=cv2.imread('x/pp.jpg')[350:1735,105:1710]
b=cv2.medianBlur(p,61).astype(np.float32);d=cv2.cvtColor(p,cv2.COLOR_BGR2GRAY).astype(np.float32)-cv2.cvtColor(b.astype(np.uint8),cv2.COLOR_BGR2GRAY)
sm=cv2.GaussianBlur(d,(0,0),2.5)
bad=((sm<-17)|(sm>20)).astype(np.uint8);bad=cv2.dilate(bad,np.ones((9,9)));print('bad',bad.mean())
base=cv2.GaussianBlur(p.astype(np.float32),(0,0),45)
# copy good papyrus over the holes, from 400 px to the side
q=p.astype(np.float32)
det=q-b
for sh in (400,-400,650,-650):
    src=np.roll(det,sh,1);sb=np.roll(bad,sh,1);w=(bad==1)&(sb==0);det[w]=src[w];bad[w]=0
mean=np.array([150,200,231],np.float32) # BGR of papyrus that is still new
lowf=cv2.GaussianBlur(q,(0,0),60);lowf=(lowf-lowf.reshape(-1,3).mean(0))*.45
out=mean+lowf+det*.85
out=cv2.resize(np.clip(out,0,255).astype(np.uint8),(1160,1000),interpolation=cv2.INTER_AREA)
out=np.hstack([out,out[:,::-1]]);cv2.imwrite('x/pt.png',out);Image.fromarray(out[...,::-1]).save('out/papyrus.webp',quality=68)
# winged sun: ground becomes clear, paint stays
im=cv2.imread('dl/pak.jpg');h,w=im.shape[:2];x0,y0,x1,y1=212,228,1338,527
c=im[y0:y1,x0:x1];H,W=c.shape[:2];s=W/740
top=[(0,180),(30,150),(75,85),(120,65),(195,22),(200,13),(290,9),(340,22),(345,16),(367,12),(390,16),(398,22),(440,8),(565,22),(572,34),(600,55),(640,72),(670,100),(712,150),(740,180)]
bot=[(738,190),(690,186),(640,170),(590,142),(540,118),(470,100),(400,92),(372,92),(357,92),(300,92),(240,100),(190,118),(130,150),(80,166),(0,172)]
sc=1.0
pts=np.array([(x*s,y*s) for x,y in top+bot],np.int32);m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[pts],255);m=cv2.GaussianBlur(m,(5,5),0)
lab=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(np.float32)
dist=np.sqrt(((lab-np.array([178,137,150],np.float32))**2*np.array([.35,1,1])).sum(2));print(np.percentile(dist,[10,50,90]))
white=(lab[...,0]>200)
al=np.clip((dist-9)/10,0,1);al[white]=1;al=cv2.GaussianBlur(al,(3,3),0)*(m/255)
# mirror the left wing over the cracked right one
cx=int(367*s);L=c[:, :cx];A=al[:, :cx]
c2=np.hstack([L,c[:,cx-1:cx],L[:,::-1]]);a2=np.hstack([A,A[:,-1:],A[:,::-1]])
save(c2,(a2*255).astype(np.uint8),'sun',(900,300),0,88)
S=Image.new('RGB',(1500,1250),'#456');S.paste(Image.open('x/pt.png').resize((1160,500)),(0,0));P=Image.open('out/sun.webp');S.paste(P,(20,60),P)
P=Image.open('out/palette.webp');S.paste(P,(20,520),P);P=Image.open('out/brush.webp');S.paste(P,(20,800),P);S.paste(Image.open('x/pt.png').crop((0,0),) if 0 else Image.open('x/pt.png').crop((300,300,1700,650)),(0,880));S.save('x/c.jpg')
