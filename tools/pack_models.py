#!/usr/bin/env python3
"""Gabungkan model glTF (CC0) menjadi satu berkas ringkas per pulau: tools/pack_models.py <folder gltf> <keluaran.json> nama1 nama2 ...
Tiap model dilebur jadi satu bentuk (posisi, normal, uv, indeks) dengan transformasi simpul sudah diterapkan."""
import json,sys,base64,os,struct
import numpy as np
CT={5120:'b',5121:'B',5122:'h',5123:'H',5125:'I',5126:'f'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(d,bufs,i):
    a=d['accessors'][i];bv=d['bufferViews'][a['bufferView']];n=NC[a['type']];dt=np.dtype('<'+CT[a['componentType']])
    off=bv.get('byteOffset',0)+a.get('byteOffset',0);st=bv.get('byteStride',0);raw=bufs[bv['buffer']]
    if st and st!=dt.itemsize*n:
        out=np.zeros((a['count'],n),dt)
        for k in range(a['count']):out[k]=np.frombuffer(raw,dt,n,off+k*st)
    else:out=np.frombuffer(raw,dt,a['count']*n,off).reshape(a['count'],n)
    if a.get('normalized'):out=out.astype('f4')/np.iinfo(dt).max
    return out
def mat(n):
    if 'matrix' in n:return np.array(n['matrix'],'f8').reshape(4,4).T
    T=np.eye(4);T[:3,3]=n.get('translation',[0,0,0]);x,y,z,w=n.get('rotation',[0,0,0,1])
    R=np.eye(4);R[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
    S=np.diag(list(n.get('scale',[1,1,1]))+[1]);return T@R@S
def conv(path):
    d=json.load(open(path));base=os.path.dirname(path);bufs=[open(os.path.join(base,b['uri']),'rb').read() for b in d['buffers']]
    P=[];N=[];U=[];I=[];cnt=0
    def walk(ni,M):
        nonlocal cnt
        n=d['nodes'][ni];M=M@mat(n)
        if 'mesh' in n:
            for pr in d['meshes'][n['mesh']]['primitives']:
                at=pr['attributes'];p=acc(d,bufs,at['POSITION']).astype('f8');nn=acc(d,bufs,at['NORMAL']).astype('f8') if 'NORMAL' in at else np.zeros_like(p)
                uv=acc(d,bufs,at['TEXCOORD_0']).astype('f4') if 'TEXCOORD_0' in at else np.zeros((len(p),2),'f4')
                idx=acc(d,bufs,pr['indices']).reshape(-1).astype('u4') if 'indices' in pr else np.arange(len(p),dtype='u4')
                p=(M@np.c_[p,np.ones(len(p))].T).T[:,:3];nm=np.linalg.inv(M[:3,:3]).T;nn=(nm@nn.T).T;l=np.linalg.norm(nn,axis=1,keepdims=True);l[l==0]=1;nn/=l
                P.append(p);N.append(nn);U.append(uv);I.append(idx+cnt);cnt+=len(p)
        for c in n.get('children',[]):walk(c,M)
    for r in d['scenes'][d.get('scene',0)]['nodes']:walk(r,np.eye(4))
    P=np.vstack(P).astype('f4');N=np.vstack(N);U=np.vstack(U).astype('f4');I=np.concatenate(I)
    assert len(P)<65536,path
    b=lambda a:base64.b64encode(a.tobytes()).decode()
    return {'p':b(np.round(P,3).astype('<f4')),'n':b(np.clip(np.round(N*127),-127,127).astype('i1')),'u':b(np.round(U,4).astype('<f4')),'i':b(I.astype('<u2')),'bb':[round(float(v),2) for v in list(P.min(0))+list(P.max(0))],'v':len(P),'t':len(I)//3}
if __name__=='__main__':
    src,out=sys.argv[1],sys.argv[2];M={}
    for n in sys.argv[3:]:
        M[n]=conv(os.path.join(src,n+'.gltf'));print(n,M[n]['v'],'titik',M[n]['t'],'segitiga','kotak',M[n]['bb'])
    json.dump({'m':M},open(out,'w'),separators=(',',':'));print(out,os.path.getsize(out),'byte')
