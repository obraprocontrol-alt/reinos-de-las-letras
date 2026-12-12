import {regiones} from './regiones.js'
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
for(let j=0;j<16;j++) pieza(0xb96b37,0,.105,-9+j*.4,3.6,.12,.375)
// Campamento
pieza(0xe76838,-4,1.45,0,2.2,3,2.2,new T.ConeGeometry(1,1,6))
pieza(0x533332,-4,.65,1.51,1,1.3,.8)
pieza(madera,-4,3,0,.08,1.6,.08)
pieza(oro,-3.5,3.5,0,1,.55,.08)
sombra(-3,2,1)
for(let a=0;a<6;a++) pieza(0x736263,-3+.54*Math.cos(a),.14,2+.54*Math.sin(a),.24,.2,.24,roca)
pieza(0xff671c,-3,.46,2,.45,.94,.45,cono)
pieza(oro,-3,.36,2.2,.26,.77,.26,cono)

function persona(guardian,region=0){
  const grupo=new T.Group()
  escena.add(grupo)
  const parte=(...args)=>pieza(...args.slice(0,7),args[7]||caja,grupo)
  const botas=[]
  for(const s of [-1,1]){
    botas.push(parte(0x493040,s*.17,.3,0,.28,.59,.35))
    parte(guardian?oro:0x387897,s*.43,.94,0,.24,.62,.32)
    parte(oro,s*.41,1.22,0,.34,.22,.44)
  }
  parte(guardian?regiones[region].color:0x216291,0,.95,0,.68,.8,.48)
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
    if(region===1)parte(oro,0,2,0,.94,.35,.85,roca)
    if(region===2)for(const a of [-1,1])parte(0xbfffff,a*.35,2,0,.19,.79,.19,cono)
    if(region===3)parte(0x321450,0,2,0,.64,1.4,.62,cono)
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
const piramide=new T.ConeGeometry(1,1,4)
function paisaje(i,r){
  const suelo=[0x91c94c,0xf1b95c,0xe3f7ff,0x433557][i]
  pieza(suelo,0,-.52,0,80,1,80)
  pieza(r.camino,0,0,0,4,.025,50)
  pieza(r.camino,0,0,-10.6,11,.02,2.4)
  pieza(r.camino,3.5,0,.5,4,.02,4.8)
  pieza([0x37bbdf,0x29beb8,0x62c1ed,0x733cb3][i],0,.04,-6,70,.06,6)
  for(const s of [-1,1]){
  for(let j=-9;j<=-3;j+=2) pieza(madera,s*1.72,.52,j,.22,1,.22)
  pieza(madera,s*1.72,.89,-6,.17,.17,6.3)
  }
  if(i===0){
    for(const s of [-1,1]){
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
  }else{
    const hielo=i===2, arena=i===1
    const sol=arena?0xfff2ad:hielo?0xfdfcff:0xff99ce
    pieza(sol,9,12,-32,3,3,3,roca)
    for(const s of [-1,1]){
      for(let n=0;n<14;n++){
        const x=s*((arena?13:9)+Math.random()*7),z=6-n*2.5
        if(arena){
          pieza(0xe39449,x,0,z,5,2+Math.random()*4,5,roca)
          if(n%3===0){
            pieza(madera,s*7,2,z,.23,4,.23,tubo)
            for(let a=0;a<6;a++){
              pieza(0x38865b,s*7+Math.sin(a),4,z+Math.cos(a),.56,.28,1.5,roca).rotation.y=a
            }
          }
        }else if(hielo){
          const h=7+Math.random()*14
          pieza(0x6477af,x,0,z,6,h,6,cono)
          pieza(0xffffff,x,h*.35,z,1.9,h*.32,1.9,cono)
        }else{
          pieza(0x231934,x,2,z,2,6+Math.random()*9,2,cono)
          pieza(0x281c39,s*7,2,z,.25,4,.25,tubo)
          for(const a of [-1,1]) pieza(0x281c39,s*7+a*.62,3,z,.19,2,.19).rotation.z=-a*.78
          pieza(0xffceae,x,Math.random()*15,-25,.08,.08,.08,roca)
        }
        for(let j=0;j<5;j++){
          const h=.3+Math.random()*(hielo?3:.7)
          pieza(arena?0xbc7043:hielo?(j%2?0x38dafa:0x9d8dfa):0xd268ff,
            s*(6+Math.random()*2),h/2,z+Math.random(),.28,h,.28,arena?roca:cono).rotation.z=Math.random()-.5
        }
      }
    }
    if(arena){
      for(const x of [-6,2,11]){
        pieza(0xd99244,x,0,-25,10,x===2?26:16,10,piramide)
      }
      for(const x of [-2,2]){
        pieza(0xc98545,x,3,-17,1,6,1)
        pieza(oro,x,6.6,-17,.78,1.2,.78,piramide)
      }
    }else if(hielo){
      for(let j=-5;j<=5;j++){
        const h=13-Math.abs(j)*1.7
        pieza(j%2?0x5e99ed:0x44d4f6,j*1.7,h/2,-21,1.25,h,1.25,tubo)
        pieza(0xd7faff,j*1.7,h+1.65,-21,1.25,3.4,1.25,cono)
      }
    }else{
      for(let j=-3;j<=3;j++){
        const h=j%2?10:6
        pieza(0x201433,j*3,h/2,-20,1.6,h,1.6,tubo)
        pieza(0x170f2c,j*3,h+2,-20,2,5,2,cono)
        for(let k=2;k<h;k+=2)pieza(0xff8642,j*3,k,-18.39,.42,1,.08)
      }
    }
  }
  // Portal del cruce y cofre del ramal derecho.
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8
    pieza(j%2?oro:0x65f8f9,-4+1.32*Math.cos(a),1.5+1.32*Math.sin(a),-12,.29,.53,.42).rotation.z=a
  }
  pieza(0x285083,-4,1.5,-12,1.26,1.26,.15,roca)
  pieza(0xffec93,-4,1.5,-11.8,.65,.65,.1).rotation.z=.785
  pieza(madera,3,.44,2,1.4,.84,.9)
  for(const a of [-.52,.52])pieza(oro,3+a,.46,2,.14,.88,.96)
  pieza(oro,3,.65,2.49,.28,.3,.1)
  criatura(i,4.75,-1,false,r.color)
  criatura(i,4,-12,true,r.color)
}

function criatura(i,x,z,jefe,color){
  const k=jefe?1.72:.86
  function forma(c,a,b,d,w,h,f,g=roca){
    return pieza(c,x+k*a,k*b,z+k*d,k*w,k*h,k*f,g)
  }
  const oscuro=0x281e37
  if(jefe){
    // Rasgos propios de cada jefe, visibles desde el otro lado del puente.
    if(i===2)forma(0x3564ab,0,.8,0,1.6,1.4,1.1,caja)
    if(i===3)for(const s of [-1,1]){
      forma(0xc462e0,s*1.36,1.63,-.15,.67,1.9,.25,cono).rotation.z=-s*.78
    }
    if(i===0)forma(0xbd783f,0,.82,.65,.47,.34,.39)
    if(i===1)for(const s of [-1,1])forma(0xf76331,s*1.1,1.15,.4,.45,.65,.54)
  }
  forma(color,0,1,0,.86,.83,.72)
  forma(oscuro,0,1.15,.57,.69,.38,.24)
  for(const s of [-1,1]){
    forma(0xffe080,s*.27,1.17,.8,.12,.16,.06)
    forma(oscuro,s*.36,.2,.18,.27,.21,.35)
    if(i===0){
      forma(0xd4b477,s*.78,1.37,0,.28,.75,.28,cono).rotation.z=-s*.97
      if(jefe)for(let j=0;j<3;j++){
        forma(oro,s*(.55+j*.23),1.86+j*.14,0,.08,.4,.08,tubo)
      }
    }else if(i===1){
      for(let j=-1;j<=1;j++)forma(oscuro,s*.87,.47,j*.4,.13,.64,.12,tubo).rotation.z=s*.88
      forma(oro,s*.84,1,.53,.35,.35,.29)
      if(jefe)for(let j=0;j<8;j++)forma(j===7?oro:color,0,1.5+Math.sin(j*.34)*1.15,-.75+j*.18,.22,.25,.23)
    }else if(i===2){
      forma(0x77e6ff,s*.84,.95,0,.34,.69,.51,jefe?caja:roca)
      forma(0xb9ffff,s*.47,1.83,0,.34,.92,.34,cono)
      if(!jefe)forma(oro,0,.93,.85,.18,.36,.22,cono).rotation.x=3.14
    }else{
      forma(0x372063,s*1.05,1.28,0,.59,1.35,.29,cono).rotation.z=-s*.7
      forma(0xff96ec,s*.45,1.74,0,.21,.8,.21,cono)
    }
  }
  if(jefe)for(let j=-1;j<=1;j++)forma(oro,j*.22,2.12,.3,.16,.52,.16,cono)
}

export const heroe=persona(false)
const suelo=new T.Group()
escena.add(suelo)
pieza(0x977443,0,0,0,.68,.012,.42,tubo,suelo)
// Un lote por geometría para reducir el trabajo en móviles.
function agrupar(destino){
for(const [geo,objetos] of lotes){
  const lote=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),objetos.length)
  objetos.forEach((o,i)=>{
    o.updateMatrix()
    lote.setMatrixAt(i,o.matrix)
    lote.setColorAt(i,o.material.color)
    o.material.dispose()
  })
  destino.add(lote)
}
lotes.clear()
}
agrupar(escena)
const mundos=regiones.map((r,i)=>{
  const grupo=new T.Group()
  paisaje(i,r)
  grupo.add(persona(true,i).grupo)
  agrupar(grupo)
  escena.add(grupo)
  return grupo
})
export function cambiar(i){
  mundos.forEach((g,n)=>g.visible=n===i)
  escena.background.set(regiones[i].cielo)
  escena.fog.color.set(regiones[i].niebla)
  heroe.grupo.rotation.y=0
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
