import {acabado} from './relieve.js'
// Los interiores pertenecen al edificio de origen. Las coordenadas locales
// mantienen la misma escala para el joystick y la órbita de la cámara.
export const entradas=[
  [-9,1.7,'Panadería'],[9,1.7,'Casa del telar'],[-14,3.7,'Herbolario'],
  [14,1.7,'Posada'],[-9,13.7,'Casa del molino'],[0,-32,'Salón real'],
  [-9,-20.6,'Torre oeste'],[9,-20.6,'Torre este']
]
const nombres=[...entradas.map(a=>a[2]),'Biblioteca real','Cámara de los mapas']
export const interior={id:-1,origen:null}
export function salir(){
  interior.id=-1
  interior.origen=null
}
export function umbral(x,z){
  const id=interior.id
  if(id<0){
    const n=entradas.findIndex(([a,b])=>Math.abs(a-x)<1.24&&Math.abs(b-z)<1.27)
    return n<0?null:{accion:n===6||n===7?'Subir':'Entrar',texto:nombres[n],destino:n}
  }
  if(z>2.4&&Math.abs(x)<1.9){
    const destino=id>=8?5:-1
    return {accion:id===6||id===7?'Bajar':'Salir',texto:destino===5?nombres[5]:'Volver al exterior',destino}
  }
  if(id===5&&z< -1.7&&Math.abs(x)>2.4){
    const destino=x<0?8:9
    return {accion:'Abrir',texto:nombres[destino],destino}
  }
  return null
}
export function cruzar(destino,x,z){
  if(destino<0){
    const salida=interior.origen
    salir()
    return salida
  }
  if(interior.id<0)interior.origen=[x,z]
  interior.id=destino
  return [0,1.6]
}
export function estancia(){return nombres[interior.id]}
export function dentro(x,z){
  if(Math.abs(x)>4.5||Math.abs(z)>4.25)return false
  if(interior.id===6||interior.id===7)return Math.hypot(x,z)<4.5
  if(Math.abs(x)<1.65&&Math.abs(z+1.15)<1.03)return false
  if((interior.id===3||interior.id===4)&&Math.abs(x)<2.92&&Math.abs(z+1.1)<1.44)return false
  if(interior.id!==5&&z< -3.15&&Math.abs(x)<2.46)return false
  if(interior.id===5&&z< -2.75&&Math.abs(x)<1.12)return false
  return !(Math.abs(x)>3.2&&Math.abs(z)<1.5)
}

export function crearInterior(T){
  const sala=new T.Group()
  const paredes=[],objetos=[]
  const tabla=0x8a5034,azul=0x314967,oro=0xffc452
  const caja=new T.BoxGeometry(),cilindro=new T.CylinderGeometry(1,1,1,10)
  // Una malla por grupo, reutilizada al visitar otra casa.
  const cantera=new Set([0xe4bf89,0x8c8492,0x8a8996,0x735e54])
  const madera=new Set([tabla,0xa8744c,0xb37c54,0x58372a,0x773723])
  function conjunto(padre,piezas){
    // Mantener independientes los materiales para que las vetas no cubran libros ni telas.
    const lotes=new Map()
    for(const p of piezas){
      const nombre=cantera.has(p[0])?'cantera':madera.has(p[0])?'vetas':''
      if(!lotes.has(nombre))lotes.set(nombre,[])
      lotes.get(nombre).push(p)
    }
    for(const [nombre,partes] of lotes)agrupar(padre,partes,nombre)
  }
  function agrupar(padre,piezas,nombre){
    for(const forma of [caja,cilindro]){
      const partes=piezas.filter(p=>(p[7]||caja)===forma)
      if(!partes.length)continue
      const m=new T.InstancedMesh(forma,new T.MeshLambertMaterial(),partes.length)
      if(nombre)acabado(m.material,nombre,nombre==='vetas'?3:4)
      const matriz=new T.Matrix4()
      partes.forEach(([color,x,y,z,w,h,d],i)=>{
        m.setMatrixAt(i,matriz.makeScale(w,h,d).setPosition(x,y,z))
        m.setColorAt(i,new T.Color(color))
      })
      padre.add(m)
    }
  }
  const suelo=new T.Group()
  sala.add(suelo)
  const pisos=[]
  for(let j=0;j<20;j++)pisos.push([j%2?0xa8744c:0xb37c54,0,-.09,j*.5-4.75,10,.18,.49])
  pisos.push([0x8e3445,0,.015,1,4,.03,6],[oro,-1.89,.036,1,.1,.02,6],[oro,1.89,.036,1,.1,.02,6])
  conjunto(suelo,pisos)
  for(let i=0;i<4;i++){
    const muro=new T.Group(),p=[[0xe4bf89,0,2,-5,10,4,.18],[tabla,0,3.8,-4.86,10,.37,.28]]
    for(let j=-4;j<=4;j+=2)p.push([tabla,j,2,-4.82,.22,4,.25])
    for(const s of [-1,1]){
      p.push([azul,s*2.8,2.2,-4.77,1.32,1.9,.12],[0xffdd94,s*2.8,2.2,-4.68,1.09,1.65,.1],
        [tabla,s*2.8,2.2,-4.62,.09,1.7,.1],[tabla,s*2.8,2.2,-4.61,1.1,.1,.1])
    }
    if(i===2)p.push([0x58372a,0,1.47,-4.63,2.15,2.94,.3],[oro,.74,1.3,-4.44,.16,.16,.16])
    conjunto(muro,p)
    muro.rotation.y=i*Math.PI/2
    paredes.push(muro)
    sala.add(muro)
  }
  for(let i=0;i<nombres.length;i++){
    const g=new T.Group(),p=[]
    const color=[0xe0a448,0xcc3552,0x509263,0xad6334,0xfae5ab,0x74349b,azul,azul,0x297276,0xc59e70][i]
    if(i===6||i===7){
      p.push([0x8c8492,0,-.2,0,5,.4,5,cilindro])
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12
        p.push([0x8a8996,Math.cos(a)*4.9,.3,Math.sin(a)*4.9,.7,j%2?1:1.9,.7,cilindro])
      }
      p.push([tabla,0,0.1,3.95,2,.18,1.7],[oro,0,.22,3.95,1.6,.1,.2])
    }else{
      p.push([tabla,0,.9,-1.15,2.8,.19,1.44],[color,0,1.01,-1.15,1.8,.05,1.25])
      for(const s of [-1,1]){
        p.push([tabla,s*1.06,.43,-1.15,.28,.86,1.22],[tabla,s*4,.98,0,1.18,1.96,2.5])
        for(let j=0;j<4;j++)p.push([j%2?oro:color,s*4,2.16,j*.52-.81,.22,.46,.22,cilindro])
        if(i===5)p.push([azul,s*3.6,1.6,-4.42,1.95,3.2,.22],[oro,s*3.6,1.68,-4.27,.32,.32,.16])
      }
      if(i===0||i===3||i===4){
        p.push([0x735e54,0,1.8,-4.35,3,3.6,.9],[0x432333,0,.77,-3.86,1.8,1.4,.08])
        for(let j=-2;j<=2;j++)p.push([j%2?0xff8725:0xffce46,j*.29,.32,-3.74,.14,.5+.4*Math.cos(j),.14,cilindro])
      }else if(i!==5){
        for(let j=0;j<5;j++){
          p.push([tabla,0,.34+j*.64,-4.38,5,.16,.6])
          for(let k=0;k<13;k++)p.push([[azul,color,0x974134,oro][(j+k)%4],-2.2+k*.36,.66+j*.64,-4.37,.31,.46,.4])
        }
      }
      if(i===5)p.push([oro,0,1.7,-4.4,1.7,3.4,.44],[0xa4214b,0,1.7,-4.12,1.39,3,.25],[oro,0,.52,-3.8,1.76,1.04,1.4])
      // Cada estancia tiene un oficio y mobiliario reconocibles.
      if(i===0){
        for(let j=-2;j<=2;j++){
          p.push([0xd68229,j*.51,1.13,-1.26,.235,.22,.37,cilindro])
          for(let k=-1;k<=1;k++)p.push([0xffd480,j*.51,1.25,-1.26+k*.16,.31,.035,.055])
          p.push([j%2?0xffbf28:0xff632a,j*.26,.34,-3.72,.13,.63+.25*Math.cos(j),.14,cilindro])
        }
      }
      if(i===1){
        for(const s of [-1,1])p.push([tabla,s*1.86,1.54,-3.5,.23,3,.26])
        for(const h of [.53,2.93])p.push([oro,0,h,-3.5,4.15,.19,.21])
        for(let j=-8;j<=8;j++){
          p.push([j%2?0xffefba:0xab2544,j*.2,1.73,-3.5,.16,2.25,.12])
          p.push([0x276c80,j*.2,1.85-.13*Math.abs(j),-3.4,.2,.52,.08])
        }
      }
      if(i===2){
        for(let j=-3;j<=3;j++){
          const h=.54+.28*Math.sin(j*2)
          p.push([0x9e563b,j*.37,1.17,-1.17,.16,.31,.17,cilindro],
            [j%2?0x45843e:0x70ae31,j*.37,1.24+h/2,-1.17,.09,h,.12,cilindro],
            [j%2?0xd07cf2:0xfccc34,j*.37,1.25+h,-1.17,.13,.17,.14,cilindro])
        }
      }
      if(i===3||i===4){
        for(const s of [-1,1]){
          p.push([tabla,2.2*s,.37,-1.1,1,.74,2.3],[i===3?0xbb3545:0x497696,2.2*s,.81,-1.1,1,.18,2.3])
          if(i===4)p.push([0xffe6b9,2.2*s,1,-1.9,.85,.3,.55])
          else p.push([tabla,2.6*s,1.08,-1.1,.16,1.18,2.3])
        }
      }
      if(i===5){
        for(const s of [-1,1]){
          p.push([0x8c2342,s*1.8,2.57,-4.26,1,2.65,.1],[oro,s*1.8,2.68,-4.17,.5,.56,.1])
          for(const a of [-1,1])p.push([oro,s*.46+a*.16,3.66,-4.3,.11,.74,.12,cilindro])
        }
      }
      if(i===9){
        p.push([0xfce0a2,0,1.06,-1.17,2.34,.1,1.32],[0xf7d999,0,2.21,-3.98,4.7,2.67,.14])
        for(let j=0;j<16;j++){
          p.push([0x47a9b4,-2+j*.26,2.3+.6*Math.cos(j*.56),-3.88,.34,.27,.06])
          if(j%3===0)p.push([0x508443,-2+j*.26,2.3-.6*Math.cos(j*.56),-3.89,.5,.4,.07])
        }
      }
      if(i===8){
        for(const s of [-1,1])for(let j=0;j<4;j++){
          p.push([j%2?0x7e3c38:0x345c54,s*.82,1.15+j*.11,-1.24,.65,.105,.81])
        }
      }
    }
    conjunto(g,p)
    objetos.push(g)
    sala.add(g)
  }
  return {sala,actualizar(cam){
    const torre=interior.id===6||interior.id===7
    suelo.visible=!torre
    paredes.forEach((m,i)=>{
      const a=m.rotation.y
      m.visible=!torre&&-Math.sin(a)*cam.position.x-Math.cos(a)*cam.position.z<4.5
    })
    objetos.forEach((g,i)=>g.visible=i===interior.id)
  }}
}
