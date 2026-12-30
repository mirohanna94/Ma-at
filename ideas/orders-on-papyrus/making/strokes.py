# hieroglyph -> pen strokes (centre lines), so that a pen can write it
import json,sys,unicodedata,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from skimage.morphology import skeletonize
from scipy.ndimage import distance_transform_edt,gaussian_filter1d
F='/tmp/pap/dl/package/400Regular/NotoSansEgyptianHieroglyphs_400Regular.ttf'
S=300
font=ImageFont.truetype(F,S)
def trace(ch):
    im=Image.new('L',(900,700));ImageDraw.Draw(im).text((150,450),ch,font=font,fill=255,anchor='ls')
    b=im.getbbox();a=np.array(im.crop((b[0]-3,b[1]-3,b[2]+3,b[3]+3)))>120
    d=distance_transform_edt(a);k=skeletonize(a)
    pts=set(zip(*np.nonzero(k)[::-1]))
    N=[(1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)]
    def nb(p,s): 
        r=[(p[0]+x,p[1]+y) for x,y in N]; r=[q for q in r if q in s]
        # drop diagonal if an orthogonal neighbour already leads there
        o=[q for q in r if q[0]==p[0] or q[1]==p[1]]
        return o+[q for q in r if q not in o and not any(abs(q[0]-z[0])+abs(q[1]-z[1])==1 for z in o)]
    deg={p:len(nb(p,pts)) for p in pts}
    left=set(pts);out=[]
    def walk(p):
        line=[p];left.discard(p)
        while True:
            c=[q for q in nb(line[-1],pts) if q in left]
            if not c: 
                break
            if len(line)>3:
                i=max(0,len(line)-9);dx,dy=line[-1][0]-line[i][0],line[-1][1]-line[i][1]
                L=math.hypot(dx,dy) or 1
                def cos(q):
                    e=q
                    # look ahead a few pixels
                    seen={q,line[-1]}
                    for _ in range(6):
                        m=[z for z in nb(e,pts) if z in left and z not in seen]
                        if not m:break
                        e=m[0];seen.add(e)
                    vx,vy=e[0]-line[-1][0],e[1]-line[-1][1]
                    return (vx*dx+vy*dy)/((math.hypot(vx,vy) or 1)*L)
                q=max(c,key=cos)
                if cos(q)<-0.2: break
            else: q=c[0]
            line.append(q);left.discard(q)
        return line
    while left:
        ends=[p for p in left if deg[p]==1 or len([q for q in nb(p,pts) if q in left])==1]
        p=min(ends or left,key=lambda q:q[1]*1.0+q[0]*.6)
        l=walk(p)
        # join the start back to a neighbouring written point so there are no gaps
        for end in (0,-1):
            z=l[end];m=[q for q in nb(z,pts) if q not in l and q not in left]
            if m: l.insert(0,m[0]) if end==0 else l.append(m[0])
        if len(l)>1 and l[0]!=l[-1] and len(l)>12 and max(abs(l[0][0]-l[-1][0]),abs(l[0][1]-l[-1][1]))<=2: l.append(l[0])
        if len(l)>7 or (len(l)>=1 and d[l[0][1],l[0][0]]>7): out.append(l)
    # nearest next stroke, starting at the top left
    order=[];cur=(0,0)
    while out:
        def cost(l,r):
            s=l[-1] if r else l[0];return math.hypot(s[0]-cur[0],s[1]-cur[1])+s[1]*.5
        i,r=min(((i,r) for i in range(len(out)) for r in (0,1)),key=lambda t:cost(out[t[0]],t[1]))
        l=out.pop(i);l=l[::-1] if r else l;order.append(l);cur=l[-1]
    res=[]
    for l in order:
        x=np.array([p[0] for p in l],float);y=np.array([p[1] for p in l],float);r=np.array([d[p[1],p[0]] for p in l])
        closed=l[0]==l[-1]
        if len(l)>9:
            x2,y2=(gaussian_filter1d(v,2.2,mode='nearest') for v in (x,y))
            x2[0],y2[0],x2[-1],y2[-1]=x[0],y[0],x[-1],y[-1];x,y=x2,y2
        idx=sorted(set(list(range(0,len(l),5))+[len(l)-1]))
        res.append([v for i in idx for v in (round(float(x[i])),round(float(y[i])),round(float(r[i]),1))])
    return {'w':a.shape[1],'h':a.shape[0],'s':res}
if __name__=='__main__':
    chars=''.join(dict.fromkeys(open('/tmp/pap/signs.txt').read().split()and ''.join(open('/tmp/pap/signs.txt').read().split())))
    J={}
    for c in chars:
        J[c]=trace(c);print(c,unicodedata.name(c)[-5:],len(J[c]['s']),end='; ')
    json.dump(J,open('/tmp/pap/strokes.json','w'),ensure_ascii=False,separators=(',',':'))
    W=Image.new('RGB',(1600,((len(chars)+13)//14)*230),'white');D=ImageDraw.Draw(W)
    small=ImageFont.load_default()
    for k,c in enumerate(chars):
        g=J[c];s=min(100/g['w'],100/g['h'],.55);ox,oy=k%14*114+6,k//14*230+4
        for q in g['s']:
            P=[(ox+q[i]*s,oy+q[i+1]*s) for i in range(0,len(q),3)]
            D.line(P if len(P)>1 else P*2,fill='black',width=3)
        im=Image.new('RGB',(1,1));
        f2=ImageFont.truetype(F,int(S*s));D.text((ox,oy+108),c,font=f2,fill='#a33',anchor='lt')
        D.text((ox,oy+214),unicodedata.name(c)[-5:],fill='blue',font=small)
    W.save('/tmp/pap/x/st.png')
