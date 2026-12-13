"""Mallas originales de fauna fantástica por secciones, con luz en los vértices."""
from math import sin,cos,tau
import numpy as np
from malla import guardar,v,vertices,colores,indices

oro=0xffb531
noche=0x19152e
hielo=0x8befff
marfil=0xffefd2
def piel(c,filas,n=9):
    for j,(x,y,z,w,h) in enumerate(filas):
        k=len(vertices)
        for i in range(n):
            a=tau*i/n
            v((x+w*cos(a),y+h*sin(a),z),c,.85+.29*sin(a))
            if j:
                u=k+i;l=k+(i+1)%n
                indices.extend([u-n,l-n,l,l,u,u-n])
def volumen(c,x,y,z,w,h,d,n=9):
    piel(c,[(x,y,z+d*sin(t),w*cos(t),h*cos(t)) for t in np.linspace(-tau/4,tau/4,7)],n)
def curva(c,*filas,n=7):
    # Secciones perpendiculares a la tangente, incluso en astas y colas curvas.
    anterior=np.array([1.,0.,0.])
    for j,(*p,r) in enumerate(filas):
        eje=np.subtract(filas[min(j+1,len(filas)-1)][:3],filas[max(0,j-1)][:3])
        eje=eje/np.linalg.norm(eje)
        if abs(anterior@eje)>.99:anterior=np.roll(eje,1)
        lateral=np.cross(eje,anterior)
        lateral/=np.linalg.norm(lateral)
        anterior=np.cross(lateral,eje)
        k=len(vertices)
        for i in range(n):
            a=tau*i/n
            v(p+r*(cos(a)*anterior+sin(a)*lateral),c,.85+.14*cos(a))
            if j:
                u=k+i;l=k+(i+1)%n
                indices.extend([u-n,l-n,l,l,u,u-n])
def ojos(y,z,d,r,c=oro):
    for s in [-1,1]:
        volumen(c,s*d,y,z,r,r*1.15,r*.65)
        volumen(noche,s*d,y,z+r*.4,r*.57,r*.87,r*.49)
        volumen(marfil,s*d-.02,y+r*.4,z+r*.83,r*.25,r*.25,r*.2,6)
def fin(nombre):
    guardar(nombre)
    vertices.clear();colores.clear();indices.clear()

for escorpion in (True,False):
    c=0x9b342c if escorpion else 0x126085
    volumen(noche,0,.61,0,.69,.49,.87)
    for j in range(5):
        volumen(c if j%2 else oro,0,.76,-.7+j*.28,.62+.09*sin(j),.45,.25)
    volumen(c,0,.68,.66,.58,.45,.38)
    ojos(.73,.96,.26,.13,hielo)
    for s in [-1,1]:
        for j in range(4):
            z=-.62+j*.37
            curva(c,(s*.42,.58,z,.13),(s*.94,.7,z,.12),(s*1.16,.36,z*1.3,.09),(s*1.19,0,z*1.65,.01))
            volumen(oro,s*.94,.69,z,.14,.13,.14)
        if escorpion:
            curva(c,(s*.49,.5,.51,.14),(s*1.15,.43,1,.21),(s*1.03,.71,1.35,.13))
            volumen(c,s*1.03,.74,1.43,.36,.36,.41)
            for a in [-1,1]:
                curva(oro,(s*1.03,.75+a*.16,1.58,.16),(s*.95,.75+a*.23,1.89,.11),(s*.81,.75+a*.08,2.05,.004))
        else:
            volumen(0x25b1ac,s*.34,.91,-.18,.39,.43,.78)
    if escorpion:
        for j in range(10):
            a=j*.32
            volumen(c if j%3 else oro,0,1.59-cos(a),-.71-.75*sin(a)+j*.067,.26,.29,.28)
        curva(oro,(0,2.55,-.32,.24),(0,2.56,.28,.21),(0,2.17,.57,0))
    else:curva(oro,(0,.84,.85,.18),(0,1.26,1.14,.14),(0,1.62,1,0))
    fin('escorpion' if escorpion else 'escarabajo')

for nombre,c,p in [('buho',0x4165ab,hielo),('dragon',0x332052,0xc25cfc),('murcielago',0x463667,0xed88c4)]:
    ave=nombre=='buho'
    volumen(c,0,1,0,.56,.76,.47)
    volumen(p,0,.89,.26,.41,.55,.26)
    volumen(c,0,1.59,.25,.73,.61,.61)
    for s in [-1,1]:
        curva(c,(s*.38,1.85,.21,.29),(s*.62,2.14,.1,.19),(s*.76,2.5,-.1,0))
        volumen(p,s*.3,1.65,.69,.32,.35,.12)
        curva(p,(s*.27,1.19,0,.22),(s*1.14,1.85,-.2,.11),(s*1.86,1.55,-.4,.01))
        for j in range(8):
            f=j/7
            x=s*(.37+f*1.36)
            y=1.13+.67*sin(f*2.57)
            curva(c if j%2 else p,(x,y,-.22,.025),(x+s*.19,y-.26,-.33,.216),
                  (x+s*.35,y-.88+.54*f,-.61-.2*f,0),n=5)
        curva(oro,(s*.24,.5,0,.12),(s*.23,.24,.23,.14),(s*.23,.25,.49,.02))
    ojos(1.61,.81,.31,.2)
    if nombre=='dragon':
        for s in [-1,1]:
            curva(oro,(s*.32,1.99,.26,.15),(s*.44,2.37,.12,.11),(s*.48,2.75,-.29,0))
            for j in range(4):
                curva(0x8a48cc,(s*.37,1.84-j*.21,.14,.2),(s*(1.09-j*.1),2.07-j*.31,-.13,0))
        for j in range(5):volumen(oro,0,.55+j*.17,.47,.32,.114,.105)
    if ave:curva(oro,(0,1.5,.77,.16),(0,1.41,1,.1),(0,1.22,.91,0))
    else:
        volumen(c,0,1.34,.87,.37,.23,.34)
        for s in [-1,1]:
            volumen(noche,.15*s,1.4,1.16,.056,.055,.06)
            curva(marfil,(s*.25,1.29,1.08,.068),(s*.21,1.09,1.09,0))
        curva(c,(0,.69,0,.34),(0,.32,-.58,.24),(.32,.32,-1.25,.16),(.94,.65,-1.55,0))
    fin(nombre)

verde=0x269e7c
curva(verde,(0,.02,0,.13),(.62,.22,.12,.21),(.58,.41,.46,.24),(-.31,.49,.43,.23),(-.55,.78,.19,.2),(0,1.17,.05,.18),(0,1.64,.3,.23))
for s in [-1,1]:
    volumen(0x54d9ab,s*.26,1.49,.22,.35,.56,.18)
volumen(verde,0,1.7,.55,.48,.36,.48)
ojos(1.79,.93,.21,.105)
for s in [-1,1]:curva(0xe14c56,(0,1.58,.96,.033),(0,1.53,1.19,.032),(s*.1,1.51,1.31,0))
fin('serpiente')

for nombre,c,p in [('titan',0x6279c3,hielo),('golem',0x826451,0xfab541),('duende',0x389564,0xb6e350)]:
    verde=nombre=='duende'
    volumen(c,0,1.06,0,.61,.7,.45,7)
    volumen(p,0,1.11,.38,.26,.29,.14,5)
    volumen(c,0,1.86,0,.69,.56,.55,8)
    for s in [-1,1]:
        volumen(c,s*.32,.31,.12,.29,.34,.42,7)
        volumen(c,s*.71,1.35,0,.37,.36,.4,7)
        volumen(c,s*.87,.82,.18,.32,.42,.35,7)
        for j in range(3):volumen(p,s*(.68+j*.17),.71,.44,.085,.16,.13,6)
        if verde:curva(c,(s*.38,1.8,0,.3),(s*.95,2.14,0,0))
        else:
            for j in range(3):
                curva(p,(s*(.23+j*.25),2.1-j*.31,0,.17),(s*(.46+j*.36),2.79-j*.34,0,0),n=5)
    ojos(1.87,.48,.28,.15,p)
    if verde:
        volumen(0x264637,0,2.22,0,.77,.34,.66)
        curva(p,(0,2.34,0,.08),(0,2.69,0,.06),(.34,2.8,.05,0))
    fin(nombre)

# Palmera de la ribera. Nervaduras y foliolos independientes.
for j in range(15):
    a=j*.31
    curva(0x8b5233 if j%2 else 0xa5643e,(.04*a*a,a,0,.25-.016*a),(.04*(a+.34)**2,a+.34,0,.22-.016*a))
for j in range(13):
    a=j*2.4
    def hoja(t):
        d=t*(2.2+j%3*.28)
        return np.array([.87+cos(a)*d,4.6+t*(2.9+j%2)-3.55*t*t,sin(a)*d])
    curva(0x4b8328,(*hoja(0),.074),(*hoja(.48),.053),(*hoja(1),0))
    for k in range(14):
        t=k/15
        for s in [-1,1]:
            c=[0x699b31,0x85b434,0x377347][(j+k//5)%3]
            i=v(hoja(t),c)
            v(hoja(t+.12),c,1.2)
            v(hoja(t+.22)+np.array([-sin(a)*s,-.54,cos(a)*s])*(.14+.42*sin(t*3)),c,.68)
            indices.extend([i,i+1,i+2])
fin('palma')
