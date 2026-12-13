// El norte corresponde a Z negativa. El mismo relieve alimenta el suelo y las colisiones.
export const zonas=[
  {nombre:'Aldea del Alba',x:0,z:6,color:0x91bf59,guia:'Inés, la panadera',rival:'Rata del molino',
    pista:'Busca las flores blancas al este de los puestos.',
    retos:[['¿Qué ingrediente empieza por H?','Harina','Azúcar','Leche'],['¿Qué palabra rima con pan?','Flan','Pera','Taza']]},
  {nombre:'Bosque profundo',x:-26,z:4,color:0x347856,guia:'Silva, la rastreadora',rival:'Lobo de zarzas',
    pista:'Sigue las setas azules al noroeste hasta el paso de las raíces.',
    retos:[['Ordena las sílabas del animal que deja huellas. LO · BO','Lobo','Bolo','Lomo'],['¿Qué animal tiene tres sílabas?','Ardilla','Zorro','Ciervo']]},
  {nombre:'Cascadas',x:-26,z:-22,color:0x67aa84,guia:'Nilo, el barquero',rival:'Serpiente de espuma',
    pista:'Una roca partida al oeste del agua guarda un brillo dorado.',
    retos:[['Completa la bitácora. El agua ___ por la roca.','cae','caen','caer'],['¿Qué palabra significa lo mismo que arroyo?','Riachuelo','Puente','Lluvia']]},
  {nombre:'Cuevas',x:-52,z:-22,color:0x484662,guia:'Ónix, el minero',rival:'Murciélago de tinta',
    pista:'Busca el cristal violeta del fondo, al oeste.',
    retos:[['Lee el eco al revés. ASOR','Rosa','Roca','Sopa'],['¿Qué palabra tiene la Ñ?','Estaño','Piedra','Carbón']]},
  {nombre:'Ruinas antiguas',x:26,z:-22,color:0xb4ae69,guia:'Iria, la cronista',rival:'Gólem de arcilla',
    pista:'La columna caída del sureste señala una senda de flores.',
    retos:[['Reconstruye la inscripción. TEM · ___','PLO','BLO','POL'],['¿Qué palabra significa lo contrario de antiguo?','Nuevo','Viejo','Remoto']]},
  {nombre:'Castillo',x:0,z:-24,color:0x829881,guia:'Leonor, la heralda',rival:'Caballero hueco',
    pista:'Inspecciona el extremo oeste de la muralla.',
    retos:[['Elige la orden correcta. Las puertas ___ abiertas.','están','está','estar'],['Completa el mensaje. Ayer la reina ___ al castillo.','llegó','llegará','llegan']]}
]
// Dos pasadas de corte de esquinas mantienen los extremos de cada ruta.
function curvar(ruta){
  for(let j=0;j<2;j++){
    const curva=[ruta[0]]
    for(let i=1;i<ruta.length;i++){
      const [x,z]=ruta[i-1],[u,v]=ruta[i]
      curva.push([.75*x+.25*u,.75*z+.25*v],[.25*x+.75*u,.25*z+.75*v])
    }
    curva.push(ruta.at(-1))
    ruta=curva
  }
  return ruta
}
export const caminos=[
  [[0,8],[0,-25]], [[0,6],[-10,7],[-18,1],[-26,4]],
  [[-26,4],[-32,-6],[-24,-14],[-26,-22]],
  [[-52,-22],[-43,-17],[-35,-24],[-26,-22],[-16,-18],[0,-24],[14,-28],[26,-22]],
  [[0,6],[15,5],[26,-4],[19,-14],[26,-22]]
].map(curvar)
export const secundarios=[
  [[0,6],[0,15],[-3,22],[-12,21],[-23,27],[-35,31],[-43,21],[-26,4]],
  [[-1,14],[2,24],[1,31],[-6,36],[-16,31],[-23,27]],
  [[-26,4],[-22,14],[-11,16],[0,9],[13,15],[25,10],[36,5],[32,-13],[26,-22]],
  [[-52,-22],[-57,-9],[-49,1],[-51,12],[-37,14],[-26,4]],
  [[-37,-22],[-39,-32],[-29,-36],[-15,-33],[-12,-23]],
  [[13,4],[15,-7],[11,-12],[0,-14]],
  [[0,6],[8,6],[10,2]],[[0,6],[-7,6],[-9,2]]
].map(curvar)
export const secretos=[
  [[-26,4],[-36,8],[-46,0],[-52,-10],[-52,-22]],
  [[26,-22],[34,-17],[35,-8],[24,-4]],
  [[-52,-22],[-58,-26],[-55,-34],[-45,-35],[-37,-30],[-36,-22]]
].map(curvar)
export const tesoros=[[13,9],[-44,1],[-34,-28],[-59,-26],[35,-10],[-8,-30]]
const guias=[[-7,4],[-29,1],[-30,-24],[-56,-22],[28,-27],[-4,-28]]
const rivales=[[8,4],[-22,6],[-21,-21],[-49,-26],[22,-19],[4,-21]]
export const puntos=zonas.flatMap(({x,z,guia,rival},i)=>[
  {x:guias[i][0],z:guias[i][1],i,tipo:'Misión',nombre:guia},
  {x:rivales[i][0],z:rivales[i][1],i,tipo:'Desafiar',nombre:rival},
  {x:tesoros[i][0],z:tesoros[i][1],i,tipo:'Descubrir',nombre:'Reliquia del Alba'}
])
export function sector(x,z){
  let mejor=Infinity,n=0
  zonas.forEach((p,i)=>{
    const d=(x-p.x)**2+(z-p.z)**2
    if(d<mejor){mejor=d;n=i}
  })
  return n
}
function rampa(t){
  t=Math.max(0,Math.min(1,t))
  return t*t*(3-2*t)
}
const terrazas=[[-5,17,2.8],[6.9,19,3.1],[-3,30,4],[-17,25,3.3],[10,27,2.8],[-14,34,3]]
export function altura(x,z){
  if(z>11&&z<41){
    for(const [a,b,r] of terrazas){
      const d=Math.max(Math.abs(a-x),Math.abs(b-z))
      if(d<r+2){
        const centro=relieveBase(a,b)
        return centro+(relieveBase(x,z)-centro)*rampa((d-r)/2)
      }
    }
  }
  return relieveBase(x,z)
}
function relieveBase(x,z){
  const norte=rampa((-z-10)/12)
  const oeste=rampa((-x-8)/14)
  const este=rampa((x-10)/14)
  const lomas=rampa((z-7)/9)+rampa((-z-27)/10)+rampa((Math.abs(x)-16)/15)*rampa((z+23)/13)
  const relieve=(1.45*Math.sin(x*.27+z*.17)+1.2*Math.cos(z*.34-x*.13)+.36*Math.sin(x*.62-z*.54))*lomas
  const sur=rampa((z-17)/10)*rampa((x+51)/8)*rampa((21-x)/8)
  const cerros=sur*(3.5+2.4*Math.sin(x*.17+z*.19)+1.3*Math.cos(x*.27-z*.13))
  return cerros+relieve*rampa((Math.abs(x)-3)/7)+norte*(3+2*oeste+3*este)+oeste*1.6-10*rampa((-x-33)/16)
    +.65*Math.sin(x*.4)*Math.cos(z*.35)*(oeste+este)
}
export function distancia(x,z,rutas){
  let d=Infinity
  for(const ruta of rutas)for(let k=1;k<ruta.length;k++){
    const [a,b]=ruta[k-1],u=ruta[k][0]-a,v=ruta[k][1]-b
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    d=Math.min(d,(x-a-t*u)**2+(z-b-t*v)**2)
  }
  return Math.sqrt(d)
}
export const barreras=[]
export function transitable(x,z){
  if(x< -64||x>41||z< -38||z>40)return false
  if(z>17&&(x< -43||x>13||sector(x,z)>1))return false
  if(x< -60&&z> -10)return false
  if(z< -2.6&&z> -9.4&&Math.abs(x)<12&&Math.abs(x)>1.25)return false
  return !barreras.some(([a,b,w,h])=>Math.abs(a-x)<w&&Math.abs(b-z)<h)
}
