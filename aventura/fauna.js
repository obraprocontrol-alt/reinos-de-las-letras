import {altura,sector,puntos} from './alba.js'
import {GLTFLoader} from './lib/gltf.js'

// Las patas opuestas avanzan juntas. La cola y el hocico tienen ciclos propios.
function postura(malla,ciervo){
  const pos=malla.geometry.attributes.position
  const base=pos.array.slice()
  const alto=ciervo?1.07:.58
  return (t,paso,ritmo)=>{
    const avance=Math.sin(paso)*ritmo
    const cola=Math.sin(t*.004)*.22
    const nariz=Math.sin(t*.003)*.073
    for(let i=0;i<base.length;i+=3){
      const x=base[i],y=base[i+1],z=base[i+2]
      const pie=Math.max(0,1-y/(alto*.65))*Math.sign(x*z)
      pos.array[i]=x+cola*Math.max(0,-z-.66)
      pos.array[i+1]=y+Math.max(0,pie*Math.cos(paso))*.1*ritmo+nariz*Math.max(0,z-.66)
      pos.array[i+2]=z+pie*avance*.19
    }
    pos.needsUpdate=true
  }
}

export async function cargarFauna(mundo){
  const animales=[]
  const loader=new GLTFLoader()
  const sitios={zorro:[[-2,3],[15,-14],[-47,7]],ciervo:[[-20,11],[-33,-11],[19,6]]}
  for(const p of puntos.filter(p=>p.i<2&&p.tipo==='Desafiar')){
    sitios[p.i?'lobo':'rata']=[[p.x,p.z]]
  }
  await Promise.all(Object.entries(sitios).map(async ([nombre,lugares])=>{
    const url=new URL('./modelos/'+nombre+'.glb',import.meta.url)
    const glb=await loader.loadAsync(url.href).catch(e=>console.warn(nombre,e))
    if(!glb)return
    const {scene}=glb
    scene.name=nombre
    for(const [x,z] of lugares){
      const modelo=scene.clone()
      const rival=nombre==='rata'||nombre==='lobo'
      modelo.scale.setScalar(nombre==='rata'?.72:nombre==='lobo'?1.24:1)
      let mover
      modelo.traverse(m=>{
        if(!m.isMesh)return
        m.material.flatShading=true
        if(sector(x,z)>1)return
        m.castShadow=true
        m.geometry=m.geometry.clone()
        mover=postura(m,nombre==='ciervo')
      })
      mundo.add(modelo)
      animales.push({modelo,x,z,rival,mover})
    }
  }))
  return (t,a,b)=>{
    for(const {modelo,x,z,rival,mover} of animales){
      const d=Math.hypot(a-x,b-z)
      modelo.visible=d<29
      if(!modelo.visible)continue
      const fase=t*.00038+x
      const angulo=mover?fase-.82*Math.sin(fase):fase
      const u=rival?x:x+.68*Math.sin(angulo),v=rival?z:z+.42*Math.cos(angulo)
      modelo.position.set(u,altura(u,v)+(mover?0:.024*Math.sin(t*.004+x)),v)
      modelo.rotation.y=rival?Math.atan2(a-x,b-z):angulo+1.57
      if(mover)mover(t,angulo*9,rival?0:1-.82*Math.cos(fase))
      if(rival)modelo.scale.y=modelo.scale.x*(1+.035*Math.sin(t*(d<4?.007:.003)))
    }
  }
}
