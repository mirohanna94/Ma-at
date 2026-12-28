import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from pack import load,A
import numpy as np,json
CAT=json.load(open(A+'catalog.json'))
def body():
    m,a=load('base.pack');P=a['positions'].reshape(-1,3).astype(float).copy()
    tm,t=load('targets.pack')
    x=(t['xlo'].astype(int)|(t['xhi'].astype(int)<<8));y=(t['ylo'].astype(int)|(t['yhi'].astype(int)<<8));z=(t['zlo'].astype(int)|(t['zhi'].astype(int)<<8))
    sg=lambda v:np.where(v>32767,v-65536,v)
    x,y,z=sg(x),sg(y),sg(z)
    def ap(n,w):
        o,l,sc=tm['targets'][n];i=t['idx'][o:o+l]
        P[i]+=w*sc*np.stack([x[o:o+l],y[o:o+l],z[o:o+l]],1)
    # a grown woman of about thirty
    for k,w in(('macrodetails/african-female-young',.45),('macrodetails/caucasian-female-young',.45),('macrodetails/african-female-old',.05),('macrodetails/caucasian-female-old',.05),('macrodetails/universal-female-young-averagemuscle-averageweight',.6),('macrodetails/universal-female-young-averagemuscle-minweight',.3),('macrodetails/universal-female-old-averagemuscle-averageweight',.1)):ap(k,w)
    return m,a,P
def pose(m,a,P,aims,extra={}):
    J={k:P[v].mean(0) for k,v in m['joints'].items()}
    B=m['bones'];idx={b['name']:i for i,b in enumerate(B)}
    G=[None]*len(B)
    def rod(u,v):
        u=u/np.linalg.norm(u);v=v/np.linalg.norm(v);c=u@v;w=np.cross(u,v)
        K=np.array([[0,-w[2],w[1]],[w[2],0,-w[0]],[-w[1],w[0],0]]);return np.eye(3)+K+K@K/(1+c)
    def rot(ax,an):
        ax=np.array(ax,float);ax/=np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);an=np.radians(an)
        return np.eye(3)+np.sin(an)*K+(1-np.cos(an))*K@K
    def g(i):
        if G[i] is not None:return G[i]
        b=B[i];h=J[b['head']];R0,t0=(np.eye(3),np.zeros(3)) if not b.get('parent') else g(idx[b['parent']])
        R=R0
        if b['name'] in aims:
            v=R0@(J[b['tail']]-h);R=rod(v,np.array(aims[b['name']],float))@R0
        for ax,an in extra.get(b['name'],[]):R=rot(ax,an)@R
        p=R0@h+t0;G[i]=(R,p-R@h);return G[i]
    for i in range(len(B)):g(i)
    R=np.array([x[0] for x in G]);T=np.array([x[1] for x in G])
    n=np.repeat(np.arange(len(P)),np.diff(a['wOff'].astype(int)));w=a['wVal'].astype(float)
    bi=a['wBone'].astype(int);v=np.einsum('nij,nj->ni',R[bi],P[n])+T[bi]
    Q=np.zeros_like(P);np.add.at(Q,n,v*w[:,None]);s=np.bincount(n,w,len(P));Q/=s[:,None]
    # strongest bone of each vertex
    dom=np.zeros(len(P),int);best=np.zeros(len(P));
    for k in range(len(n)):
        if w[k]>best[n[k]]:best[n[k]]=w[k];dom[n[k]]=bi[k]
    names=np.array([b['name'] for b in B])
    return Q,names[dom],{b['name']:G[i][0]@J[b['head']]+G[i][1] for i,b in enumerate(B)}
def proxy(f,P):
    m,a=load('proxies/'+f+'.pack');r=a['refs'].reshape(-1,3).astype(int);w=a['weights'].reshape(-1,3);o=a['offsets'].reshape(-1,3).astype(float)
    sc=np.array([abs(P[i,k]-P[j,k])/d for k,(i,j,d) in enumerate(m['scale'])])
    return m,a,(P[r]*w[...,None]).sum(1)+o*sc
