"""Genera mallas originales de anillos facetados, sin texturas externas."""
import json
import math
import struct
from pathlib import Path

destino=Path(__file__).resolve().parents[1]/'aventura/modelos'
def modelar(nombre):
    ciervo=nombre=="ciervo"
    rata=nombre=="rata"
    vertices,caras=[],[]
    pelaje=0xa3562f if ciervo else 0xe36019
    crema,negro=0xffe6ae,0x2c2127

    if rata: pelaje,crema=0x665370,0xffafa6
    if nombre=="lobo": pelaje,crema=0x394258,0xb9d2d6

    def anillos(filas,color,n=7,vertical=False):
        # Centro y dos radios para cada sección transversal.
        inicio=len(vertices)
        for j,(x,y,z,a,b) in enumerate(filas):
            for i in range(n):
                t=2*math.pi*i/n
                u,v=a*math.cos(t),b*math.sin(t)
                vertices.append(((x+u,y if vertical else y+v,z+v if vertical else z),color))
                if j:
                    k=inicio+j*n+i
                    l=inicio+j*n+(i+1)%n
                    caras.extend([k-n,l-n,k,l-n,l,k])
        for base in [inicio,len(vertices)-n]:
            for i in range(1,n-1):
                caras.extend([base,base+i,base+i+1])

    h=1.07 if ciervo else .58
    anillos([(0,h,-.66,.13,.18),(0,h,-.42,.32,.35),(0,h,.13,.25,.29),
             (0,h,.48,.31,.37),(0,h,.65,.17,.24)],pelaje,9)
    cuello=.7 if ciervo else .32
    y=h+cuello
    anillos([(0,h,.4,.28,.28),(0,h+.2,.53,.24,.26),(0,y,.72,.17,.21)],pelaje,8,True)
    anillos([(0,h-.23,.62,.05,.03),(0,h+.08,.72,.21,.07),(0,y,.91,.12,.05)],crema,6,True)
    anillos([(0,y,.47,.14,.16),(0,y+.05,.72,.33,.29),(0,y,.94,.24,.21),
             (0,y-.07,1.19,.09,.08)],pelaje,8)
    anillos([(0,y-.06,1.17,.1,.08),(0,y-.06,1.24,.07,.055)],negro)
    for s in (-1,1):
        for z in (-.44,.43):
            x=s*.17
            anillos([(x,.02,z+.04,.08,.11),(x,.15,z,.067,.065),
                     (x,h*.53,z-.045,.06,.07)],negro,5,True)
            anillos([(x,h*.5,z-.045,.06,.07),(x,h-.16,z,.13,.14),(x,h,z,.115,.14)],pelaje,6,True)
        if rata:
            anillos([(s*.27,y+.27,.59,.19,.19),(s*.27,y+.27,.71,.2,.2)],pelaje,10)
            anillos([(s*.27,y+.27,.71,.14,.14),(s*.27,y+.27,.73,.14,.14)],crema,10)
            for dy in (-.09,0,.09):
                anillos([(0,y-.08,1.12,.014,.014),(s*.49,y-.06+dy,1.18,.007,.007)],0xffffff,4)
        else:
            anillos([(s*.17,y+.19,.7,.145,.1),(s*.29,y+.33,.67,.11,.07),
                     (s*.37,y+.53,.59,.01,.01)],pelaje,5,True)
            anillos([(s*.18,y+.2,.783,.075,.025),(s*.34,y+.46,.65,.01,.01)],negro,4,True)
        anillos([(s*.172,y+.065,.981,.046,.059),(s*.172,y+.065,1.01,.029,.04)],negro)
        anillos([(s*.19,y-.15,.81,.14,.08),(s*.12,y-.12,1.12,.066,.06)],crema)
        if ciervo:
            for lado in (0,1):
                anillos([(s*.12,y+.2,.63,.047,.05),(s*.23,y+.6,.53,.034,.035),
                         (s*(.52-lado*.38),y+.88,.46,.009,.009)],0x593629,5,True)
    if ciervo:
        anillos([(0,h+.12,-.6,.13,.19),(0,h+.22,-.85,.02,.04)],crema)
    elif rata:
        anillos([(0,h,-.5,.05,.05),(.2,.24,-.84,.045,.045),(.38,.09,-1.35,.035,.035),(.16,.25,-1.66,.01,.01)],crema)
    else:
        if nombre=="lobo":
            for i in range(7):
                a=math.pi*i/6
                anillos([(.28*math.cos(a),h+.35*math.sin(a),.47,.18,.18),
                         (.47*math.cos(a),h+.6*math.sin(a),.13,.02,.02)],0x252945,5)
        anillos([(0,h,-.5,.15,.19),(.1,h-.1,-.97,.24,.25),(.29,h+.12,-1.36,.18,.21)],pelaje)
        anillos([(.29,h+.12,-1.36,.18,.21),(.4,h+.43,-1.62,.02,.02)],crema)
    datos=bytearray()
    vistas,accesos=[],[]
    def incluir(valores,tipo,formato,componente):
        inicio=len(datos)
        for v in valores:
            datos.extend(struct.pack('<'+formato,*v))
        vistas.append(dict(buffer=0,byteOffset=inicio,byteLength=len(datos)-inicio))
        accesos.append(dict(bufferView=len(vistas)-1,componentType=componente,count=len(valores),type=tipo))
        datos.extend(bytes(-len(datos)%4))
    posiciones=[v for v,c in vertices]
    incluir(posiciones,'VEC3','fff',5126)
    accesos[0].update(min=list(map(min,zip(*posiciones))),max=list(map(max,zip(*posiciones))))
    incluir([tuple(round(255*(((c>>s)&255)/255)**2.2) for s in (16,8,0))+(255,) for v,c in vertices],'VEC4','BBBB',5121)
    accesos[1]['normalized']=True
    incluir([(i,) for i in caras],'SCALAR','H',5123)
    doc=dict(asset=dict(version='2.0',generator='Reinos de las Letras'),scene=0,scenes=[dict(nodes=[0])],
             nodes=[dict(mesh=0)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,COLOR_0=1),indices=2,material=0)])],
             materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=1))],
             buffers=[dict(byteLength=len(datos))],bufferViews=vistas,accessors=accesos)
    j=json.dumps(doc,separators=(',',':')).encode()
    j+=b' '*(-len(j)%4)
    archivo=struct.pack('<4sIII4s',b'glTF',2,len(j)+len(datos)+28,len(j),b'JSON')+j+struct.pack('<I4s',len(datos),b'BIN\0')+datos
    (destino/(nombre+'.glb')).write_bytes(archivo)

for nombre in ('ciervo','zorro','rata','lobo'):
    modelar(nombre)
