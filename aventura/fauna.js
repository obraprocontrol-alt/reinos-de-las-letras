import {altura} from './alba.js'

// Solo se carga cada GLB una vez. Las copias comparten material y geometría.
export function cargarFauna(mundo){
  const animales=[]
  async function iniciar(){
    const {GLTFLoader}=await import('./lib/gltf.js')
    const loader=new GLTFLoader()
    await Promise.all(['zorro','ciervo'].map(async (nombre,i)=>{
      const url=new URL('./modelos/'+nombre+'.glb',import.meta.url)
      const {scene}=await loader.loadAsync(url.href)
      scene.name=nombre
      scene.traverse(m=>{if(m.isMesh)m.material.flatShading=true})
      for(const [x,z] of (i?[[-20,11],[-33,-11],[19,6]]:[[-2,3],[15,-14],[-47,7]])){
        const modelo=scene.clone()
        mundo.add(modelo)
        animales.push({modelo,x,z})
      }
    }))
  }
  requestAnimationFrame(()=>iniciar().catch(e=>console.warn('Fauna no disponible',e)))
  return (t,a,b)=>{
    for(const {modelo,x,z} of animales){
      modelo.visible=Math.hypot(a-x,b-z)<29
      if(!modelo.visible)continue
      const angulo=t*.00038+x
      const u=x+.68*Math.sin(angulo),v=z+.42*Math.cos(angulo)
      modelo.position.set(u,altura(u,v)+.024*Math.sin(t*.004+x),v)
      modelo.rotation.y=angulo+1.57
    }
  }
}
