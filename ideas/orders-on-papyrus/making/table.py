# Makes the table and its bumps from the boards of the coffin of Khety (Metropolitan Museum 555675, public domain). Run it beside the picture.
import cv2,numpy as np
im=cv2.imread('w555675-3.jpg').astype(np.float32)
H,W=im.shape[:2]
# straighten: corners of the sound part of the boards, left out the broken ends
src=np.float32([[150,60],[3560,78],[3560,980],[150,980]])
src=np.float32([[135,55],[3580,80],[3580,945],[135,945]])
w,h=4096,1030
m=cv2.warpPerspective(im,cv2.getPerspectiveTransform(src,np.float32([[0,0],[w,0],[w,h],[0,h]])),(w,h),flags=cv2.INTER_LANCZOS4)
cv2.imwrite('m0.jpg',m)
t=np.vstack([m,m[::-1,::-1][40:,]])
t=t[:2048]
lab=cv2.cvtColor(np.clip(t,0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)
for c,k in ((0,.62),(1,.6),(2,.7)):
    low=cv2.GaussianBlur(lab[...,c],(0,0),70);lab[...,c]+= (lab[...,c].mean()-low)*k
L=lab[...,0];L=(L-L.mean())*1.0+92;lab[...,0]=L;lab[...,1]=(lab[...,1]-lab[...,1].mean())*.5+140;lab[...,2]=(lab[...,2]-lab[...,2].mean())*.5+151
o=cv2.cvtColor(np.clip(lab,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
cv2.imwrite('table.png',o)
g=cv2.GaussianBlur(np.clip(lab[...,0],20,150),(0,0),1.3);g2=cv2.resize(g,(2048,1024),interpolation=cv2.INTER_AREA)
gx=cv2.Sobel(g2,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(g2,cv2.CV_32F,0,1,ksize=3)/8
k=.09;n=np.dstack([-gx*k,gy*k,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
cv2.imwrite('normal.png',((n[...,::-1]*.5+.5)*255).astype(np.uint8))
