import cv2, numpy as np, sys
im=cv2.imread(sys.argv[1]); out=sys.argv[2]
im=cv2.rotate(im[520:3220,940:2000],cv2.ROTATE_90_CLOCKWISE)
k=1500/im.shape[1]; im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
P=14; w,h=1500,560
src=np.float32([[62,24],[1462,42],[1470,546],[62,552]])
b=cv2.warpPerspective(im,cv2.getPerspectiveTransform(src,np.float32([[P,P],[w-P,P],[w-P,h-P],[P,h-P]])),(w,h),flags=cv2.INTER_CUBIC)
# the outline: the studio behind it is grey, the wood never is
hsv=cv2.cvtColor(b,cv2.COLOR_BGR2HSV)
back=((hsv[...,1]<60)&(hsv[...,2]<175)).astype(np.uint8)
back[40:-40,60:-40]=0
n,lab=cv2.connectedComponents(back)
rim=set(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])-{0}
out_=np.isin(lab,list(rim)).astype(np.uint8); out_[70:-70,P+8:-P-8]=0; out_[70:-70,:P+8]=0
# keep the outline simple: rounded rectangle, cut in by whatever the real edge has lost
rr=np.zeros((h,w),np.uint8); r=34; a=P-2
cv2.rectangle(rr,(a+r,a),(w-a-r,h-a),1,-1); cv2.rectangle(rr,(a,a+r),(w-a,h-a-r),1,-1)
for x,y in((a+r,a+r),(w-a-r,a+r),(a+r,h-a-r),(w-a-r,h-a-r)): cv2.circle(rr,(x,y),r,1,-1)
mask=rr*(1-out_); mask=cv2.morphologyEx(mask,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
mask=cv2.GaussianBlur(mask.astype(np.float32),(0,0),1.3)
g8=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY); g=g8.astype(np.float32)
base=cv2.medianBlur(g8,61).astype(np.float32)
sat=hsv[...,1]
dark=(base-g)>26
inside=np.zeros((h,w),bool); inside[P+24:h-P-34,P+18:w-P-20]=True
nearedge=np.zeros((h,w),bool); nearedge[P+7:h-P-34,P+60:w-P-60]=True
ink=((dark&inside)|(dark&nearedge&(g<120))).astype(np.uint8)
ink=cv2.dilate(ink,np.ones((7,7),np.uint8))
clean=cv2.inpaint(b,ink,9,cv2.INPAINT_TELEA).astype(np.float32)
f=b.astype(np.float32); grain=f-cv2.GaussianBlur(f,(0,0),6)
left=ink.astype(bool).copy()
for s in(90,-90,150,-150,230,-230):
    sh=np.zeros_like(grain); ok=np.zeros((h,w),bool)
    if s>0: sh[:,s:]=grain[:,:-s]; ok[:,s+40:]=~ink[:,40:-s].astype(bool)
    else: sh[:,:s]=grain[:,-s:]; ok[:,:s-40]=~ink[:,-s:-40].astype(bool)
    use=left&ok; clean+=sh*cv2.GaussianBlur(use.astype(np.float32),(0,0),1)[...,None]*0.9; left&=~use
ghost=cv2.GaussianBlur(np.clip((base-g)/90,0,1)*inside,(0,0),1.6)[...,None]
clean-=ghost*np.array([26,24,20])
def save(c,m,n,W):
    rgba=np.dstack([np.clip(c,0,255),m*255]).astype(np.uint8)
    rgba=cv2.resize(rgba,(W,round(W*rgba.shape[0]/rgba.shape[1])),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{out}/{n}.png',rgba); cv2.imwrite(f'{out}/{n}.webp',rgba,[cv2.IMWRITE_WEBP_QUALITY,84]); print(n,rgba.shape)
save(clean,mask,'board',1100)
# a longer one: its upper and lower parts, joined where the whitewash hides it
top,bot=clean[:185],clean[-165:]; mt,mb=mask[:185],mask[-165:]
o=50; t=np.linspace(0,1,o); t=(t*t*(3-2*t))[:,None,None]
mid=top[-o:]*(1-t)+bot[:o]*t
save(np.vstack([top[:-o],mid,bot[o:]]),np.vstack([mt[:-o],mt[-o:]*(1-t[...,0])+mb[:o]*t[...,0],mb[o:]]),'board-long',1200)
