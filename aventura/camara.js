// Órbita independiente del rumbo del personaje. Ángulos en radianes.
const limitar=(n,a,b)=>Math.max(a,Math.min(b,n))
const inicial={giro:0,elevacion:.43,distancia:6.8}
const meta={...inicial}
export const vista={...inicial}
const dedos=new Map()
let sensibilidad=1

export function ajustarSensibilidad(valor){
  sensibilidad=limitar(Number(valor)||1,.3,2.5)
}
export function centrar(){
  Object.assign(meta,inicial)
  Object.assign(vista,inicial)
  cancelarCamara()
}
export function cancelarCamara(){
  dedos.clear()
  Object.assign(meta,vista)
}
export function actualizarVista(dt){
  const fraccion=1-Math.exp(-16*dt)
  for(const k of ['giro','elevacion','distancia']){
    vista[k]+=(meta[k]-vista[k])*fraccion
  }
}
export function relativo(lateral,longitudinal){
  const c=Math.cos(vista.giro),s=Math.sin(vista.giro)
  return [lateral*c+longitudinal*s,longitudinal*c-lateral*s]
}
export function orientar(texto){
  const flechas='↑↗→↘↓↙←↖'
  const pasos=Math.round(vista.giro*4/Math.PI)
  return texto.replace(/[↑→↓←]/g,f=>flechas[(flechas.indexOf(f)+pasos)&7])
}
function pinza(){
  const [a,b]=dedos.values()
  return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))
}
export function enlazarCamara(superficie){
  superficie.onpointerdown=e=>{
    if(e.button!==0||dedos.size>=2)return
    if(e.cancelable)e.preventDefault()
    try{superficie.setPointerCapture(e.pointerId)}catch{}
    dedos.set(e.pointerId,{x:e.clientX,y:e.clientY})
  }
  superficie.onpointermove=e=>{
    if(e.cancelable)e.preventDefault()
    const p=dedos.get(e.pointerId)
    if(!p)return
    const anterior=dedos.size===2?pinza():0
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    p.x=e.clientX
    p.y=e.clientY
    if(anterior){
      meta.distancia=limitar(meta.distancia*anterior/pinza(),3.2,11)
    }else{
      const escala=sensibilidad*3.8/Math.max(440,Math.min(innerWidth,innerHeight))
      meta.giro-=dx*escala
      meta.elevacion=limitar(meta.elevacion+dy*escala,.035,1.18)
    }
  }
  const soltar=e=>dedos.delete(e.pointerId)
  const limpiar=()=>dedos.clear()
  window.addEventListener('pointerup',soltar,true)
  window.addEventListener('pointercancel',soltar,true)
  window.addEventListener('blur',limpiar)
  window.addEventListener('orientationchange',limpiar)
  document.addEventListener('visibilitychange',limpiar)
  // Safari puede iniciar el zoom de página antes de entregar pointermove.
  superficie.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
  document.addEventListener('touchmove',e=>{
    if(e.touches.length>1&&!document.querySelector('dialog[open]')&&e.cancelable)e.preventDefault()
  },{passive:false})
  superficie.onpointerup=superficie.onpointercancel=superficie.onlostpointercapture=soltar
  superficie.addEventListener('wheel',e=>{
    e.preventDefault()
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
    meta.distancia=limitar(meta.distancia*Math.exp(delta*.0015),3.2,11)
  },{passive:false})
  // Safari también puede emitir gestos nativos para la misma pinza.
  for(const evento of ['gesturestart','gesturechange','gestureend']){
    document.addEventListener(evento,e=>{
      if(!document.querySelector('dialog[open]')&&e.cancelable)e.preventDefault()
    },{passive:false})
  }
}
