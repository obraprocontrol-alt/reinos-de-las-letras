"""Mallas originales del Alba. Ejecutar con numpy, scipy y Pillow."""
import math, random
from pathlib import Path
import numpy as np
from scipy.spatial import ConvexHull, cKDTree
from scipy.ndimage import gaussian_filter
from PIL import Image
from malla import guardar,v,vertices,colores,indices

out=Path(__file__).resolve().parents[1]/'aventura/modelos/alba'
rnd=random.Random(129)
r=rnd.uniform
gen=np.random.default_rng(771)
def textura():
    n=512
    # Textura repetible: grano, musgo, piedra y microdetalle de las juntas.
    def ruido(sigma):
        a=gaussian_filter(gen.normal(size=(n,n)),sigma,mode='wrap')
        return a/a.std()
    coords=np.indices((n,n)).reshape(2,-1).T
    pos=(np.indices((18,14)).reshape(2,-1).T+gen.uniform(-.36,.36,(252,2)))*[n/18,n/14]
    pos[:,1]+=pos[:,0]%2*6
    d,k=cKDTree(pos%n,boxsize=n).query(coords,k=2)
    gap=(d[:,1]-d[:,0]).reshape(n,n)
    grano=ruido(.6)
    musgo=ruido(16)*.4+ruido(4)*.26+ruido(1.25)*.23
    piedra=gen.uniform(.72,1.03,len(pos))[k[:,0]].reshape(n,n)
    piedra*=1-.42*np.clip(1-(gap+grano*.9)/3,0,1)
    piedra+=.047*grano+.06*musgo
    rgb=np.stack([.73+.17*musgo+.055*grano,piedra,.55+.14*ruido(7)+.11*grano],axis=2)
    Image.fromarray((rgb.clip(0,1)*255).astype('uint8')).save(out/'suelo.webp',quality=87)

def rama(filas,n=7):
    for j,(x,y,z,w) in enumerate(filas):
        inicio=len(vertices)
        for i in range(n):
            a=i*math.tau/n+.17*j
            f=r(.78,1.14)*w
            v([x+f*math.cos(a),y,z+f*math.sin(a)],0x72412c,(.66+.43*(i%2))*(.65+.35*j))
            if j:
                u=inicio+i;t=inicio+(i+1)%n
                indices.extend([u-n,u,t,t,t-n,u-n])
def copa(x,y,z,w,h,c):
    puntos=gen.normal(size=(23,3))
    puntos/=np.linalg.norm(puntos,axis=1)[:,None]
    puntos*=gen.uniform(.74,1.21,(len(puntos),1))
    inicio=len(vertices)
    for a,b,d in puntos:
        v((x+w*a,y+h*b,z+w*d),c,.78+.41*b)
    for cara in ConvexHull(puntos).simplices:
        a,b,d=puntos[cara]
        if np.dot(np.cross(b-a,d-a),a)<0:cara=cara[::-1]
        indices.extend((inicio+cara).tolist())
    for j in range(21):
        a=r(0,math.tau);b=r(-.65,.95);f=w*math.sqrt(1-b*b)
        p=np.array([x+math.cos(a)*f,y+h*b,z+math.sin(a)*f])
        l=w*r(.12,.35)
        i=v(p+[0,-l*.26,0],c,.67)
        v(p+[-l*.58,l*.5,l*.2],c,1.1)
        v(p+[l*.35,l,-l*.32],c,1.6)
        v(p+[l*.55,l*.38,0],c,1.4)
        indices.extend([i,i+1,i+2,i,i+2,i+3])
def roble(col):
    rama([(0,-.62,0,1.05),(.07,.5,0,.72),(-.24,2,.16,.47),(.16,3.4,0,.43),(.36,5,.06,.23),(.01,7,0,.04)],11)
    for i in range(8):
        a=i*math.tau/8
        u,w=math.cos(a),math.sin(a)
        rama([(u*r(1.4,2.1),-.22,w*1.8,.25),(u*.87,.36,w*.87,.37),(u*.29,1.45,w*.29,.16)],5)
        b=3.85+(i%3)*.77
        rama([(0,b-1.68,0,.31),(u*.89,b-1,w*.89,.26),(u*1.78,b-.51,w*1.78,.17),(u*2.36,b+.7,w*2.36,.1)])
        for j in range(3):
            copa(u*(1.64+j*.5)+r(-.57,.57),b+1.17-j*.33+r(-.4,.4),w*(1.64+j*.5)+r(-.55,.55),r(1.06,1.73),r(.81,1.41),rnd.choice(col))
    for j in range(6):copa(r(-1.2,1.2),r(6,7.65),r(-1.25,1.25),1.9,1.42,col[-1])
def abeto():
    rama([(0,-.45,0,.51),(0,1,0,.31),(.13,6,0,.22),(0,10,0,.07)])
    for j in range(6):
        for i in range(9):
            a=i*math.tau/9+j
            k=v((0,4.5+j*1.27,0),0x589b53)
            for m in range(5):
                b=a+(m-2)*.24
                f=(2.3-j*.31)*r(.87,1.2)
                v((math.cos(b)*f,1.7+j*1.39+.3*(m%2),math.sin(b)*f),[0x134c41,0x25664a,0x367a4d][(j+i)%3])
                if m:indices.extend([k,k+m+1,k+m])
for nombre,paleta in [('fresno',[0x438540,0x6da331,0x317448,0x9cbb3c]),('arce',[0xba4526,0xf88627,0xe95c21,0xffb73a]),('abeto',[])]:
    vertices.clear();colores.clear();indices.clear()
    if paleta:roble(paleta)
    else:abeto()
    guardar(nombre)
textura()
