import gzip,json,os,struct,numpy as np
A=os.environ.get('WORK','/tmp/palace-room')+'/body/'
def load(f):
    b=gzip.decompress(open(A+f,'rb').read()); n=struct.unpack('<I',b[4:8])[0]
    o=json.loads(b[8:8+n].decode().rstrip('\0 ')); base=(8+n+3)//4*4
    if (len(b)-base)<0: raise Exception
    arr={}
    for a in o['arrays']:
        t=dict(Float32Array='<f4',Uint32Array='<u4',Uint16Array='<u2',Int16Array='<i2',Uint8Array='u1')[a['type']]
        arr[a['name']]=np.frombuffer(b,t,a['length'],base+a['offset'])
    return o['meta'],arr
