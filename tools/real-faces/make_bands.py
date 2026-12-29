"""Makes the painted bands above and below the faces, from copies of real tomb and palace ceilings and walls.

    pip install numpy opencv-python-headless
    python3 tools/real-faces/make_bands.py <folder for the originals>

Each band is one repeat of the ancient pattern, cut so that its two ends meet. The pictures go to src/page/images/bands/.
"""
import sys,os,urllib.request,cv2,numpy as np
KEEP=sys.argv[1];OUT=os.path.join(os.path.dirname(__file__),'../../src/page/images/bands');HIGH=60
PHOTO={
 544554:'https://images.metmuseum.org/CRDImages/eg/original/30.4.4_EGDP010671.jpg',
 544563:'https://images.metmuseum.org/CRDImages/eg/original/37.4.1_EGDP013002.jpg',
 548305:'https://images.metmuseum.org/CRDImages/eg/original/DT10887.jpg',
 548580:'https://images.metmuseum.org/CRDImages/eg/original/DT218367.jpg',
 557676:'https://images.metmuseum.org/CRDImages/eg/original/DP167141.jpg',
 557756:'https://images.metmuseum.org/CRDImages/eg/original/DP167140.jpg',
 566615:'https://images.metmuseum.org/CRDImages/eg/original/LC-30_4_28_EGDP036148.jpg',
 571593:'https://images.metmuseum.org/CRDImages/eg/original/LC-15_5_19o_EGDP029474.jpg'}
# name: picture, part of it (left, top, right, bottom), then one repeat in pixels of that part (left, right, top, bottom)
BANDS={
'zigzag':(548305,(.03,.03,.97,.12),(80,640,44,256)),
'palmette':(548305,(.03,.115,.97,.34),(455,1207,42,750)),
'spiral':(548305,(.03,.795,.97,.95),(167,1073,46,545)),
'teeth':(548305,(.03,.93,.97,.995),(227,640,36,192)),
'triangles':(557676,(.02,.89,.99,.995),(707,1186,18,352)),
'crosses':(557676,(.02,.5,.99,.72),(894,1774,10,765)),
'checks':(544554,(.02,0,.98,.16),(73,846,108,278)),
'blocks':(566615,(.12,.86,.96,.97),(285,2205,91,398)),
'diamonds':(557756,(.17,.79,.97,.92),(427,1065,30,396)),
'waves':(571593,(.08,.15,.92,.3),(560,1112,0,292)),
'drops':(544563,(.08,.02,.99,.27),(333,536,24,366)),
'hathor':(544563,(.04,.22,.99,.62),(413,816,25,606)),
'rosettes':(548580,(.75,.55,.97,.98),(424,767,738,1128)),
'goldspiral':(548580,(.75,.1,.97,.5),(282,689,66,388)),
'stars':(548580,(.75,.1,.97,.5),(100,478,394,732))}
def original(i):
  kept=f'{KEEP}/{i}.png'
  if not os.path.exists(kept):
    q=urllib.request.Request(PHOTO[i],headers={'User-Agent':'Mozilla/5.0'});im=cv2.imdecode(np.frombuffer(urllib.request.urlopen(q,timeout=100).read(),np.uint8),1)
    s=min(1,4000/max(im.shape[:2]));cv2.imwrite(kept,cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA))
  return cv2.imread(kept)
def band(name):
  i,b,(l,r,t,d)=BANDS[name];im=original(i);h,w=im.shape[:2];im=im[int(b[1]*h):int(b[3]*h),int(b[0]*w):int(b[2]*w)].astype(np.float32)
  im=im[t:d];soft=cv2.GaussianBlur(im,(0,0),4);n=max(10,(r-l)//40);reach=max(20,(r-l)//9);best=None
  for a in range(max(n,l-reach),l+reach,4):  # the two places that look most alike
    for e in range(r-reach,min(im.shape[1]-n,r+reach),3):
      v=np.abs(soft[:,a-n:a+n:3]-soft[:,e-n:e+n:3]).mean()+abs((e-a)-(r-l))*.02
      if best is None or v<best[0]:best=(v,a,e)
  _,a,e=best;out=im[:,a:e].copy();k=np.linspace(0,1,n)[None,:,None];out[:,-n:]=out[:,-n:]*(1-k)+im[:,a-n:a]*k
  s=HIGH/out.shape[0];cv2.imwrite(f'{OUT}/{name}.webp',cv2.resize(out,(max(1,round(out.shape[1]*s)),HIGH),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,82]);return best
if __name__=='__main__':
  os.makedirs(OUT,exist_ok=True)
  for name in BANDS:print(name,band(name))
