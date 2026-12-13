"""Cuatro danzas originales en 6/8. Regenerar con NumPy, SciPy y FFmpeg."""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

salida=Path(__file__).resolve().parents[1]/'aventura/musica'
salida.mkdir(exist_ok=True)
fs=32000
rng=np.random.default_rng(504)
# Tónica MIDI, tempo en negras con puntillo, escala, bajos y motivos por compás.
# El guion prolonga la nota anterior y el punto deja un silencio.
partituras={
 'alba':(62,106,[0,2,4,5,7,9,11],'1465145114654151',[
 '1356-5','4312-3','6-5531','2--.35','8-7653','4-6531','2325-7','8--.55',
 '8685-3','6461-4','3536-8','7-52-5','6-4356','5-3135','4725-7','8---..']),
 'ecos':(57,114,[0,1,4,5,7,8,10],'1214125114214251',[
 '1-235.','432.21','1358-7','6-454.','53.231','2-432.','5.6753','1--.35',
 '8-7535','646.54','2-4312','3--.15','6-5465','42.212','5-7532','1---..']),
 'cristal':(60,94,[0,2,4,6,7,9,11],'1256125112562151',[
 '3-58--','4-62-4','5.7587','6--.53','1235-8','6-42-4','7572-5','3--...',
 '8-5358','6-4824','5-7587','6--.35','4624-6','5-3153','2-7572','1---..']),
 'sombras':(62,100,[0,2,3,5,7,9,10],'1475143114734511',[
 '1.35-3','4-62.4','7-542.','5--.23','1.3587','6-42-4','3.5753','1--.12',
 '3-5.85','6-8464','7.4257','8-753.','4-6432','5752-5','3835-2','1---..'])
}
def componer(nombre,tonica,bpm,escala,bajos,frases):
    pulso=60/(3*bpm)
    pista=np.zeros(round(fs*len(frases)*6*pulso))
    def grado(n):
        octava,i=divmod(n-1,7)
        return 440*2**((tonica+escala[i]+octava*12-69)/12)
    def sumar(inicio,onda):
        k=round(inicio*fs)%len(pista)
        fin=min(len(onda),len(pista)-k)
        pista[k:k+fin]+=onda[:fin]
        if fin<len(onda):pista[:len(onda)-fin]+=onda[fin:]
    def tocar(pos,n,duracion,vol,tipo):
        t=np.arange(round(duracion*fs))/fs
        f=grado(n)
        fase=2*np.pi*f*t
        if tipo=='flauta':
            a=fase+.075*np.sin(2*np.pi*5*t)
            y=(np.sin(a)+.16*np.sin(2*a)+.08*np.sin(3*a))*(1-np.exp(-t*52))*np.exp(-1.4*t)
        elif tipo=='campana':
            y=sum(g*np.sin(fase*m)*np.exp(-t*k) for m,g,k in [(1,1,4),(2,.35,7),(3.01,.18,9),(4.12,.07,14)])
        else:
            y=sum(np.sin(fase*m)*np.exp(-t*(3.8+m*2.3))*g for m,g in enumerate([1,.42,.24,.1,.075,.04],1))
            if tipo=='bajo':y*=np.exp(t*2)
        y*=vol*np.minimum(t*400,1)*np.minimum((duracion-t)*22,1)
        sumar(pos*pulso,y)
        if tipo in ('flauta','campana'):
            sumar((pos+1.5)*pulso,.16*y)
            sumar((pos+3)*pulso,.07*y)
    for j,(acorde,frase) in enumerate(zip(bajos,frases)):
        assert len(frase)==6
        p=j*6
        base=int(acorde)
        bajo=base-7 if base<5 else base-14
        tocar(p,bajo,.56,.16,'bajo')
        tocar(p+3,bajo+4,.48,.105,'bajo')
        for k in [1,2,4,5]:
            n=base+[0,2,4,2][k%4]
            if n>7:n-=7
            tocar(p+k,n,.46,.061 if k%3==2 else .044,'cuerda')
        if j%4!=3:
            for m in range(3):
                tocar(p+3+m*.056,base+2*m-7,.45,.052,'cuerda')
        for k,c in enumerate(frase):
            if not c.isdigit():continue
            largo=1
            while k+largo<6 and frase[k+largo]=='-':largo+=1
            tipo={'alba':'flauta','ecos':'cuerda','cristal':'campana','sombras':'cuerda'}[nombre]
            if j//4==2:tipo='flauta' if tipo!='flauta' else 'cuerda'
            n=int(c)+(7 if nombre=='ecos' and tipo=='cuerda' else 0)
            tocar(p+k,n,(largo+.06)*pulso if tipo=='flauta' else .72,.136,tipo)
            if largo>1: tocar(p+k,n-2,.56,.043,'cuerda')
        for k in [0,3]:
            t=np.arange(int(fs*.24))/fs
            y=np.sin(2*np.pi*((91+k*21)*t-1.4*np.exp(-35*t)))*np.exp(-22*t)
            sumar((p+k)*pulso,y*np.minimum(t*800,1)*(.16 if not k else .09))
        for k in ([1,2,3,4,5] if nombre=='ecos' else [2,3,5]):
            t=np.arange(int(fs*.11))/fs
            ruido=sosfilt(butter(2,3900,fs=fs,btype='highpass',output='sos'),rng.normal(size=t.size))
            sumar((p+k)*pulso,ruido*np.exp(-52*t)*(.032 if k==3 else .016))
    pista=np.tanh(1.6*pista)
    print(nombre,round(len(pista)/fs,2),round(np.max(abs(pista)),3))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(fs),'-ac','1','-i','-','-b:a','96k',str(salida/(nombre+'.mp3'))],input=pista.astype('<f4').tobytes(),check=True)
for nombre,datos in partituras.items():componer(nombre,*datos)
