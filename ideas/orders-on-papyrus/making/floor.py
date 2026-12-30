# Makes the floor of the office: slabs of Egyptian alabaster, cut from photographs of a flask and a bowl of that stone (Cleveland
# Museum of Art, CC0). Run it in a folder with c94064.jpg (flask) and c96313.jpg (bowl).
import cv2,numpy as np
rng=np.random.default_rng(8)
flask,bowl=cv2.imread('c94064.jpg').astype(np.float32),cv2.imread('c96313.jpg').astype(np.float32)
# (picture, left, top, right, bottom) of the parts that are nearly flat
parts=[(flask,800,1900,1800,2560),(flask,1060,980,1620,1600),(bowl,900,1280,1750,1640),(flask,900,2200,1780,2700)]
def even(im):  # without the light that fell on it, or the shine
    grey=im.mean(2);shine=((grey-cv2.GaussianBlur(grey,(0,0),60))>34)
    shine=cv2.morphologyEx(shine.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)));shine=cv2.dilate(shine,np.ones((25,25)))
    im=cv2.inpaint(np.clip(im,0,255).astype(np.uint8),shine,9,cv2.INPAINT_TELEA) if shine.mean()<.12 else im
    lab=cv2.cvtColor(np.clip(im,0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)
    for c,k in ((0,1),(1,.8),(2,.8)):
        low=cv2.GaussianBlur(lab[...,c],(0,0),im.shape[1]*.13,borderType=cv2.BORDER_REFLECT);lab[...,c]-=(low-lab[...,c].mean())*k
    return lab
stones=[even(im[t:b,l:r]) for im,l,t,r,b in parts]
W,H=2048,2048;ROWS=4;out=np.zeros((H,W,3),np.float32);bump=np.zeros((H,W),np.float32)
h=H//ROWS
cuts=[[0,700,1280],[330,1010,1600],[120,760,1450],[420,960,1700]]
last=-1
for row in range(ROWS):
    for i,x in enumerate(cuts[row]):
        w=(cuts[row][(i+1)%3]-x)%W
        pick=rng.integers(len(stones))
        if pick==last:pick=(pick+1)%len(stones)
        last=pick;s=stones[pick]
        if rng.random()<.5:s=s[:,::-1]
        if rng.random()<.5:s=s[::-1]
        k=max(w/s.shape[1],h/s.shape[0])*1.08
        s=cv2.resize(s,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC)
        # bend it a little, so that two slabs from one part don't match
        yy,xx=np.mgrid[:h,:w].astype(np.float32);a,b=rng.random(2)*6
        oy,ox=(s.shape[0]-h)/2,(s.shape[1]-w)/2
        slab=cv2.remap(s,(xx+ox+14*np.sin(yy/130+a)).astype(np.float32),(yy+oy+20*np.sin(xx/210+b)).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
        slab=slab-slab.reshape(-1,3).mean(0)
        slab=slab*np.float32([1.25,1,1.1])+np.float32([188+rng.normal()*5,132.5+rng.normal()*.5,152+rng.normal()*1.3])
        edge=np.minimum.reduce([xx+1,yy+1,w-xx,h-yy]);seam=np.clip(1-edge/3.2,0,1);worn=np.exp(-edge/22)
        slab[...,0]-=worn*9;slab=slab*(1-seam[...,None]*.9)+np.float32([70,134,144])*seam[...,None]*.9
        cols=(np.arange(w)+x)%W
        out[row*h:row*h+h,cols]=slab;bump[row*h:row*h+h,cols]=-np.clip(1-edge/6,0,1)
img=cv2.cvtColor(np.clip(out,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
from PIL import Image
Image.fromarray(img[...,::-1]).save('floor.webp',quality=84)
cv2.imwrite('st.png',cv2.resize(img,(1000,1000),interpolation=cv2.INTER_AREA))
