import * as T from './lib/three.js'
import {GLTFLoader} from './lib/gltf.js'
import {altura,sector,barreras,distancia,caminos,secundarios,secretos} from './alba.js'
import {registrar} from './colision.js'

const loader=new GLTFLoader()
const raiz=new URL('./modelos/alba/',import.meta.url)
const cargar=n=>loader.loadAsync(new URL(n+'.glb',raiz).href)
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
  const obj=modelos.pueblo.scene.getObjectByName(nombre+'_origen').clone()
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
  const proxy=colision(x,y,z,escala*1.05,h*.69,escala*1.05)
  arboles.push({nombre,matriz,x,z,proxy})
}
const especies=[]
function vegetacion(){
  for(const [x,z,h,n] of [[-6.7,-1.85,8.2,'arce'],[6.8,-1.85,8.6,'fresno'],[-10,5.5,8,'arce'],[11,6,7,'fresno'],[-4.5,12,7,'fresno'],[8,11,9,'arce'],[-30,0,11,'arce'],[-21,-1,12,'abeto']]){
    arbol(x,z,h,n)
    barreras.push([x,z,.73,.73])
  }
  for(let j=0;j<220;j++){
    const x=-51+azar()*64,z=17+azar()*28
    if(distancia(x,z,rutas)<2.8||barreras.some(([a,b,w,d])=>Math.abs(a-x)<w+1.75&&Math.abs(b-z)<d+1.75))continue
    if(sector(x,z)>1||x>-18&&z<36)continue
    arbol(x,z,6+azar()*8)
    barreras.push([x,z,.75,.75])
  }
  for(const nombre of ['fresno','arce','abeto']){
    const elementos=arboles.filter(a=>a.nombre===nombre)
    const original=modelos[nombre].scene.children[0]
    const m=new T.InstancedMesh(original.geometry,original.material,elementos.length)
    preparar(m)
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
  for(let u=-48;u<15;u+=8)for(let v=-8;v<40;v+=8){
    const pos=[],rgb=[]
    const tono=new T.Color()
    function punto(x,y,z,c,l){
      pos.push(x,y,z)
      tono.set(c).multiplyScalar(l)
      rgb.push(tono.r,tono.g,tono.b)
    }
    for(let i=0;i<160;i++){
      const x=u+azar()*8,z=v+azar()*8
      if(sector(x,z)>1||Math.abs(x)<12&&z< -2.65||distancia(x,z,rutas)<1.5+azar()*.7)continue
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

function personaje(nombre,x,z,s,rol,padre=bosque){
  const {scene,animations}=modelos[nombre]
  scene.traverse(preparar)
  scene.scale.setScalar(s)
  scene.position.set(x,altura(x,z),z)
  const mixer=new T.AnimationMixer(scene)
  const clips={}
  for(const clip of animations)clips[clip.name]=mixer.clipAction(clip)
  clips.Idle.play()
  let capa
  scene.traverse(n=>{
    if(n.isMesh&&n.name.includes('Cape')){
      n.material=n.material.clone()
      n.material.map=null
      capa=n.material
    }
  })
  padre.add(scene)
  actores.push({scene,mixer,clips,rol,capa,x,z,actual:clips.Idle})
}
function animar(dt,heroe,x,z,velocidad,exterior){
  for(const a of actores){
    const {scene,mixer,clips,rol,capa}=a
    const jugador=rol==='héroe'||rol==='heroína'
    const d=Math.hypot(a.x-x,a.z-z)
    scene.visible=jugador?(rol==='heroína')===heroe.pelo.visible:exterior&&d<23
    if(!scene.visible)continue
    let accion=clips.Idle
    if(jugador){
      scene.position.copy(heroe.grupo.position)
      scene.rotation.y=heroe.grupo.rotation.y+Math.PI
      if(capa)capa.color.copy(heroe.capa.material.color)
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
  const mapa=new T.TextureLoader().load(new URL('suelo.webp',raiz).href)
  mapa.wrapS=mapa.wrapT=T.RepeatWrapping
  mapa.anisotropy=2
  const m=new T.MeshLambertMaterial({vertexColors:true})
  m.onBeforeCompile=shader=>{
    shader.uniforms.grano={value:mapa}
    shader.vertexShader='varying vec3 terreno;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nterreno=vec3(position.xz,arteLocal);')
    shader.vertexShader='attribute float arteLocal;\n'+shader.vertexShader
    shader.fragmentShader='varying vec3 terreno;uniform sampler2D grano;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 detalle=texture2D(grano,terreno.xy/6.5).rgb;
      float pavimento=smoothstep(0.015,0.30,diffuseColor.r-diffuseColor.g);
      float plaza=smoothstep(-15.,-8.,terreno.x);
      vec3 pasto=mix(vec3(.49,.62,.47),vec3(1.23,1.20,.93),detalle.r);
      vec3 sendero=mix(vec3(.66,.64,.61)+detalle.b*.56,vec3(.38,.34,.30)+detalle.g*.78,plaza);
      diffuseColor.rgb*=mix(vec3(1.),mix(pasto,sendero,pavimento),terreno.z);
    `)
  }
  const suelo=new T.Mesh(geo,m)
  suelo.receiveShadow=true
  return suelo
}

export async function montarArte(mundo,motor,sol,ambiente){
  const listado=['pueblo','fresno','arce','abeto','Rogue_Hooded','Rogue','Mage','Knight','Skeleton_Minion']
  await Promise.all(listado.map(async n=>{modelos[n]=await cargar(n)}))
  pueblo()
  vegetacion()
  pradera()
  personaje('Rogue_Hooded',0,6,1.12,'héroe',mundo.parent)
  personaje('Rogue',0,6,1.12,'heroína',mundo.parent)
  personaje('Mage',-7,4,1.05,'guía')
  personaje('Knight',-29,1,1.1,'guía')
  personaje('Skeleton_Minion',4.75,-1,1.04,'rival')
  mundo.add(bosque)
  motor.shadowMap.type=T.PCFShadowMap
  motor.shadowMap.autoUpdate=false
  const lado=navigator.maxTouchPoints>1?512:1024
  sol.shadow.mapSize.set(lado,lado)
  sol.shadow.normalBias=.035
  sol.shadow.bias=-.00035
  Object.assign(sol.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:68})
  sol.shadow.camera.updateProjectionMatrix()
  mundo.add(sol.target)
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
      escena.fog.color.set(0xffedbe).lerp(neblina,profundo)
      escena.fog.density=.036+profundo*.017
      escena.background.set(0x92d5fa).lerp(neblina,profundo)
      if(t-ultimo>85){
        const y=altura(x,z)
        sol.target.position.set(x,y,z)
        sol.position.set(x-14,y+24,z+9)
        motor.shadowMap.needsUpdate=true
        ultimo=t
      }
    }
    animar(dt,heroe,x,z,intensidad,mundo.visible)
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
