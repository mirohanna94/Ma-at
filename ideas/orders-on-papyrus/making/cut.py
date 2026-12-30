import cv2,numpy as np
from PIL import Image
def load(n,w): 
    im=cv2.imread(f'dl/{n}.jpg');return cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA)
def cut(im,rect,it=5):
    m=np.zeros(im.shape[:2],np.uint8);cv2.grabCut(im,m,rect,np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_RECT)
    a=np.where((m==1)|(m==3),255,0).astype(np.uint8)
    n,l,s,_=cv2.connectedComponentsWithStats(a);k=1+np.argmax(s[1:,4]);a=np.where(l==k,255,0).astype(np.uint8)
    a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((7,7)));a=cv2.erode(a,np.ones((3,3)));return cv2.GaussianBlur(a,(3,3),0)
def save(im,a,n,size,rot=0,q=82):
    x=Image.fromarray(np.dstack([cv2.cvtColor(im,cv2.COLOR_BGR2RGB),a]))
    if rot:x=x.rotate(rot,Image.BICUBIC,expand=True)
    x=x.crop(x.getchannel('A').point(lambda v:255*(v>40)).getbbox());x.thumbnail(size,Image.LANCZOS);x.save(f'out/{n}.webp',quality=q);print(n,x.size)
