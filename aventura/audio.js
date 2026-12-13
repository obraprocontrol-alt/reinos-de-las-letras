// Música en bucle con el reloj de Web Audio. Solo se descarga el reino visitado.
let contexto, region, activo=true, musica=true, lugar='', lectura=false
let salida, fondo, paisaje, ruido, pista, solicitud, intervalo, ultimaPisada=0
const memoria=new Map(), reintentos=new Map()
function ajustar(nodo,valor,tiempo=.08){
  nodo.gain.setTargetAtTime(valor,contexto.currentTime,tiempo)
}
function canal(destino,volumen=1){
  const nodo=contexto.createGain()
  nodo.gain.value=volumen
  nodo.connect(destino)
  return nodo
}
function mezclar(){
  if(!contexto)return
  ajustar(salida,activo&&!document.hidden?1:0,.02)
  ajustar(fondo,musica?(lectura ? .025 : .32):0,.04)
  if(paisaje)ajustar(paisaje,lectura?0:1)
}
export function priorizarVoz(valor){
  lectura=valor
  mezclar()
}
function retirar(nodo){
  if(!nodo)return
  ajustar(nodo,0,.05)
  setTimeout(()=>nodo.disconnect(),450)
}
function pararMusica(){
  solicitud?.abort()
  solicitud=null
  if(pista){
    retirar(pista.canal)
    pista.fuente.stop(contexto.currentTime+.4)
    pista=null
  }
}
async function reproducir(){
  if(!contexto||!activo||!musica||solicitud||pista)return
  const nombre=region.musica
  if(Date.now()<reintentos.get(nombre))return
  const carga=new AbortController()
  solicitud=carga
  try{
    let buffer=memoria.get(nombre)
    if(!buffer){
      const url=new URL('./musica/'+nombre+'.mp3',import.meta.url)
      const respuesta=await fetch(url,{signal:carga.signal})
      if(!respuesta.ok)throw Error(respuesta.status)
      buffer=await contexto.decodeAudioData(await respuesta.arrayBuffer())
      if(carga.signal.aborted)return
      // Limitar la memoria de audio decodificado en teléfonos.
      if(memoria.size>=2)memoria.delete(memoria.keys().next().value)
      memoria.set(nombre,buffer)
    }
    const fuente=contexto.createBufferSource()
    fuente.loop=true
    fuente.buffer=buffer
    const volumen=canal(fondo,0)
    fuente.connect(volumen)
    fuente.start()
    ajustar(volumen,1,.18)
    pista={fuente,canal:volumen}
  }catch(e){
    if(!carga.signal.aborted){
      reintentos.set(nombre,Date.now()+30000)
      console.warn('Música no disponible',nombre,e)
    }
  }finally{
    if(solicitud===carga)solicitud=null
  }
}
function nota(hz,duracion,volumen,espera=0,tipo='sine',fin=hz,destino=salida){
  if(contexto?.state!=='running'||!activo||document.hidden)return
  const inicio=contexto.currentTime+espera
  const onda=contexto.createOscillator(),nivel=canal(destino,0)
  onda.type=tipo
  onda.frequency.setValueAtTime(hz,inicio)
  onda.frequency.exponentialRampToValueAtTime(fin,inicio+duracion)
  nivel.gain.setValueAtTime(0,inicio)
  nivel.gain.linearRampToValueAtTime(volumen,inicio+Math.min(.02,duracion*.2))
  nivel.gain.exponentialRampToValueAtTime(.0001,inicio+duracion)
  onda.connect(nivel)
  onda.start(inicio)
  onda.stop(inicio+duracion)
}
function soplo(hz,duracion,volumen,ataque){
  const inicio=contexto.currentTime
  const fuente=contexto.createBufferSource(),filtro=contexto.createBiquadFilter()
  fuente.buffer=ruido
  fuente.loop=true
  filtro.type='bandpass'
  filtro.frequency.value=hz
  filtro.Q.value=.7
  const nivel=canal(paisaje,0)
  nivel.gain.setValueAtTime(0,inicio)
  nivel.gain.linearRampToValueAtTime(volumen,inicio+ataque)
  nivel.gain.linearRampToValueAtTime(0,inicio+duracion)
  fuente.connect(filtro).connect(nivel)
  fuente.start(inicio,Math.random())
  fuente.stop(inicio+duracion)
}
function entorno(){
  if(!paisaje||!activo||lectura||document.hidden||contexto.state!=='running')return
  const tono=(f,d,v,e=0,fin=f)=>nota(f,d,v,e,'sine',fin,paisaje)
  const variacion=.9+Math.random()*.2
  switch(lugar){
    case 'aldea':
    case 'bosque':
      if(lugar==='bosque')soplo(1250,4,.035,1.6)
      if(Math.random()<.7){
        tono(1540*variacion,.19,.028,.2,2450*variacion)
        tono(2130*variacion,.26,.021,.41,1370)
      }
      break
    case 'cascadas':
    case 'rio':
      soplo(570,4,lugar==='rio' ? .055 : .12,1.25)
      soplo(2600,4,lugar==='rio' ? .022 : .052,1.25)
      break
    case 'cuevas':
      for(const i of [0,1,2])tono(630*variacion,.24,.06/(i+1),i*.23,1320)
      break
    case 'castillo':
      for(const f of [392,784,1574])tono(f,2.2,.025*392/f)
      break
    case 'cristal':
      [1175,1568,1976].forEach((f,i)=>tono(f,1.3,.017,i*.19))
      break
    case 'sombras':
      soplo(360,4,.066,1.5)
      tono(430,.62,.033,.4,335)
      tono(396,.7,.026,1.1,315)
      break
    case 'casa':
    case 'fuego':
      for(let i=0;i<6;i++)tono(530+Math.random()*600,.055,.019,Math.random()*2,180)
      soplo(430,3,.05,.6)
      break
    default: soplo(lugar==='ecos'?820:440,4,.065,1.6)
  }
}
function cambiarPaisaje(){
  clearInterval(intervalo)
  retirar(paisaje)
  paisaje=null
  if(!activo||!contexto||!lugar)return
  paisaje=canal(salida,0)
  mezclar()
  entorno()
  intervalo=setInterval(entorno,['rio','cascadas','fuego','casa'].includes(lugar)?2000:3900)
}
const zonas=['aldea','bosque','cascadas','cuevas','ruinas','castillo']
export function recorrido(x,z,zona,interior,movimiento,corriendo){
  const puente=Math.abs(x)<2&&z< -2.6&&z> -9.4
  const sitio=interior?'casa':puente?'rio':Math.hypot(x+3,z-1)<3?'fuego':zonas[zona]||region.musica
  if(sitio!==lugar){
    lugar=sitio
    cambiarPaisaje()
  }
  if(!movimiento||!paisaje||lectura||contexto.state!=='running'||document.hidden)return
  if(contexto.currentTime-ultimaPisada<(corriendo ? .26 : .42))return
  ultimaPisada=contexto.currentTime
  soplo(puente||interior?480:1050,.115,.059,.008)
  if(puente||interior)nota(178,.13,.039,0,'triangle',81,paisaje)
}
export function ambiente(r,sonido,conMusica){
  const cambio=r!==region
  if(cambio||!sonido||!conMusica)pararMusica()
  region=r
  activo=sonido
  musica=conMusica
  if(cambio)lugar=''
  if(!contexto)return
  mezclar()
  cambiarPaisaje()
  if(!activo)contexto.suspend().catch(()=>{})
  else reproducir()
}
export function iniciar(){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio||!activo||document.hidden)return
  if(!contexto){
    try{contexto=new Audio()}catch{return}
    salida=canal(contexto.destination)
    fondo=canal(salida,0)
    ruido=contexto.createBuffer(1,contexto.sampleRate*2,contexto.sampleRate)
    const datos=ruido.getChannelData(0)
    for(let i=0;i<datos.length;i++)datos[i]=Math.random()*2-1
    mezclar()
    cambiarPaisaje()
  }
  if(contexto.state!=='running')contexto.resume().catch(()=>{})
  reproducir()
}
document.addEventListener('visibilitychange',()=>{
  if(!contexto)return
  mezclar()
  if(document.hidden)contexto.suspend().catch(()=>{})
  else iniciar()
})
export function efecto(tipo){
  const base=region.notas[0]
  const acordes={viaje:[1,1.5,2],premio:[1,1.25,1.5,2],acierto:[1.5,2],reto:[.75,1]}
  acordes[tipo].forEach((factor,i)=>nota(base*factor,.44,.09,i*.12,'triangle'))
}
