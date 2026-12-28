from comp import *
import comp
SC=.2215                           # king scale: 3700px -> ~820
LX0,LX1=52,1232;U0,U1=112,520;L0,L1=560,960;BASE=965
KNAME=['𓄤','𓈍','𓏥']               # nfr-khau
def build(truth):
    comp.rng=np.random.default_rng(7)
    C=ground();comp.FILL[:]=0;R=np.zeros((H,W),np.float32);K=np.zeros_like(R);B=np.zeros_like(R)
    # king, always the same figure
    kx=1235;k=king(SC);ky=BASE-round((3725-60)*SC)
    # right end
    if truth:
        s=.232;m=maat(s);paste(C,m,2362-m[0].shape[1],BASE-m[0].shape[0]+4)
    else:
        s=.2215;q=queen(s);paste(C,q,1745,BASE-q[0].shape[0]+14)
    paste(C,k,kx,ky)
    # left registers
    if truth:
        s=.218;f,a=troop(s);h,w=a.shape;tx,ty=LX1-w-20,U1-round((1835-120)*s)
        cut=round((2610-900)*s)
        X=np.arange(w,dtype=np.float32);
        # the last two men are finished; their poly follows the gap between figures
        pm=np.zeros((h,w),np.uint8);P=(np.array([[2530,150],[2650,250],[2640,460],[2700,560],[2660,800],[2620,1000],[2580,1160],[2640,1230],[2480,1480],[2380,1640],[2440,1760],[2700,1845],[3600,1845],[3600,120],[2530,120]])-[900,120])*s
        cv2.fillPoly(pm,[P.astype(np.int32)],255);pm=cv2.GaussianBlur(pm.astype(np.float32)/255,(0,0),2)
        paste(C,(f,a*pm),tx,ty)
        G=np.zeros_like(R);gs=round(82*s*1.0)
        gx0,gx1=tx+6,tx+round(1640*s)
        for q in range(gx0,gx1,gs):G[U0+34:U1,q]=.42
        for q in range(U1-gs,U0+34,-gs):G[q,gx0:gx1]=.42
        paint_mask(C,G,(196,104,70),6,.8)
        G=np.zeros_like(R)
        for q in range(5):sketch(G,tx-900*s+q*228*s,ty-120*s,s,q)
        paint_mask(C,G,(158,52,28),5,1.0,30,1.2)
        # names of the dead: signs face the way the men march
        cols=[['𓂋','𓈖','𓏥','𓈖','𓀎','𓏥'],['𓇋𓏠','𓈖','𓅓𓄂','𓏏','𓀀'],['𓈖','𓐍','𓏏','𓂡','𓀀'],['𓅃','𓇋𓇋','𓀀','𓐙','𓊤'],['𓎛','𓅱𓇋𓇋','𓀀','𓐙','𓊤'],['𓌸','𓂋','𓇋𓇋','𓀀']]
        cw=78;x=LX0+6
        for j,c in enumerate(cols):
            rect(R,x,U0+4,x+3,U1-18);column(K,c,x+cw/2+1,U0+18,52,cw-8,True,12,U1-20);x+=cw
            if x>tx+5:break
        rect(R,x,U0+4,x+3,U1-18)
        # mourners below
        s=.405;a1=w1(s);a2=w2(s*1.0)
        paste(C,a1,LX0+10,L1-round((1797-900)*s));paste(C,a2,LX0+395,L1-round((1797-1160)*s))
        n2=[['𓇋𓊪','𓅱𓇋𓇋','𓀀','𓐙','𓊤'],['𓎟','𓇋𓏠','𓈖','𓀀','𓐙'],['𓅃','𓈖','𓐍𓏏','𓂡','𓀀'],['𓌸','𓇋𓇋','𓇳','𓀀','𓐙'],['𓊵','𓏏𓊪','𓀀','𓐙','𓊤'],['𓄤','𓊵','𓏏𓊪','𓀀','𓐙'],['𓎛','𓅱𓇋𓇋','𓀀','𓐙','𓊤']]
        x=LX0+620
        for c in n2:
            rect(R,x,L0+6,x+3,L1-16);column(K,c,x+cw/2+1,L0+20,52,cw-8,True,12);x+=cw
        rect(R,x,L0+6,x+3,L1-16)
    else:
        s=.218;f,a=troop(s);h,w=a.shape;tx,ty=LX1-w-20,U1-round((1835-120)*s)
        hs=.158;hh=horse(hs);paste(C,hh,LX0+6,U1-round((2345-170)*hs));paste(C,(f,a),tx,ty)
        s=1.335
        p=huy((916,298,1256,586),s,[[930,300],[1240,300],[1252,400],[1250,584],[925,584],[920,450]]);paste(C,p,LX0-4,L1-p[0].shape[0]+8)
        p=huy((1868,344,2135,592),s,[[1872,400],[1890,350],[1945,346],[1985,380],[2015,350],[2040,368],[2038,410],[1985,480],[2020,500],[2050,488],[2085,505],[2095,555],[2133,570],[2133,590],[1872,590]]);paste(C,p,LX0+430,L1-p[0].shape[0]+8)
        g=huy((2440,318,2806,510),1.13,[[2443,322],[2800,328],[2802,506],[2443,506]]);paste(C,g,LX0+766,L1-g[0].shape[0]+4)
        # 'tribute of vile... ' kept to the plain, well attested phrase: inw n kash
        x=LX0+790
        for c in (['𓏎','𓈖𓏌','𓅱𓏥'],['𓈖','𓎡𓄿','𓈙','𓈉'],['𓋞','𓏥']):
            rect(R,x,L0+6,x+3,L0+158);column(K,c,x+52,L0+16,36,82,True,7);x+=104
        rect(R,x,L0+6,x+3,L0+158)
        paint=None
    # register lines
    LN=np.zeros_like(R)
    for y in (U1,L1):rect(LN,LX0-4,y,LX1-6 if y==U1 else W-40,y+6)
    # king's label
    cx=1322;cartouche(K,KNAME,cx,118,70,172,50)
    column(B,['𓇓𓏏','𓆤𓏏'],1322+82,124,40,70);column(B,['𓏙𓋹'],1322+82,232,44,72)
    if truth: column(K,['𓌳','𓂝𓏏','𓆇'],0+1795,0+118,1,1) if False else None
    else:
        x=2085
        for c in (['𓎟','𓇿𓇿','𓉻𓂝','𓈖','𓐍𓏏','𓂡','𓏥'],['𓏎','𓈖𓏌','𓅱','𓏥','𓈖','𓎡𓄿','𓈙','𓈉'],['𓏙𓋹','𓇋𓏠','𓈖','𓇳','𓎟','𓇿𓇿']):
            rect(R,x,118,x+3,BASE-330);column(K,c,x+44,132,50,78,False,12);x+=88
        rect(R,x,118,x+3,BASE-330)
    paint_mask(C,R,RED,11,.85,40,1.6);paint_mask(C,LN,BLK,14,.9,60,1.5);paint_mask(C,comp.FILL,(58,84,94),12,.86);paint_mask(C,K,BLK,12);paint_mask(C,B,(44,74,92),12)
    # borders
    bh=56;C[24:24+bh,30:W-30]=band(W-60,bh);b2=band(W-60,bh);C[H-24-bh+6:H-24+6,30:W-30]=b2[:,::-1]
    for y in(20,82,):C[y:y+4,30:W-30]=C[y:y+4,30:W-30]*.3+np.array(BLK)*.7
    crack(C,[(24,596),(420,640),(980,618),(1500,662),(2000,628),(2376,668)],4);crack(C,[(1120,60),(1150,330),(1110,620)],9) if 0 else None
    losses(C,[(1150,96,78,50),(60,985,85,60),(2345,72,60,60),(1690,1000,70,42),(640,1010,60,34),(2372,600,46,70)]+([] if truth else [(1880,955,95,34)]))
    # one skin over everything: shared grain, tone, slight softness; ragged outer edge
    n=noise(.8,.8,2.4)+noise(120,90,3)
    C+=n[...,None]
    C=np.clip(C,0,255);l=C.mean(2,keepdims=True);C=l+(C-l)*.95
    C=C*np.array([1.015,.985,.93])
    e=np.zeros((H,W),np.float32);e[16:H-16,20:W-20]=1;e=cv2.GaussianBlur(e,(0,0),5)+noise(9,9,.13)+noise(2.5,2.5,.06);e=np.clip((e-.5)*9,0,1)[...,None]
    bg=np.array([233,222,200],np.float32)+noise(1,1,1.5)[...,None]
    C=C*e+bg*(1-e)
    return Image.fromarray(np.clip(C,0,255).astype(np.uint8))
if __name__=='__main__':
    for t in([int(x) for x in sys.argv[1:]] or (1,0)):build(t).save('truth.png' if t else 'lie.png')
