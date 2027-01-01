# Makes a small animal pack out of a big one, without changing the animals:
#   python3 tools/zoopack.py b13 horse horse foal     ->  real/zoo/horse.glb(.gz) and horse-far.glb(.gz), used with zoo:['horse']
import sys,json,struct,gzip
Z='real/zoo/'
def cut(src,dst,keep):
    d=open(Z+src+'.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+n]);B=d[20+n+8:]
    M={k:{} for k in('nodes','meshes','materials','accessors','bufferViews')};O={k:[] for k in M};bin_=bytearray()
    assert not g.get('images') and not g.get('textures') and not g.get('skins') and not g.get('animations'),'this pack needs more work'
    def view(i):
        m=M['bufferViews']
        if i not in m:
            v=dict(g['bufferViews'][i]);assert not v.get('extensions');a=v.get('byteOffset',0)
            while len(bin_)%4:bin_.append(0)
            v['byteOffset']=len(bin_);bin_.extend(B[a:a+v['byteLength']]);m[i]=len(O['bufferViews']);O['bufferViews'].append(v)
        return m[i]
    def acc(i):
        m=M['accessors']
        if i not in m:
            a=dict(g['accessors'][i]);assert 'sparse' not in a
            if 'bufferView' in a:a['bufferView']=view(a['bufferView'])
            m[i]=len(O['accessors']);O['accessors'].append(a)
        return m[i]
    def mat(i):
        m=M['materials']
        if i not in m:m[i]=len(O['materials']);O['materials'].append(g['materials'][i])
        return m[i]
    def mesh(i):
        m=M['meshes']
        if i not in m:
            x=json.loads(json.dumps(g['meshes'][i]))
            for p in x['primitives']:
                assert not p.get('extensions');p['attributes']={k:acc(v) for k,v in p['attributes'].items()}
                if 'indices' in p:p['indices']=acc(p['indices'])
                if 'material' in p:p['material']=mat(p['material'])
                if 'targets' in p:p['targets']=[{k:acc(v) for k,v in t.items()} for t in p['targets']]
            m[i]=len(O['meshes']);O['meshes'].append(x)
        return m[i]
    def node(i):
        x=dict(g['nodes'][i]);k=len(O['nodes']);O['nodes'].append(x)
        if 'mesh' in x:x['mesh']=mesh(x['mesh'])
        if 'children' in x:x['children']=[node(c) for c in x['children']]
        return k
    S=[]
    for s in g['scenes']:
        if s.get('name') in keep:s=dict(s);s['nodes']=[node(i) for i in s['nodes']];S.append(s)
    assert len(S)==len(keep),[s.get('name') for s in g['scenes']]
    h={k:v for k,v in g.items() if k not in M and k not in('scenes','buffers','scene')};h.update({k:v for k,v in O.items() if v});h['scenes']=S;h['scene']=0
    while len(bin_)%4:bin_.append(0)
    h['buffers']=[{'byteLength':len(bin_)}];J=json.dumps(h,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    out=struct.pack('<4sII',b'glTF',2,12+8+len(J)+8+len(bin_))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(bin_),b'BIN\0')+bytes(bin_)
    open(Z+dst+'.glb','wb').write(out);open(Z+dst+'.glb.gz','wb').write(gzip.compress(out,9,mtime=0));print(dst,len(out)//1024,'KB, packed',len(gzip.compress(out,9))//1024,'KB')
src,dst,*keep=sys.argv[1:];cut(src,dst,keep);cut(src+'-far',dst+'-far',keep)
