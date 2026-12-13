"""Texturas periódicas de mampostería, corteza y hojas. NumPy, Pillow y SciPy."""
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image

destino=Path(__file__).resolve().parents[1]/'aventura/modelos/alba'
rng=np.random.default_rng(124)
y,x=np.indices((512,512))
def ruido(s):
    n=gaussian_filter(rng.standard_normal(x.shape),s,mode='wrap')
    return n/n.std()
def guardar(nombre,valor,tinte):
    imagen=valor[:,:,None]*np.array(tinte)
    Image.fromarray(imagen.clip(0,255).astype('uint8')).save(destino/(nombre+'.webp'),quality=85)

grano=ruido(.6)*8+ruido(3)*6+ruido(12)*7
v=y+ruido(5)*.9
u=x+ruido(7)*1.2+(v//64%2)*64
junta=np.minimum(32-abs(v%64-32),64-abs(u%128-64))
sillar=rng.uniform(174,221,(8,4))[(v//64).astype(int)%8,(u//128).astype(int)%4]
guardar('cantera',np.where(junta<2,91,sillar+np.where(junta<5,25*np.sign(32-v%64),0))+grano,[1,.97,.94])
fibra=x+ruido(30)*4+ruido(9)*1.2
guardar('vetas',174+grano+20*np.sin(fibra*np.pi/8)+13*np.sin(fibra*np.pi/4)-65*(x%64<3),[1,.83,.65])
guardar('hojas',191+ruido(11)*18+ruido(3)*20+grano,[.95,1,.85])
