import {clone} from './lib/clonar.js'
import {acabado,textura} from './relieve.js'
import * as T from './lib/three.js'
import {GLTFLoader} from './lib/gltf.js'
import {altura,sector,puntos,barreras,distancia,caminos,secundarios,secretos} from './alba.js'
import {registrar} from './colision.js'

const loader=new GLTFLoader()
const raiz=new URL('./modelos/alba/',import.meta.url)
const cargar=n=>loader.loadAsync(new URL((n==='ciervo'?'../':'')+n+'.glb',raiz).href)
const bosque=new T.Group()
const arboles=[],estructuras=[],plantas=[],actores=[]
const modelos={}
let semilla=103
const azar=()=>((semilla=semilla*16807%2147483647)/2147483647)
const rutas=[...caminos,...secundarios,...secretos]
const base=new T.Matrix4()
const volumen=new T.BoxGeometry()
let aspas

// Volúmenes de cámara independientes de las miles de caras de cada modelo.
function colision(x,y,z,w,h,d){
  const proxy=new T.InstancedMesh(volumen,materialProxy,1)
  proxy.setMatrixAt(0,base.makeScale(w,h,d).setPosition(x,y+h/2,z))
  registrar(proxy,0)
  return proxy
}
const materialProxy=new T.MeshBasicMaterial()
function preparar(m){
  if(!m.isMesh)return
  m.castShadow=true
  m.receiveShadow=true
  m.material.roughness=.89
  m.material.metalness=0
}
function edificio(nombre,x,z,escala,giro=0,ancho=0,fondo=0,nuevo=false){
  const obj=(modelos.pueblo.scene.getObjectByName(nombre+'_origen')||modelos.fortaleza.scene.getObjectByName(nombre+'_origen')).clone()
  const y=altura(x,z)
  obj.scale.setScalar(escala)
  obj.position.set(x,y-.04,z)
  obj.rotation.y=giro
  obj.traverse(m=>{
    preparar(m)
    if(m.name.includes('windmill_top_fan'))aspas=m
  })
  bosque.add(obj)
  const proxy=ancho?colision(x,y,z,ancho,escala*.95,fondo):null
  if(nuevo)barreras.push([x,z,ancho*.5+.27,fondo*.5+.27])
  estructuras.push({obj,proxy,x,z})
  return obj
}

function pueblo(){
  const palacio=edificio('building_castle_blue',0,-36,5.2,0,9,3)
  palacio.position.y=6.9
  for(const x of [-6,6]){
    const torre=edificio('building_tower_A_blue',x,-33,4.5,0,4,4)
    torre.position.y=2.25
  }
  edificio('building_home_A_red',-9,-1,5.6,0,4,3.8)
  edificio('building_home_B_blue',9,-1,5,0,4,3.8)
  edificio('building_blacksmith_blue',-14,1,3.9,0,4,3.8)
  edificio('building_tavern_red',14,-1,4.7,0,4,3.8)
  edificio('building_home_A_red',-9,11,5.4,0,4,3.8)
  edificio('building_windmill_red',-15,10,6.7,0,3.6,3.6)
  edificio('building_market_red',5.58,1.9,2.15,-.35,3.25,1.6)
  edificio('tent',-4,0,4,.22,3,3)
  for(const [x,z,g] of [[-6.2,1,.26],[6.7,.32,-.25],[-5.4,8,1.1],[6.2,10,-1.22]]){
    edificio('barrel',x,z,2.2,g)
    edificio('crate_A_big',x+.61,z+.29,2.1,-g)
    edificio('sack',x-.41,z+.34,2.3,g)
  }
  edificio('wheelbarrow',-5.9,5.5,2.85,1)
  edificio('building_well_red',4.4,10,3.7,.2,2,2,true)
  edificio('building_home_B_blue',-5,17,6,Math.PI,4,4,true)
  edificio('building_tavern_red',6.9,19,6.6,-2.42,5,5,true)
  edificio('building_church_yellow',-3,30,8.8,Math.PI,6.4,6,true)
  edificio('building_lumbermill_blue',-17,25,5,-1,5,4,true)
  edificio('building_home_A_red',10,27,5.3,-1.88,4,3.9,true)
  edificio('building_home_B_blue',-14,34,5.7,2.5,4,4.3,true)
  edificio('building_home_A_red',-16,-4,6,.5,4,4,true)
}

// Las matrices de los árboles se agrupan por especie. La poda de distancia
// utiliza el centro del personaje, independientemente del giro de cámara.
export function arbol(x,z,h,tipo){
  const nombre=tipo||(['fresno','abeto','fresno','arce','abeto'])[Math.floor(azar()*5)]
  const escala=h/(nombre==='abeto'?10:8.4)
  const y=altura(x,z)
  const matriz=new T.Matrix4().makeRotationY(azar()*6.28).scale(new T.Vector3(escala,escala,escala)).setPosition(x,y,z)
  arboles.push({nombre,matriz,x,z,proxy:null})
}
const especies=[]
function vegetacion(){
  for(const [x,z,h,n] of [[-6.7,-1.85,8.2,'arce'],[6.8,-1.85,8.6,'fresno'],[-10,5.5,8,'arce'],[11,6,7,'fresno'],[-4.5,12,7,'fresno'],[8,11,9,'arce'],[-30,0,11,'arce'],[-21,-1,12,'abeto']]){
    if(sector(x,z)===0&&x!==-10&&x!==11)continue
    arbol(x,z,h,n)
    barreras.push([x,z,.73,.73])
  }
  for(let j=0;j<220;j++){
    const x=-51+azar()*64,z=17+azar()*28
    if(distancia(x,z,rutas)<2.8||barreras.some(([a,b,w,d])=>Math.abs(a-x)<w+1.75&&Math.abs(b-z)<d+1.75))continue
    if(sector(x,z)>1||x>-18&&z<36)continue
    const h=6+azar()*8
    if(sector(x,z)===0)continue
    arbol(x,z,h)
    barreras.push([x,z,.75,.75])
  }
  for(const nombre of ['fresno','arce','abeto']){
    const elementos=arboles.filter(a=>a.nombre===nombre)
    const original=modelos[nombre].scene.children[0]
    const m=new T.InstancedMesh(original.geometry,original.material,elementos.length)
    preparar(m)
    acabado(m.material,'hojas',3)
    // Usar la extensión real de copa y ramas, no solo el tronco.
    if(!original.geometry.boundingBox)original.geometry.computeBoundingBox()
    for(const a of elementos){
      const caja=original.geometry.boundingBox.clone().applyMatrix4(a.matriz)
      const centro=caja.getCenter(new T.Vector3())
      const tam=caja.getSize(new T.Vector3())
      a.proxy=colision(centro.x,caja.min.y,centro.z,Math.max(.1,tam.x),Math.max(.1,tam.y),Math.max(.1,tam.z))
    }
    m.frustumCulled=false
    bosque.add(m)
    especies.push({m,elementos})
  }
  for(const letra of 'ABCDE'){
    const original=modelos.pueblo.scene.getObjectByName('rock_single_'+letra+'_origen').children[0]
    const m=new T.InstancedMesh(original.geometry,original.material,52)
    let n=0
    for(let j=0;j<52;j++){
      const x=-46+azar()*58,z=-7+azar()*45
      if(sector(x,z)>1||distancia(x,z,rutas)<1.8||Math.abs(x)<6&&z<7)continue
      const s=1.2+azar()*(x< -14?5:2.6)
      m.setMatrixAt(n++,base.makeRotationY(azar()*6.28).scale(new T.Vector3(s,s*.84,s)).setPosition(x,altura(x,z)-.09,z))
    }
    m.count=n
    preparar(m)
    bosque.add(m)
  }
}
function pradera(){
  // Cada parcela combina briznas curvadas, helechos y flores silvestres.
  for(let u=-48;u<40;u+=8)for(let v=-40;v<40;v+=8){
    if(v>=16&&u>=16||sector(u+4,v+4)===3)continue
    const pos=[],rgb=[]
    const tono=new T.Color()
    function punto(x,y,z,c,l){
      pos.push(x,y,z)
      tono.set(c).multiplyScalar(l)
      rgb.push(tono.r,tono.g,tono.b)
    }
    const densidad=v< -8||u>=16?66:160
    for(let i=0;i<densidad;i++){
      const x=u+azar()*8,z=v+azar()*8
      if(sector(x,z)===3||Math.abs(x)<12&&z< -2.65&&z> -9.4||distancia(x,z,rutas)<1.5+azar()*.7)continue
      if(Math.abs(x)<2&&z< -18||Math.hypot(x+26,z+29)<5||Math.hypot(x-26,z+22)<3)continue
      const y=altura(x,z)-.04
      const h=(.14+azar()*.38)*(x< -14?1.5:1)
      const c=azar()<.5?0x9db83a:0x4c922d
      for(let k=0;k<5;k++){
        const a=k*1.256+i,dx=Math.sin(a),dz=Math.cos(a)
        const f=h*(.56+azar()*.57),d=.13*f
        punto(x-d*dz,y,z+d*dx,c,.4)
        punto(x+d*dz,y,z-d*dx,c,.5)
        punto(x+dx*f*.76,y+f,z+dz*f*.76,c,1.62)
      }
      if(i%6===0){
        const petalo=[0xffefb3,0xffcb35,0xe08aff,0xff824e][Math.floor(azar()*4)]
        for(let j=0;j<5;j++){
          const a=j*1.256
          punto(x,y+h,z,0xffb32a,1.25)
          for(const b of [a-.49,a+.49])punto(x+.117*Math.cos(b),y+h+.065,z+.117*Math.sin(b),petalo,1.5)
        }
      }
    }
    if(!pos.length)continue
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.computeVertexNormals()
    const m=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
    m.receiveShadow=true
    bosque.add(m)
    plantas.push({m,u:u+4,v:v+4})
  }
}


// Accesorios visibles en ambos avatares; geometría ligera para móviles.
function equipoVisual(scene){
  const grupos={}
  const caja=new T.BoxGeometry(), esfera=new T.SphereGeometry(1,12,8)
  function pieza(g,geo,color,x,y,z,w,h,d){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness:.35,roughness:.5}))
    m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
  }
  for(const id of ['sword','shield','armor','crown','dragon']){
    const g=new T.Group();g.visible=false;scene.add(g);grupos[id]=g
    if(id==='sword'){
      pieza(g,caja,0xc9e7ff,.48,.88,.12,.09,.83,.055).rotation.z=-.22
      pieza(g,caja,0xd6a339,.39,.49,.12,.28,.07,.09)
      pieza(g,caja,0x58371f,.37,.38,.12,.08,.23,.08)
    }else if(id==='shield'){
      pieza(g,esfera,0x245db5,-.43,.85,.18,.28,.39,.09)
      pieza(g,esfera,0xffc64a,-.43,.85,.26,.09,.09,.04)
    }else if(id==='armor'){
      pieza(g,caja,0xe4b63d,0,1,.15,.55,.46,.16)
      for(const s of [-1,1])pieza(g,esfera,0xffd35a,s*.34,1.19,0,.17,.14,.18)
    }else if(id==='crown'){
      pieza(g,new T.CylinderGeometry(.23,.22,.12,12,1,true),0xffcc33,0,1.65,0,1,1,1)
      for(let j=0;j<6;j++){const a=j*Math.PI/3;pieza(g,new T.ConeGeometry(.07,.16,4),0xffcc33,.22*Math.cos(a),1.78,.22*Math.sin(a),1,1,1)}
    }else{
      pieza(g,esfera,0x46a45b,.66,1.38,0,.22,.15,.29)
      pieza(g,esfera,0x64cc75,.66,1.53,.22,.13,.13,.15)
      for(const s of [-1,1])pieza(g,new T.ConeGeometry(.19,.35,3),0x237b48,.66+s*.22,1.48,0,1,1,.35).rotation.z=s*1.1
    }
  }
  return grupos
}

function personaje(nombre,x,z,s,rol,padre=bosque){
  const {animations,scene:original}=modelos[nombre]
  const scene=clone(original)
  scene.name=rol+' '+nombre
  scene.traverse(preparar)
  scene.scale.setScalar(s)
  scene.position.set(x,padre===bosque?altura(x,z):0,z)
  const mixer=new T.AnimationMixer(scene)
  const clips={}
  for(const clip of animations)clips[clip.name]=mixer.clipAction(clip)
  clips.Idle.play()
  let capa
  scene.traverse(n=>{
    if((rol==='héroe'||rol==='heroína')&&n.isMesh&&n.name.includes('Cape')){
      n.material=n.material.clone()
      n.material.map=null
      capa=n.material
    }
  })
  padre.add(scene)
  const equipo=(rol==='héroe'||rol==='heroína')?equipoVisual(scene):null
  actores.push({scene,padre,mixer,clips,rol,capa,equipo,x,z,actual:clips.Idle})
}
function animar(dt,heroe,x,z,velocidad,exterior){
  for(const a of actores){
    const {scene,mixer,clips,rol,capa}=a
    const jugador=rol==='héroe'||rol==='heroína'
    const d=Math.hypot(a.x-x,a.z-z)
    scene.visible=jugador?(rol==='heroína')===heroe.pelo.visible:(a.padre===bosque?exterior:a.padre.visible)&&d<23
    if(!scene.visible)continue
    let accion=clips.Idle
    if(jugador){
      scene.position.copy(heroe.grupo.position)
      scene.rotation.y=heroe.grupo.rotation.y+Math.PI
      if(capa)capa.color.copy(heroe.capa.material.color)
      for(const [id,g] of Object.entries(a.equipo||{}))g.visible=id===heroe.equipo
      if(velocidad>.24)accion=heroe.corriendo?clips.Running_A:clips.Walking_A
    }else{
      const delta=Math.atan2(x-a.x,z-a.z)-scene.rotation.y
      scene.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-3*dt))
      if(d<3.6)accion=rol==='rival'?clips.Taunt:clips.Cheer
    }
    if(a.actual!==accion){
      a.actual.fadeOut(.19)
      accion.reset().fadeIn(.19).play()
      a.actual=accion
    }
    mixer.update(dt)
  }
}

export function materialSuelo(geo){
  const mapa=textura('suelo')
  mapa.wrapS=mapa.wrapT=T.RepeatWrapping
  mapa.anisotropy=2
  const m=new T.MeshLambertMaterial({vertexColors:true})
  m.onBeforeCompile=shader=>{
    shader.uniforms.grano={value:mapa}
    shader.vertexShader='varying vec2 terreno;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nterreno=position.xz;')
    shader.fragmentShader='varying vec2 terreno;uniform sampler2D grano;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 detalle=texture2D(grano,terreno.xy/6.5).rgb;
      float pavimento=smoothstep(0.015,0.30,diffuseColor.r-diffuseColor.g);
      float plaza=smoothstep(-15.,-8.,terreno.x);
      vec3 pasto=mix(vec3(.49,.62,.47),vec3(1.23,1.20,.93),detalle.r);
      vec3 sendero=mix(vec3(.66,.64,.61)+detalle.b*.56,vec3(.38,.34,.30)+detalle.g*.78,plaza);
      diffuseColor.rgb*=mix(pasto,sendero,pavimento);
    `)
  }
  const suelo=new T.Mesh(geo,m)
  suelo.receiveShadow=true
  return suelo
}

export async function montarArte(mundos,motor,sol,ambiente){
  const mundo=mundos[0]
  const listado=['palma','fortaleza','Barbarian','Skeleton_Mage','Skeleton_Warrior','pueblo','fresno','arce','abeto','Rogue_Hooded','Rogue','Mage','Knight',...bestias.map(b=>b[0])]
  await Promise.all([...new Set(listado)].map(async n=>{modelos[n]=await cargar(n)}))
  pueblo()
  vegetacion()
  pradera()
  personaje('Rogue_Hooded',0,6,1.12,'héroe',mundo.parent)
  personaje('Rogue',0,6,1.12,'heroína',mundo.parent)
  personaje('Mage',-7,4,1.05,'guía')
  personaje('Knight',-29,1,1.1,'guía')
  for(const p of puntos.filter(p=>p.tipo==='Misión'&&p.i>1)){
    personaje(['Barbarian','Mage','Knight','Mage'][p.i-2],p.x,p.z,.97,'guía')
  }
  personaje('Skeleton_Warrior',4,-21,1.03,'rival')
  for(const [i,n] of ['Knight','Mage','Barbarian','Skeleton_Mage'].entries()){
    personaje(n,0,-12,1.26,'guardián',mundos[i])
  }
  const animarBestias=poblar(mundos)
  mundo.add(bosque)
  motor.shadowMap.type=T.PCFShadowMap
  motor.shadowMap.autoUpdate=false
  const lado=navigator.maxTouchPoints>1?512:1024
  sol.shadow.mapSize.set(lado,lado)
  sol.shadow.normalBias=.035
  sol.shadow.bias=-.00035
  Object.assign(sol.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:68})
  sol.shadow.camera.updateProjectionMatrix()
  mundo.parent.add(sol.target)
  let ultimo=-Infinity,antes=false
  return (x,z,t,dt,heroe,intensidad,local,escena)=>{
    heroe.grupo.visible=false
    if(local!==antes){
      sol.castShadow=local
      motor.shadowMap.enabled=local
      sol.color.set(local?0xffe2ac:0xffebbf)
      sol.intensity=local?2.85:2.1
      ambiente.intensity=local?1.51:1.85
      if(!local){
        sol.position.set(6,12,5)
        sol.target.position.set(0,0,0)
      }
      antes=local
      ultimo=-Infinity
    }
    if(local){
      const profundo=T.MathUtils.smoothstep(-x,10,25)
      if(mundo.visible&&sector(x,z)<2){
        escena.fog.color.set(0xffedbe).lerp(neblina,profundo)
        escena.fog.density=.031+profundo*.017
        escena.background.set(0x92d5fa).lerp(neblina,profundo)
      }
      if(t-ultimo>85){
        const y=mundo.visible?altura(x,z):0
        sol.target.position.set(x,y,z)
        sol.position.set(x-14,y+24,z+9)
        motor.shadowMap.needsUpdate=true
        ultimo=t
      }
    }
    animar(dt,heroe,x,z,intensidad,mundo.visible)
    animarBestias(x,z,t,dt)
    if(!mundo.visible)return
    aspas.rotation.z=t*.00047
    for(const a of estructuras)a.obj.visible=Math.hypot(a.x-x,a.z-z)<39&&(!a.proxy||a.proxy.instanceMatrix.array[0]!==0)
    for(const p of plantas)p.m.visible=local&&(x-p.u)**2+(z-p.v)**2<23*23
    for(const {m,elementos} of especies){
      let n=0
      for(const a of elementos){
        const dx=x-a.x,dz=z-a.z
        if(dx*dx+dz*dz>(a.nombre==='abeto'?36**2:26**2)||!a.proxy.instanceMatrix.array[0])continue
        m.setMatrixAt(n++,a.matriz)
      }
      m.count=n
      m.instanceMatrix.needsUpdate=true
    }
  }
}
const neblina=new T.Color(0x76a79a)

// Nombre, reino, posición, escala y altura de vuelo.
const bestias=[
  ['duende',0,4.75,-1,.86],['ciervo',0,4,-12,1.58],
  ['serpiente',0,-21,-21,1.17],['murcielago',0,-49,-26,.86,.62],['golem',0,22,-19,1],
  ['escarabajo',1,4.75,-1,.9],['escorpion',1,4,-12,1.28],
  ['buho',2,4.75,-1,.88,.3],['titan',2,4,-12,1.48],
  ['murcielago',3,4.75,-1,.92,.48],['dragon',3,4,-12,1.52,.65]
]
function poblar(mundos){
  const lista=bestias.map(([nombre,i,x,z,s,vuelo=0])=>{
    const obj=modelos[nombre].scene.clone()
    obj.traverse(preparar)
    obj.name='criatura '+nombre
    obj.scale.setScalar(s)
    const y=i?0:altura(x,z)
    obj.position.set(x,y+vuelo,z)
    mundos[i].add(obj)
    return {obj,x,y,z,s,vuelo}
  })
  for(let i=1;i<=3;i++){
    const mundo=mundos[i]
    const acampar=modelos.pueblo.scene.getObjectByName('tent_origen').clone()
    acampar.scale.setScalar(4)
    acampar.position.set(-4,0,0)
    acampar.traverse(preparar)
    mundo.add(acampar)
    if(i===1){
      const palma=modelos.palma.scene.children[0]
      const oasis=new T.InstancedMesh(palma.geometry,palma.material,14)
      preparar(oasis)
      for(let j=0;j<14;j++){
        const escala=.73+azar()*.59
        oasis.setMatrixAt(j,base.makeRotationY(azar()*6.28).scale(new T.Vector3(escala,escala,escala)).setPosition((j%2?1:-1)*(7+azar()*3),0,6-j*1.95))
      }
      mundo.add(oasis)
    }
    if(i===3){
      const torre=modelos.fortaleza.scene.getObjectByName('building_castle_red_origen').clone()
      torre.scale.setScalar(7)
      torre.position.set(0,-.65,-24)
      torre.traverse(preparar)
      mundo.add(torre)
    }
    for(const nombre of ['abeto','arce','rock_single_C','rock_single_E']){
      const roca=nombre.startsWith('rock')
      if(!roca&&(i===1||i===2&&nombre==='arce'))continue
      const original=roca?modelos.pueblo.scene.getObjectByName(nombre+'_origen').children[0]:modelos[nombre].scene.children[0]
      const m=new T.InstancedMesh(original.geometry,original.material.clone(),32)
      preparar(m)
      if(roca)m.material.color.set([0xffffff,0xffbe7a,0xd9eaff,0xb490dc][i])
      else m.material.color.set(i===2?0xb3e3fc:0xaa83d4)
      for(let j=0;j<32;j++){
        const z=12-j*.96+azar()*1.4
        const x=(j%2?1:-1)*((roca?6.5:9)+azar()*7)
        const escala=roca?1.7+azar()*5:.68+azar()*.72
        m.setMatrixAt(j,base.makeRotationY(azar()*6).scale(new T.Vector3(escala,escala,escala)).setPosition(x,0,z))
      }
      mundo.add(m)
    }
  }
  return (x,z,t,dt)=>{
    for(const {obj,x:a,y,z:b,s,vuelo} of lista){
      obj.visible=obj.parent.visible&&Math.hypot(x-a,z-b)<28
      if(!obj.visible)continue
      const delta=Math.atan2(x-a,z-b)-obj.rotation.y
      obj.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-3*dt))
      obj.position.y=y+vuelo*(1+.32*Math.sin(t*.003))
      obj.scale.y=s*(1+.028*Math.sin(t*.004+a))
      obj.rotation.z=vuelo*.09*Math.sin(t*.004)
    }
  }
}
