import numpy as np
import json, struct
from pathlib import Path
out=Path(__file__).resolve().parents[1]/"aventura/modelos/alba"
vertices=[]
colores=[]
indices=[]
def guardar(nombre):
    data=bytearray()
    views=[];acc=[]
    def atributo(array,dtype,tipo,componente):
        a=np.asarray(array,dtype=dtype)
        views.append(dict(buffer=0,byteOffset=len(data),byteLength=a.nbytes))
        acc.append(dict(bufferView=len(views)-1,componentType=componente,count=len(a),type=tipo))
        data.extend(a.tobytes());data.extend(bytes(-len(data)%4))
    atributo(vertices,'<f4','VEC3',5126)
    acc[0].update(min=np.min(vertices,0).tolist(),max=np.max(vertices,0).tolist())
    atributo(colores,'uint8','VEC4',5121)
    acc[1]['normalized']=True
    atributo(indices,'<u2','SCALAR',5123)
    doc=dict(asset=dict(version='2.0',generator='Alba'),scene=0,scenes=[dict(nodes=[0])],
        nodes=[dict(mesh=0,name=nombre)],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=1))],
        meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,COLOR_0=1),indices=2,material=0)])],
        buffers=[dict(byteLength=len(data))],bufferViews=views,accessors=acc)
    j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    (out/(nombre+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(j)+len(data)+28,len(j),b'JSON')+j+struct.pack('<I4s',len(data),b'BIN\0')+data)
def v(p,c,luz=1):
    vertices.append(p)
    colores.append([min(255,int(255*((c>>s&255)/255)**2.2*luz)) for s in (16,8,0)]+[255])
    return len(vertices)-1
