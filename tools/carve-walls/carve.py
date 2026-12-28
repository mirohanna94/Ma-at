"""Carves paintings into the game's stone wall, with ordinary image processing and no generative AI.

The outlines and flat colours of a museum picture become grooves and rounded shapes in a height map,
which is lit from the top left over src/page/images/wall.webp. The picture's own colours go back on top,
whole for a new wall and worn away for an old one.
"""
import os,numpy as np,cv2
from scipy import ndimage as nd
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
wall0=cv2.imread(os.path.join(ROOT, 'src/page/images/wall.webp')).astype(np.float32)/255
def load(path,W,box=None):
    im=cv2.imread(path)
    if box: h,w=im.shape[:2];im=im[int(box[1]*h):int(box[3]*h),int(box[0]*w):int(box[2]*w)]
    return cv2.resize(im,(W,round(im.shape[0]*W/im.shape[1])),interpolation=cv2.INTER_AREA)
def hacked(ht,fig,N,big,res,stone):
    # A later king's men went over the figures with chisels. The outline is left, and scraps of the old paint.
    H,W=fig.shape;r=np.random.default_rng(7)
    # the faces and names, up high, went first
    high=.3*np.clip(1.5-2.2*np.linspace(0,1,H),0,1)[:,None]
    m=np.clip((cv2.erode(fig,np.ones((5,5)))-.5)*2,0,1)*np.clip((.66+high-(N*.45+big*.55))/.06,0,1)
    m=cv2.GaussianBlur(m.astype(np.float32),(0,0),2)
    pits=np.zeros((H,W),np.float32)
    ys,xs=np.nonzero(m>.3)
    if len(ys)==0:return res['worn2']
    n=len(ys)//150
    for i in r.integers(0,len(ys),n):
        # short blows, most of them slanting the same way
        a=np.deg2rad(r.normal(58,16));q=r.uniform(9,22);d=r.uniform(.45,1)
        x,y=int(xs[i]),int(ys[i]);x2,y2=int(x+np.cos(a)*q),int(y+np.sin(a)*q)
        layer=pits[max(0,y-30):y+50,max(0,x-40):x+50]
        o=(max(0,x-40),max(0,y-30));b=np.zeros_like(layer)
        cv2.line(b,(x-o[0],y-o[1]),(x2-o[0],y2-o[1]),d,int(r.integers(4,9)),cv2.LINE_AA)
        np.maximum(layer,b,out=layer)
    pits=cv2.GaussianBlur(pits,(0,0),1.3)
    h2=-8-7*pits+(N-.5)*6
    gx=cv2.Sobel(h2.astype(np.float32),cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(h2.astype(np.float32),cv2.CV_32F,0,1,ksize=3)/8
    L=np.array([-.45,-.62,.64]);L/=np.linalg.norm(L)
    sh=np.clip((-gx*L[0]-gy*L[1]+L[2])/np.sqrt(gx*gx+gy*gy+1)/L[2],.45,1.45)
    # fresh-cut stone is paler than the weathered face
    raw=stone*np.array([1.04,1.05,1.05])*sh[...,None]*(1-.12*pits[...,None])
    return res['worn2']*(1-m[...,None])+raw*m[...,None]
def carve(im,out,tol=17,line=9,pad=90,scale=1.0,seedpts=None,bg=None,padx=None,padb=None,auto=0.0,only=None):
    h,w=im.shape[:2]
    sm=cv2.bilateralFilter(im,9,28,7);sm=cv2.bilateralFilter(sm,9,24,7)
    lab=cv2.cvtColor(sm.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
    if bg is None:
        b=np.concatenate([lab[8:40].reshape(-1,3),lab[:,8:30].reshape(-1,3),lab[:,-30:-8].reshape(-1,3)]);bg=np.median(b,0)
    dist=np.sqrt((((lab-bg)*np.array([.75,1.5,1.5]))**2).sum(2))
    near=(dist<tol)
    lb,n=nd.label(near)
    # wall = every plaster-coloured patch joined to the border or simply big
    edge=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]]))
    keep=np.isin(lb,edge[edge>0])
    for x,y in (seedpts or []):
        q=lb[y-3:y+4,x-3:x+4];q=q[q>0]
        if q.size: keep|=lb==np.bincount(q).argmax()
        else: print('seed missed',x,y)
    if auto:
        # a gap closed in by limbs is still wall
        ids=np.arange(1,n+1);sz=nd.sum(near,lb,ids);md=nd.mean(dist,lb,ids)
        keep|=np.isin(lb,ids[(sz>250)&(md<tol*auto)])
    fig=~keep
    lb,n=nd.label(fig);sz=np.bincount(lb.ravel());ok=sz>(w*w*.0004);ok[0]=False
    fig=ok[lb]
    fig=cv2.medianBlur(fig.astype(np.uint8)*255,7)>127
    # thin drawn lines, inside figures and out
    g=lab[:,:,0]
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(line,line))
    bh=cv2.morphologyEx(g,cv2.MORPH_CLOSE,k)-g
    th=cv2.morphologyEx(g,cv2.MORPH_OPEN,k);th=g-th
    ln=np.clip((np.maximum(bh,.8*th*fig)-6)/16,0,1)
    a=ln>.25;lb,n=nd.label(a,np.ones((3,3)));sz=np.bincount(lb.ravel());ok=sz>70;ok[0]=False;ln*=nd.binary_dilation(ok[lb],iterations=2)
    P=pad;Q=padx if padx is not None else pad;B=padb if padb is not None else pad;pd=lambda x,v=0:cv2.copyMakeBorder(x.astype(np.float32),P,B,Q,Q,cv2.BORDER_CONSTANT,value=v)
    fig=pd(fig);ln=pd(ln);col=cv2.copyMakeBorder(sm,P,B,Q,Q,cv2.BORDER_REPLICATE).astype(np.float32)/255
    H,W=fig.shape
    # borders between flat colours inside a figure also get cut
    e=sum(np.hypot(cv2.Sobel(c,cv2.CV_32F,1,0),cv2.Sobel(c,cv2.CV_32F,0,1)) for c in cv2.split(cv2.GaussianBlur(cv2.cvtColor(col,cv2.COLOR_BGR2LAB),(0,0),1.6)))
    inner=cv2.erode(fig,np.ones((7,7)))
    cut=np.clip((e-38)/70,0,1)*inner
    din=cv2.distanceTransform((fig>.5).astype(np.uint8),cv2.DIST_L2,5);do=cv2.distanceTransform((fig<=.5).astype(np.uint8),cv2.DIST_L2,5)
    ht=np.zeros((H,W),np.float32)
    ht=np.where(fig>.5,-9+8.4*(1-np.exp(-din/15)),-1.5*np.exp(-do/2.2))
    lines=cv2.GaussianBlur(np.maximum(ln,cut*.8),(0,0),1.1)
    ht=cv2.GaussianBlur(ht.astype(np.float32),(0,0),1.5)-5.0*np.clip(lines*1.3,0,1)
    # soft body modelling from the painter's own light and dark
    # stone from the game, scaled like the menu
    s=scale;t=cv2.resize(wall0,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC);t=np.tile(t,(H//t.shape[0]+1,W//t.shape[1]+1,1))[:H,:W]
    tl=cv2.cvtColor(t.astype(np.float32),cv2.COLOR_BGR2GRAY);tx=tl-cv2.GaussianBlur(tl,(0,0),12)
    r=np.random.default_rng(4);N=sum(cv2.resize(r.random((H//q+2,W//q+2)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*v for q,v in((60,.4),(18,.3),(6,.2),(2,.1)))
    ht+=(N-.5)*2.2*(fig*.6+.1)
    gx=cv2.Sobel(ht,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(ht,cv2.CV_32F,0,1,ksize=3)/8
    L=np.array([-.45,-.62,.64]);L/=np.linalg.norm(L);z=1/np.sqrt(gx*gx+gy*gy+1)
    lam=(-gx*L[0]-gy*L[1]+L[2])*z;sh=lam/L[2]
    # cast shadow: march toward the light
    sd=np.zeros_like(ht)
    for i in range(1,15):
        M=np.float32([[1,0,i*.6],[0,1,i*.8]]);up=cv2.warpAffine(ht,M,(W,H),borderMode=cv2.BORDER_REPLICATE);sd=np.maximum(sd,up-ht-i*.62)
    sd=cv2.GaussianBlur(np.clip(sd/3.5,0,1),(0,0),1.1)
    ao=np.clip((cv2.GaussianBlur(ht,(0,0),7)-ht)/9,0,1)
    light=np.clip(sh,.38,1.5)*(1-.36*sd)*(1-.3*ao)
    li=light[...,None]
    warm=np.array([.86,.95,1.03],np.float32)
    def lit(a):
        d=np.clip(1-li,0,1);x=a*li;x=x*(1-d*(1-warm*.95));return x
    p0=col;hsv=cv2.cvtColor(p0.astype(np.float32),cv2.COLOR_BGR2HSV);hsv[...,1]=np.clip(hsv[...,1]*1.12,0,1);p0=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)
    stone=t/t.reshape(-1,3).mean(0);ed=1-np.exp(-din/3.0)
    lnp=ln*(1-fig)
    def paint(p,al): 
        al=cv2.GaussianBlur(al.astype(np.float32),(0,0),.7)[...,None];return t*(1-al)+p*al
    res={'bare':lit(t*(1-.06*fig[...,None]))}
    # new: whole coat, clean white, lines redrawn over it
    f=np.clip(p0*np.array([.93,.97,1.0])*1.08,0,1)*(.8+.2*stone)
    res['fresh']=lit(paint(f,np.maximum(fig*(.75+.25*ed)*.97,lnp*.85)))
    big=cv2.resize(r.random((H//170+3,W//170+3)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    g3=cv2.cvtColor(p0.astype(np.float32),cv2.COLOR_BGR2GRAY)[...,None]
    grime=np.clip((big*.6+N*.5-.42)*1.6,0,1)[...,None];top=np.linspace(1,0,H)[:,None,None]**2
    for nme,A in (('worn1',.3),('worn2',.62),('old',1.0)):
        # A is how old: 0 just painted, 1 centuries
        w=np.clip((N*.75+big*.42+tx*2.2-(.18+.40*A**.8))/.12,0,1)
        dull=p0*.62+g3*.2+t*.18
        o=(p0*(1-A)+dull*A)*(np.array([.93,.97,1.0])*(1-A)+np.array([.80,.90,.97])*A)*(.8-.45*A+(.2+.45*A)*stone)
        x=paint(o,np.maximum(fig*w*((.75-.5*A)+(.25+.5*A)*ed)*(.97-.17*A),lnp*w*(.85-.5*A)))
        x=x*(1-np.array([.42,.33,.26])*grime*.55*A)*(1-.22*top*A)
        res[nme]=lit(x)*(1-np.array([.07,.05,.04])*A)
    if not only or 'hacked' in only:res['hacked']=hacked(ht,fig,N,big,res,t)
    for nme,x in res.items():
      if not only or nme in only: cv2.imwrite(f'{out}-{nme}.png',(np.clip(x,0,1)*255).astype(np.uint8))
    0 and cv2.imwrite(f'{out}-mask.png',np.clip(fig*140+lines*115,0,255).astype(np.uint8))
