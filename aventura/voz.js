// Catálogo oral independiente de las etiquetas y la puntuación del juego.
export const nombres=Object.fromEntries([...'abcdefghijklmnñopqrstuvwxyz'].map((l,i)=>[
  l,'a|be|ce|de|e|efe|ge|hache|i|jota|ka|ele|eme|ene|eñe|o|pe|cu|erre|ese|te|u|uve|doble u|equis|ye|zeta'.split('|')[i]
]))

const fichas=new Map()
for(const ficha of [
  'ár-bol','a-vión','a-ra-ña','a-ni-llo','bar-co','ba-lle-na','bu-rro','bo-te-lla',
  'ca-sa','ca-ba-llo','ca-ma','co-ne-jo','da-do','del-fín','di-no-sau-rio','de-do',
  'es-tre-lla','fa-ro','ga-to','ha-da','is-la','jar-dín','ki-wi','lu-na','ma-go',
  'nu-be','ñan-dú','o-so','puen-te','que-so','rí-o','sol','to-rre','u-va','va-lle',
  'wi-fi','xi-ló-fo-no','ya-te','zo-rro',
  'du-na','a-re-na','pal-me-ra','ca-me-llo','te-so-ro','es-pe-jo','ca-lor',
  'nie-ve','ro-ca','pi-co','cris-tal','hie-lo','cum-bre','la-go',
  'bri-lla','co-rren','i-lu-mi-na','son','a-bro','vue-la','cru-za-mos','tie-nes'
]){
  const partes=ficha.split('-')
  fichas.set(partes.join(''),partes)
}
export function limpiar(texto){
  return texto.normalize('NFC').toLowerCase().replace(/___/g,' espacio en blanco ')
    .replace(/[^a-záéíóúüñ]+/g,' ').trim()
}
export function lectura(reino,q){
  // En Montañas el identificador léxico es la solución, nunca la pista impresa.
  const palabra=limpiar(reino>=2?q.letra:q.palabra)
  const silabas=fichas.get(palabra)
  const frase=reino===3?limpiar(q.palabra.replace('___',palabra)):null
  return {palabra,silabas,frase,pista:frase?limpiar(q.palabra):palabra,
    letra:reino===0?nombres[q.letra.toLowerCase()]:null}
}
export function misionOral(pregunta,opciones){
  const partes=pregunta.replace(/\bH\?/,'hache').replace(/Ñ\?/,'eñe')
    .split(/[.·]/).map(limpiar)
  return [...partes,...opciones.map(limpiar)].filter(Boolean)
}

const latinos=new Set('mx 419 ar bo cl co cr cu do ec gt hn ni pa pe pr py sv uy ve us'.split(' '))
export function elegirVoz(voces){
  let mejor=null,puntos=0
  for(const v of voces){
    const [idioma,pais]=v.lang.toLowerCase().replaceAll('_','-').split('-')
    if(idioma!=='es')continue
    const valor=(pais==='mx'?6:latinos.has(pais)?4:2)+(v.localService?1:0)
    if(valor>puntos){mejor=v;puntos=valor}
  }
  return mejor
}

const motor=globalThis.speechSynthesis
let turno=0,temporizador,actual
const aviso='No hay una voz en español disponible. Activa una voz en español en tu dispositivo y vuelve a intentarlo.'
function disponible(){
  if(!motor||!globalThis.SpeechSynthesisUtterance)return null
  return elegirVoz(motor.getVoices())
}
export function detener(){
  turno++
  clearTimeout(temporizador)
  if(actual)motor.cancel()
  actual=null
}

// Mantener la primera llamada dentro del gesto del usuario en Safari.
// Las siguientes se programan al terminar cada emisión, sin adivinar su duración.
export function reproducir(fragmentos,velocidad,informar){
  detener()
  const voz=disponible()
  if(!voz){informar(aviso);return}
  const id=turno
  const textos=fragmentos.map(limpiar).filter(Boolean)
  const ritmo=Math.min(1.25,Math.max(.5,Number(velocidad)||.95))
  informar('')
  function emitir(i){
    if(id!==turno||i>=textos.length)return
    const u=new SpeechSynthesisUtterance(textos[i])
    actual=u
    u.voice=voz
    u.lang=voz.lang.replaceAll('_','-')
    u.rate=ritmo
    u.onend=()=>{
      if(turno!==id||actual!==u)return
      actual=null
      if(i+1<textos.length)temporizador=setTimeout(()=>emitir(i+1),Math.round(300/ritmo))
    }
    u.onerror=()=>{
      if(turno!==id||actual!==u)return
      actual=null
      informar('No se pudo reproducir la voz en español. Toca de nuevo para repetir.')
    }
    try{motor.speak(u)}catch{u.onerror()}
  }
  emitir(0)
}

export function controles(contenedor,opciones,ritmo){
  const estado=document.createElement('div')
  estado.className='aviso-voz'
  estado.setAttribute('role','status')
  const informar=mensaje=>{estado.textContent=mensaje}
  for(const [id,nombre,fragmentos] of opciones){
    const b=document.createElement('button')
    b.id=id
    b.textContent=nombre
    b.onclick=()=>reproducir(fragmentos,ritmo(),informar)
    contenedor.append(b)
  }
  contenedor.append(estado)
  const actualizar=()=>{
    const v=disponible()
    informar(v?'':aviso)
    if(contenedor.id==='pruebaVoz'&&v)informar(v.name+' · '+v.lang)
  }
  actualizar()
  if(motor)motor.onvoiceschanged=actualizar
}
export function cerrarVoz(){
  detener()
  if(motor)motor.onvoiceschanged=null
}
