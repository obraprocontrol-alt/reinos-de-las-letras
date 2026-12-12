import {dibujar,heroe} from './bosque.js'
import {letras,reto,hablar} from './letras.js'

const $=id=>document.getElementById(id)
const modal=document.querySelector('dialog'), panel=document.querySelector('main')
const clave='reinos-3d-pruebas-v1'
const inicial={saldo:500,nivel:0,ritmo:.95,alto:false,espacio:false,heroina:false,azul:false,comprado:false}
let jugador={...inicial}
try{Object.assign(jugador,JSON.parse(localStorage.getItem(clave)))}catch{}
function guardar(){
  $('saldo').textContent=jugador.saldo
  document.body.classList.toggle('alto',jugador.alto)
  document.body.classList.toggle('espacio',jugador.espacio)
  heroe.pelo.visible=jugador.heroina
  heroe.capa.material.color.set(jugador.azul?0x274dea:0xd73643)
  try{localStorage.setItem(clave,JSON.stringify(jugador))}catch{}
}
guardar()
let x=0,z=6,ax=0,az=0,rapido=false,zona=''
const teclas=new Set()
function parar(){
  teclas.clear()
  ax=az=0
  document.querySelector('b').style.transform=''
}
function abrir(titulo,html){
  parar()
  $('titulo').textContent=titulo
  panel.innerHTML=html
  if(!modal.open) modal.showModal()
}
$('cerrar').onclick=()=>modal.close()
modal.onclose=()=>window.speechSynthesis?.cancel()
$('ajustes').onclick=()=>{
  abrir('Ajustes',`
   <label>Velocidad de voz <input id="ritmo" type="range" min=".5" max="1.25" step=".05" value="${jugador.ritmo}"></label>
   <label><input type="checkbox" id="alto"> Alto contraste</label>
   <label><input type="checkbox" id="espacio"> Más espacio entre letras</label>
   <p>Arrastra el círculo para caminar. Pulsa Correr para cambiar de velocidad.</p>
   <button id="reset">Reiniciar progreso</button>`)
  $('ritmo').oninput=e=>{jugador.ritmo=Number(e.target.value);guardar()}
  for(const id of ['alto','espacio']){
    $(id).checked=jugador[id]
    $(id).onchange=e=>{jugador[id]=e.target.checked;guardar()}
  }
  $('reset').onclick=()=>{
    if(confirm('¿Borrar solo el progreso de la aventura 3D?')){
      jugador={...inicial}
      guardar()
      location.reload()
    }
  }
}
$('perfil').onclick=()=>{
  abrir('Tu aventura',`
  <p>Modo de pruebas · Vidas ilimitadas</p>
  <button id="avatar">Cambiar a ${jugador.heroina?'héroe':'heroína'}</button>
  <button id="capa">${jugador.comprado?'Usar capa '+(jugador.azul?'roja':'azul'):'Comprar capa azul · 100 monedas'}</button>
  <p>Letras superadas · ${Math.min(jugador.nivel,27)} de 27</p>`)
  $('avatar').onclick=()=>{jugador.heroina=!jugador.heroina;guardar();modal.close()}
  $('capa').onclick=()=>{
    if(!jugador.comprado) jugador.saldo-=100
    jugador.comprado=true
    jugador.azul=!jugador.azul
    guardar()
    modal.close()
  }
}
function ejercicio(practica,i,puntos=0){
  const q=reto(i%27)
  abrir(practica?'Campamento':'El guardián',`
  ${practica?'<label>Practicar letra <select id="elegir">'+letras.map(({letra},n)=>`<option value="${n}" ${n===i?'selected':''}>${letra}</option>`).join('')+'</select></label>':`Aciertos · ${puntos} de 3`}
  <p>¿Con qué letra empieza esta palabra?</p>
  <strong>${q.palabra}</strong><br>
  <button id="oir">Escuchar palabra</button>
  <div>${q.opciones.map(l=>`<button class="letra">${l}</button>`).join('')}</div>
  <p role="status" id="mensaje"></p>
  <button hidden id="seguir">Continuar</button>`)
  if(practica) $('elegir').onchange=e=>ejercicio(true,Number(e.target.value))
  $('oir').onclick=()=>hablar(q.palabra,jugador.ritmo)
  if(!window.speechSynthesis) $('oir').hidden=true
  for(const boton of panel.querySelectorAll('.letra')) boton.onclick=()=>{
    if(boton.textContent!==q.letra){
      $('mensaje').textContent='¡Sigue intentando! Mira la primera letra.'
      return
    }
    for(const b of panel.querySelectorAll('.letra')) b.disabled=true
    $('mensaje').textContent='¡Muy bien! '+q.palabra+' empieza con '+q.letra+'.'
    if(!practica){
      jugador.nivel++
      if(puntos===2){
        jugador.saldo+=30
        $('mensaje').textContent+=' ¡Misión cumplida! Ganaste 30 monedas.'
      }
      guardar()
    }
    const seguir=$('seguir')
    seguir.hidden=false
    seguir.textContent=practica?'Repetir':puntos===2?'Volver al bosque':'Siguiente'
    seguir.onclick=()=>practica?ejercicio(true,i):puntos===2?modal.close():ejercicio(false,jugador.nivel,puntos+1)
    seguir.focus()
  }
}
$('usar').onclick=()=>{
  if(zona) ejercicio(zona==='Practicar',jugador.nivel%27,jugador.nivel%3)
}
$('correr').onclick=()=>{
  rapido=!rapido
  $('correr').setAttribute('aria-pressed',rapido)
  $('correr').textContent=rapido?'Caminar':'Correr'
}
addEventListener('keydown',e=>{
  if(modal.open)return
  teclas.add(e.code)
  if(e.code==='KeyE'&&!e.repeat) $('usar').click()
})
addEventListener('keyup',e=>teclas.delete(e.code))
addEventListener('blur',parar)
const pad=$('pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
  if(!pad.hasPointerCapture(e.pointerId))return
  const r=pad.getBoundingClientRect()
  const a=e.clientX-r.x-r.width/2,b=e.clientY-r.y-r.height/2
  const radio=Math.max(30,Math.hypot(a,b))
  ax=a/radio
  az=b/radio
  pad.firstChild.style.transform=`translate(${ax*28}px,${az*28}px)`
}
pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=parar

const pulsa=(a,b)=>Number(teclas.has(a)||teclas.has(b))
function libre(a,b){
  if(Math.abs(a)>5.8||b>8||b< -10.75)return false
  if(b< -2.6&&b> -9.4&&Math.abs(a)>1.25)return false
  return Math.hypot(a+4,b)>2.25&&Math.hypot(a+3,b-2)>.98
}
let antes=performance.now()
function cuadro(t){
  const dt=Math.min(.1,(t-antes)/1000)
  antes=t
  if(!modal.open){
    const dx=ax+pulsa('KeyD','ArrowRight')-pulsa('KeyA','ArrowLeft')
    const dz=az+pulsa('KeyS','ArrowDown')-pulsa('KeyW','ArrowUp')
    const paso=dt*(rapido||pulsa('ShiftLeft','ShiftRight')?6:3)/Math.max(1,Math.hypot(dx,dz))
    if(libre(x+dx*paso,z)) x+=dx*paso
    if(libre(x,z+dz*paso)) z+=dz*paso
    const cerca=Math.hypot(x+3,z-1)<3.95
    zona=cerca?'Practicar':Math.hypot(x,z+12)<2.9?'Hablar':''
    const texto=cerca?'Campamento · Practica sin perder monedas':zona?'Guardián · Consigue 3 aciertos':z< -9?'Acércate al guardián':z< -2?'Sigue hasta el guardián':'Cruza el puente y habla con el guardián'
    if($('objetivo').textContent!==texto){
      $('objetivo').textContent=texto
      $('usar').disabled=!zona
      $('usar').textContent=zona||'Interactuar'
    }
    dibujar(x,z,dx,dz,t)
  }
  requestAnimationFrame(cuadro)
}
cuadro(performance.now())
