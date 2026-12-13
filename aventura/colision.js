import * as T from './lib/three.js'
import {vista} from './camara.js'
import {altura} from './alba.js'

// Volúmenes estáticos por región. Se calculan una vez antes de combinar los lotes.
const comunes=[],regionales=[]
const matriz=new T.Matrix4(),contacto=new T.Vector3(),rayo=new T.Ray()
const ocultos=new Set()
let region=0,radio=0,anterior=0,libreDesde=null
let baseX=Infinity,baseZ=Infinity
let proximos=[]
function cercanos(x,z){
  // El zoom máximo es 11. Una reserva de 2 permite reutilizar esta lista
  // durante los giros y los desplazamientos cortos.
  if(Math.abs(x-baseX)>2||Math.abs(z-baseZ)>2){
    baseX=x
    baseZ=z
    proximos=regionales[region].filter(({caja:c})=>
      c.min.x<=x+13&&c.max.x>=x-13&&c.min.z<=z+13&&c.max.z>=z-13)
  }
  return proximos
}

export function registrar(lote,indice){
  const lista=indice===-1?comunes:(regionales[indice]??=[])
  const geo=lote.geometry
  if(!geo.boundingBox)geo.computeBoundingBox()
  for(let i=0;i<lote.count;i++){
    lote.getMatrixAt(i,matriz)
    const caja=geo.boundingBox.clone().applyMatrix4(matriz)
    if(caja.max.y-caja.min.y<.35)continue
    // Margen para el plano cercano y las esquinas de la pantalla.
    caja.expandByScalar(.22)
    lista.push({caja,lote,i,original:null})
  }
}
function restaurar(o){
  o.lote.setMatrixAt(o.i,o.original)
  o.lote.instanceMatrix.needsUpdate=true
  ocultos.delete(o)
}
export function reiniciarOrbita(i){
  ocultos.forEach(restaurar)
  baseX=Infinity
  region=i
  radio=0
  libreDesde=null
}
const cero=new T.Matrix4().makeScale(0,0,0)
const tapando=new Set()
function barrer(lista,distancia){
  const origen=rayo.origin
  for(const o of lista){
    const c=o.caja
    if(c.min.x>origen.x+distancia||c.max.x<origen.x-distancia||
       c.min.z>origen.z+distancia||c.max.z<origen.z-distancia)continue
    if(!rayo.intersectBox(c,contacto))continue
    const entrada=c.containsPoint(origen)?0:contacto.distanceTo(origen)
    if(entrada>distancia)continue
    // A menos de 2,65 m no cabe el cuerpo entero. Retirar solo la pieza
    // interpuesta, sin cambiar ni el mapa físico ni las demás instancias.
    if(entrada<2.65){
      tapando.add(o)
    }else distancia=Math.max(2.65,entrada-.12)
  }
  return distancia
}
export function colocar(cam,x,y,z,t){
  const {giro,elevacion,distancia}=vista
  // Elevar la órbita en pendientes antes de acercarla al cuerpo.
  let angulo=elevacion
  if(region===0){
    for(let d=.3;d<=3.3;d+=.3){
      const terreno=altura(x+Math.sin(giro)*d,z+Math.cos(giro)*d)
      angulo=Math.max(angulo,Math.atan2(terreno-y-.83,d))
    }
  }
  const horizontal=Math.cos(angulo)
  rayo.origin.set(x,y+1.36,z)
  rayo.direction.set(Math.sin(giro)*horizontal,Math.sin(angulo),Math.cos(giro)*horizontal)
  tapando.clear()
  let limite=barrer(comunes,distancia)
  limite=barrer(cercanos(x,z),limite)
  if(region===0){
    for(let d=.4;d<limite+.3;d+=.3){
      rayo.at(Math.min(d,limite),contacto)
      if(contacto.y<altura(contacto.x,contacto.z)+.36){
        limite=Math.max(.4,d-.3)
        break
      }
    }
  }
  let cambios=radio===0
  for(const o of ocultos)if(!tapando.has(o)){
    restaurar(o)
    cambios=true
  }
  for(const o of tapando)if(!ocultos.has(o)){
    if(!o.original){
      o.original=new T.Matrix4()
      o.lote.getMatrixAt(o.i,o.original)
    }
    o.lote.setMatrixAt(o.i,cero)
    o.lote.instanceMatrix.needsUpdate=true
    ocultos.add(o)
    cambios=true
  }
  const dt=Math.max(0,Math.min(.1,(t-anterior)*.001))
  anterior=t
  // Retraer de inmediato al chocar y recuperar el zoom gradualmente al salir.
  // Mantener la distancia durante obstáculos breves al girar; recuperar sin rebotes.
  if(radio===0||limite<radio){radio=limite;libreDesde=null}
  else if(limite>radio+.08){
    if(libreDesde===null)libreDesde=t
    if(t-libreDesde>220)radio=Math.min(limite,radio+(limite-radio)*(1-Math.exp(-4*dt)))
  }else{libreDesde=null;radio=Math.min(limite,radio+(limite-radio)*(1-Math.exp(-4*dt)))}
  rayo.at(radio,cam.position)
  cam.lookAt(rayo.origin)
  return cambios
}
