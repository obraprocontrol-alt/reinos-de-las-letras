let contexto, temporizador, paso=0, region, activo=true
function nota(hz,duracion,volumen,espera=0,tipo='sine'){
  if(!activo||contexto?.state!=='running'||document.hidden)return
  const inicio=contexto.currentTime+espera
  const onda=contexto.createOscillator(), nivel=contexto.createGain()
  onda.type=tipo
  onda.frequency.value=hz
  nivel.gain.setValueAtTime(0,inicio)
  nivel.gain.linearRampToValueAtTime(volumen,inicio+.025)
  nivel.gain.exponentialRampToValueAtTime(.0001,inicio+duracion)
  onda.connect(nivel).connect(contexto.destination)
  onda.start(inicio)
  onda.stop(inicio+duracion)
}
export function ambiente(r,sonido){
  region=r
  activo=sonido
  clearInterval(temporizador)
  paso=0
  if(!activo){contexto?.suspend();return}
  if(!contexto)return
  temporizador=setInterval(()=>{
    nota(r.notas[paso],1.5,.046)
    if(paso%4===0) nota(r.notas[0]/2,2.4,.04)
    paso=(paso+1)%r.notas.length
  },r.pulso)
}
export function iniciar(){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio||!activo)return
  if(!contexto){
    contexto=new Audio()
    ambiente(region,true)
  }
  if(contexto.state!=='running')contexto.resume().catch(()=>{})
}
export function efecto(tipo){
  const base=region.notas[0]
  const acordes={viaje:[1,1.5,2],premio:[1,1.25,1.5,2],acierto:[1.5,2],reto:[.75,1]}
  acordes[tipo].forEach((factor,i)=>nota(base*factor,.44,.09,i*.12,'triangle'))
}
