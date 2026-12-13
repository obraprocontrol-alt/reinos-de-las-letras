import {entradas,interior,umbral,estancia,dentro,cruzar,salir} from './interiores.js'
import {enlazarCamara,ajustarSensibilidad,actualizarVista,cancelarCamara,centrar,relativo,orientar} from './camara.js'
import {puntos,sector,zonas,caminos,secundarios,tesoros,transitable} from './alba.js'
import {regiones} from './regiones.js'
import {ambiente,iniciar,efecto,recorrido,priorizarVoz} from './audio.js'
import {dibujar,heroe,cambiar} from './bosque.js'
import {controles,cerrarVoz,lectura,misionOral} from './voz.js'
import {letras,reto} from './letras.js'

const $=id=>document.getElementById(id)
const modal=document.querySelector('dialog'), panel=document.querySelector('main')
const clave='reinos-3d-pruebas-v1'
const insignias=[
  ['sword','⚔️','Espada de plata'],['shield','🛡️','Escudo real'],
  ['armor','🥋','Armadura dorada'],['crown','👑','Corona legendaria'],
  ['dragon','🐉','Dragón compañero']
]
const inicial={insignia:'',sensibilidad:1,hallazgos:[],sonido:true,musica:true,cofres:[],victorias:[],avance:[0,0,0,0],saldo:500,nivel:0,ritmo:.95,alto:false,espacio:false,heroina:false,azul:false,comprado:false}
// Migrar las partidas de la primera aventura sin alterar el juego clásico.
function cargarPartida(){
  const partida=JSON.parse(JSON.stringify(inicial))
  let anterior
  try{anterior=JSON.parse(localStorage.getItem(clave))}catch{return partida}
  if(!anterior||typeof anterior!=='object')return partida
  for(const [k,v] of Object.entries(inicial)){
    const dato=anterior[k]
    if(typeof v==='boolean'&&typeof dato==='boolean')partida[k]=dato
    if(typeof v==='number'&&Number.isSafeInteger(dato)&&dato>=0)partida[k]=dato
  }
  for(const [k,min,max] of [['ritmo',.5,1.25],['sensibilidad',.3,2.5]]){
    const n=anterior[k]
    partida[k]=Number.isFinite(n)?Math.max(min,Math.min(max,n)):inicial[k]
  }
  for(const [k,n] of [['cofres',4],['victorias',4],['hallazgos',18]]){
    if(Array.isArray(anterior[k]))partida[k]=anterior[k].slice(0,n).map(v=>v===true)
  }
  partida.avance=regiones.map((_,i)=>{
    const n=anterior.avance?.[i]
    return Number.isSafeInteger(n)&&n>=0?n:0
  })
  if(insignias.some(([id])=>id===anterior.insignia))partida.insignia=anterior.insignia
  return partida
}
let jugador=cargarPartida()
let guardado=true
function guardar(){
  $('saldo').textContent=jugador.saldo
  document.body.classList.toggle('alto',jugador.alto)
  document.body.classList.toggle('espacio',jugador.espacio)
  heroe.pelo.visible=jugador.heroina
  heroe.capa.material.color.set(jugador.azul?0x274dea:0xd73643)
  heroe.equipo=jugador.insignia
  heroe.recompensas=jugador.hallazgos
  heroe.cofres=jugador.cofres
  const equipo=insignias.find(([id])=>id===jugador.insignia)
  $('insignia').textContent=equipo?equipo[1]:''
  $('perfil').setAttribute('aria-label','Personaje y recompensas · '+jugador.saldo+' monedas'+(equipo?' · '+equipo[2]:''))
  try{localStorage.setItem(clave,JSON.stringify(jugador));guardado=true}catch{guardado=false}
  return guardado
}
guardar()
enlazarCamara($('mirar'))
ajustarSensibilidad(jugador.sensibilidad)
let dedoPad=null
let x=0,z=6,ax=0,az=0,rapido=false,zona=''
const teclas=new Set()
function pararPad(){
  dedoPad=null
  ax=az=0
  $('pad').firstElementChild.style.transform=''
}
function parar(){
  teclas.clear()
  pararPad()
  cancelarCamara()
}
function abrir(titulo,html){
  cerrarVoz()
  parar()
  $('titulo').textContent=titulo
  panel.innerHTML=html
  priorizarVoz(!!panel.querySelector("#lectura,#pruebaVoz"))
  if(!modal.open) modal.showModal()
  panel.scrollTop=0
}
$('cerrar').onclick=()=>modal.close()
modal.onclose=()=>{if(!modal.open){cerrarVoz();priorizarVoz(false)}}
$('ajustes').onclick=()=>{
  abrir('Ajustes',`
   <label><input type="checkbox" id="sonido"> Sonido del juego</label>
   <label><input type="checkbox" id="musica"> Música de fondo</label>
   <label>Giro de cámara · <output id="factor"></output>
    <input type="range" id="sensibilidad" min=".3" max="2.5" step=".1"></label>
   <button id="centrar">Centrar cámara</button>
   <label>Velocidad de voz <input id="ritmo" type="range" min=".5" max="1.25" step=".05" value="${jugador.ritmo}"></label>
   <div id="pruebaVoz" class="voces"></div>
   <label><input type="checkbox" id="alto"> Alto contraste</label>
   <label><input type="checkbox" id="espacio"> Más espacio entre letras</label>
   <p>Arrastra el círculo para caminar. Pulsa Correr para cambiar de velocidad. Desliza a la derecha del joystick para mirar. Junta o separa dos dedos para ajustar el zoom. Con ratón, arrastra y usa la rueda. Pulsa R para mirar al norte.</p>
   <button id="reset">Reiniciar progreso</button>
   <p class="dedicatoria">Para Harumy y Anthony, con todo mi amor.</p>`)
  $('sensibilidad').value=jugador.sensibilidad
  const factor=()=>$('factor').textContent=Math.round(100*jugador.sensibilidad)+' %'
  factor()
  $('sensibilidad').oninput=e=>{
    jugador.sensibilidad=Number(e.target.value)
    ajustarSensibilidad(jugador.sensibilidad)
    factor()
    guardar()
  }
  $('centrar').onclick=()=>{centrar();modal.close()}
  controles($('pruebaVoz'),[['prueba','Probar voz',['cumbre','lago','roca','pico']]],()=>jugador.ritmo)
  $('ritmo').oninput=e=>{jugador.ritmo=Number(e.target.value);guardar()}
  for(const id of ['alto','espacio','sonido','musica']){
    $(id).checked=jugador[id]
    $(id).onchange=e=>{jugador[id]=e.target.checked
      guardar()
      if(id==='sonido'||id==='musica'){ambiente(region,jugador.sonido,jugador.musica);iniciar()}}
  }
  $('reset').onclick=()=>{
    if(confirm('¿Borrar solo el progreso de la aventura 3D?')){
      jugador=JSON.parse(JSON.stringify(inicial))
      if(guardar())location.reload()
      else alert('No se pudo guardar el reinicio. Revisa el almacenamiento del navegador.')
    }
  }
}
$('perfil').onclick=()=>{
  abrir('Tu aventura',`
  <p>Beta 0.1 · Vidas ilimitadas</p>
  ${guardado?'':'<p role="alert">El navegador no permite guardar el progreso. Los cambios pueden perderse al salir.</p>'}
  <button id="avatar">Cambiar a ${jugador.heroina?'héroe':'heroína'}</button>
  <button id="capa">Usar capa ${jugador.azul?'roja':'azul'}</button>
  <p>Letras superadas · ${Math.min(jugador.nivel,27)} de 27</p>
  <h3>Equipamiento de la tienda</h3>
  <p>Equipa un artículo para cambiar la apariencia de tu personaje. Todo es gratis durante la beta.</p>
  ${insignias.map(([id,icono,nombre])=>`<button data-equipo="${id}" aria-pressed="${jugador.insignia===id}">${icono} ${nombre}${jugador.insignia===id?' · Quitar':''}</button>`).join('')}`)
  for(const b of panel.querySelectorAll('[data-equipo]'))b.onclick=()=>{
    jugador.insignia=jugador.insignia===b.dataset.equipo?'':b.dataset.equipo
    guardar()
    modal.close()
  }
  $('avatar').onclick=()=>{jugador.heroina=!jugador.heroina;guardar();modal.close()}
  $('capa').onclick=()=>{
    jugador.azul=!jugador.azul
    guardar()
    modal.close()
  }
}
let encuentro,puerta
let indice=0, region=regiones[0]
const nombre=document.querySelector('#mapa strong')
function limpiarEncuentro(){
  zona=''
  puerta=encuentro=null
  $('usar').disabled=true
}
function viajar(n){
  limpiarEncuentro()
  salir()
  indice=n
  region=regiones[n]
  nombre.textContent=region.nombre
  document.title='Reinos de las Letras · Beta 0.1 · '+region.nombre
  centrar()
  cambiar(n)
  ambiente(region,jugador.sonido,jugador.musica)
  x=0
  z=6
  parar()
  modal.close()
}
viajar(0)
addEventListener('pointerdown',iniciar)
addEventListener('touchend',iniciar,{passive:true})
addEventListener('keydown',iniciar)
function mapa(){
  abrir('Viaje libre',`
    ${indice===0?'<button id="senderos">Explorar las seis zonas del Alba</button>':''}
    <button id="practica">Practicar ahora · ${region.tema}</button>
    <p>Todos los reinos y niveles están abiertos.</p>
    ${regiones.map((r,n)=>`<button class="destino" ${n===indice?'disabled':''}>
      <em>${['🌲','☀️','❄️','🌙'][n]}</em>
      <div>${r.nombre}<span>${r.tema} · ${n===indice?'Estás aquí':jugador.victorias[n]?'Jefe vencido':'Viajar'}</span></div>
    </button>`).join('')}
    <p>Campamento a la izquierda. Cofre y monstruo a la derecha. Cruza el puente para encontrar al guardián, el portal y el jefe.</p>`)
  $('practica').onclick=()=>ejercicio('Practicar',0)
  if(!indice) $('senderos').onclick=atlas
  panel.querySelectorAll('.destino').forEach((b,n)=>b.onclick=()=>{
    viajar(n)
    efecto('viaje')
  })
}
$('mapa').onclick=mapa

function palabraOculta(){
  return [...'BOSQUE'].map((l,i)=>jugador.hallazgos[i*3+2]?l:'_').join(' ')
}
function atlas(){
  const [px,pz]=interior.origen||[x,z]
  const actual=sector(px,pz)
  const lineas=rutas=>rutas.map(r=>`<polyline points="${r.map(([a,b])=>[a,b].join(',')).join(' ')}"/>`).join('')
  abrir('Senderos del Alba',`
    <svg class="atlas" viewBox="-71 -45 120 90" role="img" aria-label="Mapa del bosque. Tu posición se muestra en dorado.">
      <g fill="none" stroke="#b0c892" stroke-width="1.2">${lineas(caminos)}</g>
      <g fill="none" stroke="#cad2ad" stroke-width=".65" stroke-dasharray="1.6 1">${lineas(secundarios)}</g>
      ${entradas.map(([u,v,n])=>`<path transform="translate(${u} ${v})" d="M-1.8 1.6V0L0 -1.8L1.8 0V1.6Z" fill="#ffd578" stroke="#3a2420" stroke-width=".35"><title>${n}</title></path>`).join('')}
      ${zonas.map((p,i)=>`<circle cx="${p.x}" cy="${p.z}" r="4" fill="#f9e7bc"/>
        <text x="${p.x}" y="${p.z+1.5}" text-anchor="middle" font-size="4.8">${i+1}</text>`).join('')}
      <circle cx="${px}" cy="${pz}" r="5.5" fill="none" stroke="#ffb725" stroke-width="1.4"/>
    </svg>
    <p>Casas doradas · Entradas<br>Viaje libre · Toca una zona</p>
    <div class="lugares">${zonas.map((p,i)=>`<button>${i+1}. ${p.nombre}<span>${[0,1,2].map(n=>jugador.hallazgos[i*3+n]?'◆':'◇').join(' ')}</span></button>`).join('')}</div>
    <p>Guía · Enemigo · Reliquia</p>
    <p>Palabra secreta · ${palabraOculta()}</p>
    <p>${zonas[actual].nombre} · ${zonas[actual].pista}</p>
    <button id="reinos">Ver los cuatro reinos</button>`)
  panel.querySelectorAll('.lugares button').forEach((b,i)=>b.onclick=()=>{
    centrar()
    salir()
    limpiarEncuentro()
    x=zonas[i].x
    z=zonas[i].z
    parar()
    modal.close()
    efecto('viaje')
  })
  $('reinos').onclick=mapa
}
function mision(p){
  const lugar=zonas[p.i],tesoro=p.tipo==='Descubrir', enemigo=p.tipo==='Desafiar'
  const id=puntos.indexOf(p)
  function completar(){
    const nuevo=!jugador.hallazgos[id]
    const premio=tesoro?75:enemigo?25:15
    if(nuevo){
      jugador.hallazgos[id]=true
      jugador.saldo+=premio
      guardar()
      efecto('premio')
    }
    abrir(tesoro?'Reliquia del Alba':'¡Muy bien!',`
      <p>${nuevo?'Has ganado '+premio+' monedas.':'Ya recibiste la recompensa de este encuentro.'}</p>
      <p>${tesoro?'Reliquias encontradas · '+tesoros.filter((_,i)=>jugador.hallazgos[3*i+2]).length+' de 6':lugar.pista}</p>
      ${tesoro?'<p>Letra '+(p.i+1)+' · '+'BOSQUE'[p.i]+'</p><strong>'+palabraOculta()+'</strong>':''}
      <button id="volver">Seguir explorando</button>`)
    $('volver').onclick=()=>modal.close()
  }
  if(tesoro)return completar()
  const [pregunta,correcta,...otras]=lugar.retos[enemigo?1:0]
  const respuestas=[correcta,...otras].sort(()=>Math.random()-.5)
  abrir(p.nombre,`<p>${pregunta}</p><div class="voces" id="lectura"></div><div>
    ${respuestas.map(a=>`<button class="palabra">${a}</button>`).join('')}</div>
    <p role="status" id="mensaje"></p>`)
  controles($('lectura'),[['oir','Escuchar',misionOral(pregunta,respuestas)]],()=>jugador.ritmo)
  panel.querySelectorAll('.palabra').forEach(b=>b.onclick=()=>{
    if(b.textContent===correcta)completar()
    else $('mensaje').textContent='Prueba otra vez. Puedes escuchar las opciones.'
  })
}

function tesoro(){
  const nuevo=!jugador.cofres[indice]
  if(nuevo){
    jugador.cofres[indice]=true
    jugador.saldo+=50
    guardar()
    efecto('premio')
  }
  abrir('Cofre del camino',nuevo?'¡Encontraste 50 monedas!':'Ya recogiste este tesoro.')
}

function ejercicio(tipo,i,puntos=0){
  const practica=tipo==='Practicar', guardian=tipo==='Hablar'
  const jefe=tipo==='Jefe'
  const total=jefe?5:guardian?3:1
  const premio=jefe?100:guardian?30:10
  const lista=region.retos||letras
  i=i%lista.length
  let q
  if(indice===0) q=reto(i)
  else{
    const [palabra,letra,...otras]=lista[i]
    q={palabra,letra,opciones:[letra,...otras].sort(()=>Math.random()-.5)}
  }
  const titulo=practica?'Campamento':guardian?'Guardián · '+region.guardian:jefe?'Jefe · '+region.jefe:region.monstruo
  abrir(titulo,`
  ${practica?`<label>Practicar · ${region.tema} <select id="elegir">${lista.map((l,n)=>`<option value="${n}" ${n===i?'selected':''}>${l.letra||l[0]}</option>`).join('')}</select></label>`:`Aciertos · ${puntos} de ${total}`}
  <p>${region.pregunta||'¿Con qué letra empieza esta palabra?'}</p>
  <strong>${q.palabra}</strong><br>
  <div class="voces" id="lectura"></div>
  <div>${q.opciones.map(l=>`<button class="${indice?'palabra':'letra'}">${l}</button>`).join('')}</div>
  <p role="status" id="mensaje"></p>
  <button hidden id="seguir">Continuar</button>`)
  if(practica) $('elegir').onchange=e=>ejercicio(tipo,Number(e.target.value))
  const audio=lectura(indice,q)
  function escuchar(resuelto){
    const opciones=[['oir',audio.frase?'Escuchar frase':'Palabra completa',[resuelto&&audio.frase?audio.frase:audio.pista]]]
    if(!audio.frase||resuelto){
      if(audio.frase)opciones.push(['palabraVoz','Palabra completa',[audio.palabra]])
      if(audio.silabas)opciones.push(['silabas','Por sílabas',audio.silabas])
      if(audio.letra&&(practica||resuelto))opciones.push(['letraVoz','Escuchar letra',[audio.letra]])
    }
    $('lectura').replaceChildren()
    controles($('lectura'),opciones,()=>jugador.ritmo)
  }
  escuchar(false)
  const botones=panel.querySelectorAll('.letra,.palabra')
  for(const boton of botones) boton.onclick=()=>{
    if(boton.textContent!==q.letra){
      $('mensaje').textContent='¡Sigue intentando! Puedes escuchar la pista otra vez.'
      return
    }
    cerrarVoz()
    escuchar(true)
    for(const b of botones) b.disabled=true
    const fin=puntos+1===total
    $('mensaje').textContent='¡Muy bien! '+(indice===3?q.palabra.replace('___',q.letra):q.letra+' · '+q.palabra)
    if(!practica){
      if(guardian){
        if(!indice) jugador.nivel++
        else jugador.avance[indice]++
      }
      if(fin){
        if(jefe) jugador.victorias[indice]=true
        jugador.saldo+=premio
        $('mensaje').textContent+=(jefe?' ¡Venciste al jefe!':' ¡Misión cumplida!')+' +'+premio+' monedas.'
      }
      guardar()
    }
    efecto(fin&&!practica?'premio':'acierto')
    const seguir=$('seguir')
    seguir.hidden=false
    seguir.textContent=practica?'Repetir':fin?'Volver al camino':'Siguiente'
    seguir.onclick=()=>practica?ejercicio(tipo,i):fin?modal.close():ejercicio(tipo,i+1,puntos+1)
    seguir.focus()
  }
}
$('usar').onclick=()=>{
  if(!zona)return
  if(puerta){
    const posicion=cruzar(puerta.destino,x,z)
    x=posicion[0]
    z=posicion[1]
    puerta=null
    zona=''
    centrar()
    parar()
    efecto('viaje')
    return
  }
  if(encuentro)return mision(encuentro)
  if(zona==='Portal')return mapa()
  if(zona==='Cofre')return tesoro()
  const nivel=indice?jugador.avance[indice]:jugador.nivel
  const inicio=zona==='Jefe'||zona==='Monstruo'?Math.floor(Math.random()*(region.retos||letras).length):nivel
  efecto('reto')
  ejercicio(zona,inicio,zona==='Hablar'?nivel%3:0)
}
$('correr').onclick=()=>{
  rapido=!rapido
  $('correr').setAttribute('aria-pressed',rapido)
  $('correr').textContent=rapido?'Caminar':'Correr'
}
addEventListener('keydown',e=>{
  if(modal.open)return
  if(e.code==='KeyR'){centrar();return}
  if(e.code==='KeyB'&&!indice){atlas();return}
  if(e.code==='KeyM'){mapa();return}
  teclas.add(e.code)
  if(e.code==='KeyE'&&!e.repeat) $('usar').click()
})
addEventListener('keyup',e=>teclas.delete(e.code))
addEventListener('blur',parar)
document.addEventListener('visibilitychange',()=>{if(document.hidden){parar();cerrarVoz()}})
addEventListener('orientationchange',parar)
const pad=$('pad')
let origenX,origenY,verticalMovil
pad.onpointerdown=e=>{
  if(dedoPad!==null||e.button!==0)return
  pad.setPointerCapture(e.pointerId)
  dedoPad=e.pointerId
  const r=pad.getBoundingClientRect()
  origenX=r.left+r.width/2
  origenY=r.top+r.height/2
  verticalMovil=e.pointerType==='touch'&&matchMedia('(max-width:540px) and (orientation:portrait)').matches
  // Compensar solo el apoyo lateral. La mitad inferior siempre permite retroceder.
  // En el aro exterior se conserva el avance inmediato con un toque.
  if(verticalMovil&&Math.hypot(e.clientX-origenX,e.clientY-origenY)<=20){
    origenX=e.clientX
  }
  pad.onpointermove(e)
}
pad.onpointermove=e=>{
  if(e.pointerId!==dedoPad)return
  const a=e.clientX-origenX,b=e.clientY-origenY
  const distancia=Math.hypot(a,b)
  // Absorber el temblor del pulgar y facilitar los ejes sin perder diagonales.
  const reposo=e.pointerType==='touch'?6:0
  const fuerza=Math.max(0,Math.min(1,(distancia-reposo)/(30-reposo)))
  let u=a,v=b
  if(reposo&&distancia>0){
    const proporcion=Math.min(Math.abs(a),Math.abs(b))/Math.max(Math.abs(a),Math.abs(b))
    // Dar margen lateral al avanzar en vertical, sin bloquear las diagonales.
    const avanceVertical=verticalMovil&&Math.abs(b)>Math.abs(a)
    const margen=avanceVertical ? .5 : .27
    const limite=avanceVertical ? .84 : .7
    const t=Math.max(0,Math.min(1,(proporcion-margen)/(limite-margen)))
    const ajuste=t*t*(3-2*t)
    if(Math.abs(a)<Math.abs(b))u*=ajuste
    else v*=ajuste
  }
  const norma=Math.hypot(u,v)||1
  ax=u/norma*fuerza
  az=v/norma*fuerza
  const recorrido=Math.min(28,(pad.clientWidth-pad.firstElementChild.offsetWidth)/2)
  pad.firstElementChild.style.transform=`translate(${ax*recorrido}px,${az*recorrido}px)`
}
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===dedoPad)pararPad()}

const pulsa=(a,b)=>Number(teclas.has(a)||teclas.has(b))
export function libre(a,b){
  if(interior.id>=0)return dentro(a,b)
  if(!indice){
    if(!transitable(a,b)||Math.hypot(a,b+12)<1.25)return false
    return Math.hypot(a+4,b)>2.25&&Math.hypot(a+3,b-2)>.98&&
      Math.hypot(a-3,b-2)>1.05&&Math.hypot(a-4.75,b+1)>1.12
  }
  if(Math.abs(a)>5.8||b>8||b< -10.75)return false
  if(b< -2.6&&b> -9.4&&Math.abs(a)>1.25)return false
  if(Math.hypot(a-3,b-2)<1.05||Math.hypot(a-4.75,b+1)<1.12)return false
  return Math.hypot(a+4,b)>2.25&&Math.hypot(a+3,b-2)>.98
}
let antes=performance.now()
function cuadro(t){
  const dt=Math.min(.1,(t-antes)/1000)
  antes=t
  if(!modal.open){
    actualizarVista(dt)
    const lateral=ax+pulsa('KeyD','ArrowRight')-pulsa('KeyA','ArrowLeft')
    const frontal=az+pulsa('KeyS','ArrowDown')-pulsa('KeyW','ArrowUp')
    const [dx,dz]=relativo(lateral,frontal)
    const paso=dt*(rapido||pulsa('ShiftLeft','ShiftRight')?6:3)/Math.max(1,Math.hypot(dx,dz))
    const anteriorX=x,anteriorZ=z
    if(libre(x+dx*paso,z)) x+=dx*paso
    if(libre(x,z+dz*paso)) z+=dz*paso
    const cerca=(a,b,r)=>Math.hypot(x-a,z-b)<r
    zona=cerca(3,2,2.15)?'Cofre':cerca(4.75,-1,2.55)?'Monstruo':
      cerca(-3,1,3.95)?'Practicar':cerca(-4,-12,3)?'Portal':
      cerca(4,-12,3)?'Jefe':cerca(0,-12,2.9)?'Hablar':''
    const enCasa=interior.id>=0
    if(enCasa)zona=''
    puerta=!indice&&umbral(x,z)
    encuentro=!enCasa&&!indice&&puntos.find(p=>cerca(p.x,p.z,2.52))
    if(!enCasa&&puerta&&Math.abs(x-entradas[puerta.destino][0])<.8)encuentro=null
    if(encuentro)puerta=null
    if(encuentro)zona=encuentro.tipo
    else if(puerta)zona=puerta.accion
    const area=indice?-1:sector(x,z)
    recorrido(x,z,area,enCasa,x!==anteriorX||z!==anteriorZ,heroe.corriendo)
    const lugar=!indice&&zonas[area]
    const sitio=enCasa?estancia():lugar?.nombre
    if(sitio&&nombre.textContent!==sitio)nombre.textContent=sitio
    const indicacion=encuentro?encuentro.nombre:puerta?puerta.texto:enCasa?
      (interior.id===5?'← Biblioteca · Mapas → · Salida ↓':interior.id===6||interior.id===7?'Bajar ↓ · Busca la trampilla':'Salida ↓ · Acércate a la puerta'):({
      Practicar:'Campamento · '+region.tema,
      Hablar:region.guardian+' · Portal ←   → Jefe',
      Cofre:jugador.cofres[indice]?'Cofre abierto':'Tesoro · Abre el cofre',
      Monstruo:region.monstruo+' · 1 reto',
      Jefe:region.jefe+' · 5 retos',
      Portal:'Portal · Viaje libre'
    })[zona]||(lugar?({
      'Aldea del Alba':'← Bosque · ↑ Castillo · Ruinas →',
      'Bosque profundo':'↑ Cascadas · Aldea →',
      'Cascadas':'← Cuevas · ↓ Bosque · Castillo →',
      'Cuevas':'Cascadas → · Busca cristales',
      'Ruinas antiguas':'← Castillo · ↓ Aldea',
      'Castillo':'← Cascadas · ↓ Aldea · Ruinas →'
    })[lugar.nombre]:z< -9?'Portal ←   Guardián   → Jefe':z< -2?'Sigue hasta el guardián':'Campamento ←   Puente ↑   → Tesoro')
    const texto=orientar(indicacion)
    if($('usar').disabled!==!zona||$('objetivo').textContent!==texto||$('usar').textContent!==(zona||'Interactuar')){
      $('objetivo').textContent=texto
      $('usar').disabled=!zona
      $('usar').textContent=zona||'Interactuar'
    }
    heroe.corriendo=rapido||pulsa('ShiftLeft','ShiftRight')
    dibujar(x,z,dx,dz,t)
  }
  requestAnimationFrame(cuadro)
}
cuadro(performance.now())
