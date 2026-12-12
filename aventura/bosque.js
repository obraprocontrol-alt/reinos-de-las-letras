import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'

const escena=new T.Scene(), cam=new T.PerspectiveCamera(53,1,.1,120)
const motor=new T.WebGLRenderer({antialias:true})
document.body.prepend(motor.domElement)
escena.background=new T.Color(0x99dffc)
escena.fog=new T.FogExp2(0xc5ebf9,.026)
escena.add(new T.HemisphereLight(0xfffafa,0x959fae,1.85))
const sol=new T.DirectionalLight(0xffebbf,2.1)
sol.position.set(6,12,5)
escena.add(sol)

function ajustar(){
  cam.aspect=innerWidth/innerHeight
  cam.fov=cam.aspect<.8?68:53
  cam.updateProjectionMatrix()
  motor.setPixelRatio(Math.min(devicePixelRatio,1.5))
  motor.setSize(innerWidth,innerHeight)
}
addEventListener('resize',ajustar)
ajustar()

const caja=new T.BoxGeometry(), cono=new T.ConeGeometry(1,1,8)
const roca=new T.DodecahedronGeometry(), tubo=new T.CylinderGeometry(1,1,1,12)
const lotes=new Map()
function pieza(color,x,y,z,w,h,d,g=caja,padre=escena){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,flatShading:true}))
  m.position.set(x,y,z)
  m.scale.set(w,h,d)
  if(padre===escena){
    if(!lotes.has(g)) lotes.set(g,[])
    lotes.get(g).push(m)
  }else padre.add(m)
  return m
}
const oro=0xffbb33, techo=0x434583, piedra=0xd3c5af, madera=0x754125
const sombra=(x,z,r)=>pieza(0x639744,x,.015,z,r,.025,r*.65,tubo)
pieza(0x91c94c,0,-.52,0,70,1,70)
pieza(0xecc179,0,0,0,4,.025,50)
pieza(0x37bbdf,0,.04,-6,70,.06,6)
for(let j=0;j<16;j++) pieza(0xb96b37,0,.105,-9+j*.4,3.6,.12,.375)
for(const s of [-1,1]){
  for(let j=-9;j<=-3;j+=2) pieza(madera,s*1.72,.52,j,.22,1,.22)
  pieza(madera,s*1.72,.89,-6,.17,.17,6.3)
  for(let j=0;j<8;j++){
    pieza(0x718ea5,s*(3+5*j),0,-34-Math.random()*6,9,16+Math.random()*18,10,cono)
  }
  for(let j=0;j<100;j++){
    const x=s*(8+Math.random()*21),z=Math.random()*39-25
    if(Math.abs(z+6)<3) continue
    const k=.65+Math.random()*.8
    sombra(x,z,k*1.55)
    pieza(madera,x,k,z,.45,k*2,.45)
    for(let a=0;a<3;a++){
      const r=k*(1.7-a*.3)
      pieza([0x106353,0x188465,0x3da462][a],x,(2.3+a)*k,z,r,k*3,r,cono)
    }
  }
  for(let j=0;j<240;j++){
    const x=s*(2.15+Math.random()*6),z=Math.random()*28-19
    if(Math.abs(z+6)<3){
      pieza(0x93ebfc,x,.079,z,.5,.01,.06)
    }else{
      pieza(j%5?0x548d35:j%2?0xffda47:0xfffaf3,x,.12,z,.095,.25,.095,j%5?cono:roca)
    }
  }
}
// Fortaleza y estandartes
pieza(piedra,0,2,-21,14,4,2)
pieza(madera,0,1.6,-19.95,3,3.2,.2)
for(let i=-6;i<=6;i++) pieza(piedra,i,4.3,-21,.65,.7,2)
for(const x of [-6,0,6]){
  const h=x?6:9,z=x?-20:-24
  pieza(piedra,x,h/2,z,1.85,h,1.85,tubo)
  pieza(0x937d79,x,h-.3,z,2,.5,2,tubo)
  pieza(techo,x,h+1.8,z,2.25,4,2.25,cono)
  pieza(madera,x,h+4,z,.09,2,.09)
  pieza(0xc12d48,x+.76,h+4.55,z,1.5,.78,.06)
  pieza(0x28334a,x,h-1.6,z+1.84,.48,1.4,.1)
}
for(const x of [-3,3]){
  pieza(0xbb2446,x,2.75,-19.9,1.2,2.7,.1)
  pieza(oro,x,3,-19.81,.55,.55,.1).rotation.z=.785
}
// Campamento
pieza(0xe76838,-4,1.45,0,2.2,3,2.2,new T.ConeGeometry(1,1,6))
pieza(0x533332,-4,.65,1.51,1,1.3,.8)
pieza(madera,-4,3,0,.08,1.6,.08)
pieza(oro,-3.5,3.5,0,1,.55,.08)
sombra(-3,2,1)
for(let a=0;a<6;a++) pieza(0x736263,-3+.54*Math.cos(a),.14,2+.54*Math.sin(a),.24,.2,.24,roca)
pieza(0xff671c,-3,.46,2,.45,.94,.45,cono)
pieza(oro,-3,.36,2.2,.26,.77,.26,cono)

function persona(guardian){
  const grupo=new T.Group()
  escena.add(grupo)
  const parte=(...args)=>pieza(...args.slice(0,7),args[7]||caja,grupo)
  const botas=[]
  for(const s of [-1,1]){
    botas.push(parte(0x493040,s*.17,.3,0,.28,.59,.35))
    parte(guardian?oro:0x387897,s*.43,.94,0,.24,.62,.32)
    parte(oro,s*.41,1.22,0,.34,.22,.44)
  }
  parte(guardian?techo:0x216291,0,.95,0,.68,.8,.48)
  parte(madera,0,.78,0,.73,.12,.52)
  parte(0xf0ad73,0,1.6,0,.62,.58,.55)
  for(const s of [-1,1]) parte(0x291731,s*.14,1.59,-.28,.062,.095,.03)
  parte(guardian?0x8997be:0x532d29,0,1.88,0,.72,.29,.66)
  parte(guardian?oro:0x773723,0,1.66,.24,.69,.4,.24)
  const pelo=parte(0x733320,0,1.46,.4,.32,.8,.31)
  pelo.visible=false
  const capa=parte(0xd73643,0,.87,.34,.83,1.04,.12)
  capa.rotation.x=-.19
  parte(oro,0,1.08,.4,.28,.28,.06).rotation.z=.785
  if(guardian){
    grupo.rotation.y=Math.PI
    grupo.position.set(0,0,-12)
    grupo.scale.setScalar(1.3)
    parte(oro,0,2.23,0,.14,.56,.7)
    parte(oro,0,3,0,.15,.46,.15)
    parte(oro,0,2.61,0,.15,.15,.15)
    sombra(0,-12,1.1)
  }
  return {grupo,botas,pelo,capa}
}
persona(true)
export const heroe=persona(false)
const suelo=new T.Group()
escena.add(suelo)
pieza(0x977443,0,0,0,.68,.012,.42,tubo,suelo)
// Un lote por geometría para reducir el trabajo en móviles.
for(const [geo,objetos] of lotes){
  const lote=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),objetos.length)
  objetos.forEach((o,i)=>{
    o.updateMatrix()
    lote.setMatrixAt(i,o.matrix)
    lote.setColorAt(i,o.material.color)
    o.material.dispose()
  })
  escena.add(lote)
}

export function dibujar(x,z,dx,dz,t){
  const y=z<=-2.6&&z>=-9.4 ? .18 : 0
  const paso=dx||dz?Math.sin(t*.013):0
  heroe.grupo.position.set(x,y+.05*Math.abs(paso),z)
  suelo.position.set(x,y+.035,z)
  if(dx||dz) heroe.grupo.rotation.y=Math.atan2(-dx,-dz)
  heroe.botas[0].rotation.x=paso*.62
  heroe.botas[1].rotation.x=-paso*.62
  cam.position.set(x*.83,3.65,z+5)
  cam.lookAt(x*.9,1.35,z-3)
  motor.render(escena,cam)
}
