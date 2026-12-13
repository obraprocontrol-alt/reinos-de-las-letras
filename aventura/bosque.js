import {cordillera,acabado} from './relieve.js'
import {montarArte} from './arte.js'
import {crearInterior,interior} from './interiores.js'
import {vista} from './camara.js'
import {cargarFauna} from './fauna.js'
import {registrar,colocar,reiniciarOrbita} from './colision.js'
import {valle} from './valle.js'
import {altura,puntos} from './alba.js'
let actualizar,alba
import {regiones} from './regiones.js'
import * as T from './lib/three.js'

const escena=new T.Scene(), cam=new T.PerspectiveCamera(53,1,.1,120)
const motor=new T.WebGLRenderer({antialias:true})
document.body.prepend(motor.domElement)
escena.background=new T.Color(0x99dffc)
escena.fog=new T.FogExp2(0xc5ebf9,.026)
const ambiente=new T.HemisphereLight(0xfffafa,0x959fae,1.85)
escena.add(ambiente)
const sol=new T.DirectionalLight(0xffebbf,2.1)
sol.position.set(6,12,5)
escena.add(sol)

// El tamaño visible lo decide CSS. La resolución interna tiene un límite
// independiente para que el presupuesto de píxeles no reduzca el área visible.
const lienzo=motor.domElement
let pendiente=true,ancho=0,alto=0,densidad=0
function ajustar(){
  pendiente=false
  const {width:w,height:h}=lienzo.getBoundingClientRect()
  if(!w||!h){pendiente=true;return}
  const ratio=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1550000/(w*h)))
  if(w===ancho&&h===alto&&densidad===ratio)return
  ancho=w
  alto=h
  densidad=ratio
  cam.aspect=w/h
  cam.fov=cam.aspect<.8?68:53
  cam.updateProjectionMatrix()
  motor.setDrawingBufferSize(w,h,ratio)
}
const solicitarAjuste=()=>{pendiente=true}
for(const evento of ['resize','orientationchange','pageshow'])addEventListener(evento,solicitarAjuste)
window.visualViewport?.addEventListener('resize',solicitarAjuste)
if(window.ResizeObserver)new ResizeObserver(solicitarAjuste).observe(lienzo)

const caja=new T.BoxGeometry(), cono=new T.ConeGeometry(1,1,8)
const roca=new T.DodecahedronGeometry(), tubo=new T.CylinderGeometry(1,1,1,12)
const lotes=new Map()
function pieza(color,x,y,z,w,h,d,g=caja,padre=escena){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,flatShading:true}))
  m.position.set(x,y,z)
  m.scale.set(w,h,d)
  if(padre===escena){
    if(!lotes.has(g)) lotes.set(g,[])
    lotes.get(g).push(m)
  }else padre.add(m)
  return m
}
const estancia3D=crearInterior(T)
escena.add(estancia3D.sala)
const oro=0xffbb33, madera=0x754125
const sombra=(x,z,r)=>pieza(0x639744,x,.015,z,r,.025,r*.65,tubo)
for(let j=0;j<16;j++) pieza(0xb96b37,0,.105,-9+j*.4,3.6,.12,.375)
const tablas=new T.Group()
escena.add(tablas)
agrupar(tablas,-1)
// Campamento
sombra(-3,2,1)
for(let a=0;a<6;a++) pieza(0x736263,-3+.54*Math.cos(a),.14,2+.54*Math.sin(a),.24,.2,.24,roca)
pieza(0xff671c,-3,.46,2,.45,.94,.45,cono)
pieza(oro,-3,.36,2.2,.26,.77,.26,cono)

function soporteAvatar(){
  const grupo=new T.Group()
  escena.add(grupo)
  // La tienda y el movimiento conservan sus referencias al equipamiento.
  const pelo={visible:false}
  const capa={material:{color:new T.Color(0xd73643)}}
  return {grupo,pelo,capa}
}
const piramide=new T.ConeGeometry(1,1,4)
function paisaje(i){
  if(i!==0){
    pieza([0x37bbdf,0x29beb8,0x62c1ed,0x733cb3][i],0,.04,-6,70,.06,6)
  }else pieza(0x32bcdc,0,.04,-6,24,.06,6)
  for(const s of [-1,1]){
  for(let j=-9;j<=-3;j+=2) pieza(madera,s*1.72,.52,j,.22,1,.22)
  pieza(madera,s*1.72,.89,-6,.17,.17,6.3)
  }
  if(i!==0){
    const hielo=i===2, arena=i===1
    // Grupos de cristales en la ribera y restos de un templo del desierto.
    for(const s of [-1,1])for(let j=0;j<11;j++){
      const z=8-j*2.7
      if(arena)continue
      for(let k=-2;k<3;k++){
        const h=(hielo?3:1.3)*(.7+Math.sin(j*3+k)*.24-.14*Math.abs(k))
        const x=s*(7.4+Math.sin(j)+k*.32)
        pieza(hielo?0x78bfed:0x9558cd,x,h*.5,z,.23,h,.24,tubo).rotation.z=k*.14
        pieza(hielo?0xc4fcff:0xec9aff,x-Math.sin(k*.14)*h*.5,h+.2,z,.23,.5,.24,cono).rotation.z=k*.14
      }
    }
    if(arena)for(const x of [-9,2,13])pieza(0xd99244,x,1,-27,10,x===2?26:16,10,piramide)
  }
  // Portal del cruce y cofre del ramal derecho.
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8
    pieza(j%2?oro:0x65f8f9,-4+1.32*Math.cos(a),1.5+1.32*Math.sin(a),-12,.29,.53,.42).rotation.z=a
  }
  pieza(0x285083,-4,1.5,-12,1.26,1.26,.15,roca)
  pieza(0xffec93,-4,1.5,-11.8,.65,.65,.1).rotation.z=.785
  for(let j=0;j<4;j++)pieza(j%2?0x763d23:0x8f5127,3,.14+j*.17,2,1.4,.162,.9)
  for(let j=0;j<9;j++){
    const a=(j-4)*Math.PI/9
    pieza(j%2?0x9c5528:0x794026,3,.73+.35*Math.cos(a),2+.414*Math.sin(a),1.42,.1,.16).rotation.x=a
  }
  for(const a of [-.52,.52])pieza(oro,3+a,.46,2,.14,.88,.96)
  pieza(oro,3,.65,2.49,.28,.3,.1)
  pieza(0x442618,3,.66,2.55,.07,.12,.04)
  for(const s of [-1,1])for(const h of [.21,.69])pieza(0xffed92,3+s*.52,h,2.5,.047,.047,.05,roca)
}

export const heroe=soporteAvatar()
const suelo=new T.Group()
escena.add(suelo)
pieza(0x977443,0,0,0,.68,.012,.42,tubo,suelo)
// Un lote por geometría para reducir el trabajo en móviles.
function agrupar(destino,indice=0){
for(const [geo,objetos] of lotes){
  const lote=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),objetos.length)
  objetos.forEach((o,i)=>{
    o.updateMatrix()
    lote.setMatrixAt(i,o.matrix)
    lote.setColorAt(i,o.material.color)
    o.material.dispose()
  })
  if(destino===tablas)acabado(lote.material,'vetas',2.7)
  lote.castShadow=lote.receiveShadow=true
  registrar(lote,indice)
  destino.add(lote)
}
lotes.clear()
}
const comunes=new T.Group()
escena.add(comunes)
agrupar(comunes,-1)
const mundos=regiones.map((r,i)=>{
  const grupo=new T.Group()
  paisaje(i)
  cordillera(grupo,i,r.camino)
  agrupar(grupo,i)
  if(!i)actualizar=valle(T,grupo,pieza,agrupar,{caja,cono,tubo,roca})
  escena.add(grupo)
  return grupo
})

const monedaGeo=new T.CylinderGeometry(.22,.22,.075,20)
const monedaMat=new T.MeshStandardMaterial({color:0xffd34e,emissive:0xa65a00,emissiveIntensity:.55,metalness:.5,roughness:.35})
const marcas=[]
function marca(padre,x,z,y,id,cofre=false){
  const m=new T.Mesh(monedaGeo,monedaMat)
  m.position.set(x,y,z);padre.add(m);marcas.push({m,y,id,cofre})
}
puntos.forEach((p,i)=>marca(mundos[0],p.x,p.z,altura(p.x,p.z)+(p.tipo==='Descubrir'?1.35:2.6),i))
mundos.forEach((m,i)=>marca(m,3,2,(i===0?altura(3,2):0)+1.65,i,true))
function mostrarPremios(t,dentro){
  for(const {m,y,id,cofre} of marcas){
    m.visible=!dentro&&!(cofre?heroe.cofres?.[id]:heroe.recompensas?.[id])
    m.position.y=y+Math.sin(t*.003+id)*.14
    m.rotation.set(Math.PI/2,t*.002,0,'YXZ')
  }
}

const arte=await montarArte(mundos,motor,sol,ambiente)
const fauna=await cargarFauna(mundos[0])
document.body.dataset.arte='listo'
let intensidad=0,ultimo=0,previoX=0,previoZ=0
export function cambiar(i){
  reiniciarOrbita(i)
  alba=i===0
  mundos.forEach((g,n)=>g.visible=n===i)
  escena.background.set(regiones[i].cielo)
  escena.fog.color.set(regiones[i].niebla)
  heroe.grupo.rotation.y=0
}

const bruma=new T.Color(0x427968),penumbra=new T.Color(0x272345)
export function dibujar(x,z,dx,dz,t){
  if(pendiente)ajustar()
  const dentro=interior.id>=0
  const torre=interior.id===6||interior.id===7
  estancia3D.sala.visible=dentro
  comunes.visible=!alba
  tablas.visible=!dentro||torre
  mundos[0].visible=alba&&(!dentro||torre)
  if(dentro&&!torre){
    escena.fog.density=.014
    escena.background.set(0x372738)
  }else if(alba){
    const cueva=T.MathUtils.smoothstep(-x,38,50)
    const sombra=T.MathUtils.smoothstep(-x,10,24)*(1-T.MathUtils.smoothstep(-z,5,20))
    escena.fog.density=.026+.024*sombra+.046*cueva
    escena.fog.color.set(0xc5ebf9).lerp(bruma,sombra).lerp(penumbra,cueva)
    escena.background.copy(escena.fog.color)
  }else escena.fog.density=.026
  const puente=z<=-2.6&&z>=-9.4&&(!alba||Math.abs(x)<2)
  const y=dentro?0:(alba?altura(x,z):0)+(puente ? .18 : 0)
  const dt=Math.min(.1,Math.max(0,(t-ultimo)*.001))
  ultimo=t
  const moviendo=(dx||dz)&&Math.hypot(x-previoX,z-previoZ)>.0001
  previoX=x
  previoZ=z
  intensidad+=((moviendo?1:0)-intensidad)*(1-Math.exp(-13*dt))
  const cuerpo=heroe.grupo
  cuerpo.position.set(x,y,z)
  suelo.position.set(x,y+.035,z)
  if(dx||dz){
    const giro=Math.atan2(-dx,-dz)-cuerpo.rotation.y
    cuerpo.rotation.y+=Math.atan2(Math.sin(giro),Math.cos(giro))*(1-Math.exp(-19*dt))
  }
  if(dentro){
    const d=Math.min(vista.distancia,7.6),h=d*Math.cos(vista.elevacion)
    cam.position.set(x+h*Math.sin(vista.giro),1.28+d*Math.sin(vista.elevacion),z+h*Math.cos(vista.giro))
    cam.lookAt(x,1.28,z)
    estancia3D.actualizar(cam)
    const base=estancia3D.sala.position
    if(torre)base.set(interior.id===6?-9:9,11.1,-18)
    else base.set(0,0,0)
    if(torre)actualizar(base.x,base.z,t,false,cam.position)
    cam.position.add(base)
    cuerpo.position.add(base)
    suelo.position.add(base)
  }else{
    const cambios=colocar(cam,x,y,z,t)
    if(alba){
      actualizar(x,z,t,cambios,cam.position)
      fauna(t,x,z)
    }
  }
  arte(x,z,t,dt,heroe,intensidad,!dentro,escena)
  mostrarPremios(t,dentro)
  motor.render(escena,cam)
}
