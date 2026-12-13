import {textura} from './relieve.js'
import {arbol} from './arte.js'
import {sector,altura,distancia,caminos,secundarios,secretos} from './alba.js'

export function paisajeVivo(T,mundo,pieza,lote,obstaculo,formas){
  const {roca,tubo,cono,caja}=formas
  let semilla=512
  const azar=()=>((semilla=semilla*16807%2147483647)/2147483647)
  const rutas=[...caminos,...secundarios.slice(2),...secretos]
  // Parcelas pequeñas para descartar vegetación lejana.
  for(let u=-55;u<41;u+=12)for(let v=-35;v<17;v+=12){
    for(let j=0;j<13;j++){
      const x=u+azar()*12,z=v+azar()*12
      if((Math.abs(x)<12&&z<9)||(x< -42&&z< -13)||distancia(x,z,rutas)<1.9)continue
      const y=altura(x,z),r=.18+azar()*.42
      if(sector(x,z)<2){
        // Consumir la misma secuencia para conservar los demás paisajes.
        for(let k=0;k<[3,2,1,1][j%4];k++)azar()
        continue
      }
      if(j%4===0){
        for(let k=-1;k<2;k++)pieza(k?0x4a913e:0x75b541,x+r*k,y+.24,z,r,.36+azar()*.42,r,roca)
      }else if(j%4===1){
        pieza(azar()>.5?0x918777:0x7a8290,x,y,z,r*1.4,r,r*.95,roca).rotation.z=azar()
      }else{
        const color=[0xffc652,0xfc838e,0xfff4dc,0xc88dff][j%4+Math.floor(azar()*2)-2]
        for(let k=0;k<3;k++){
          const a=x+k*.19,b=z+Math.cos(k)*.22
          pieza(0x477337,a,y+.16,b,.036,.39,.036,tubo)
          pieza(color,a,y+.39,b,.13,.1,.14,roca)
        }
      }
    }
    lote(u+6,v+6,8)
  }
  // Pinos de altura y abedules en los bordes del robledal.
  for(let j=0;j<84;j++){
    const x=-60+azar()*99,z=j%2?11+azar()*8:-40+azar()*7
    if(Math.abs(x)<13||distancia(x,z,rutas)<2.2||Math.hypot(x+15,z-10)<4)continue
    const y=altura(x,z),h=2.7+azar()*4.5
    if(distancia(x,z,secundarios)>2.2){
      arbol(x,z,h+2,j%3?'abeto':'fresno')
      obstaculo(x,z,sector(x,z)<2?.5:.25)
    }
  }

  // Dos galerías en la ladera conectadas con el recinto de cristales.
  for(const [a,b,c,d] of [[-52,-24,-52,-36],[-52,-34,-39,-34]]){
    const largo=Math.hypot(c-a,d-b)
    for(let k=0;k<=largo;k+=2){
      const x=a+(c-a)*k/largo,z=b+(d-b)*k/largo,y=altura(x,z)
      pieza(0x36334d,x,y+5.4,z,3.9,1.35,3.9,roca)
      for(const s of [-1,1]){
        const u=x+(a===c?3*s:0),v=z+(b===d?3*s:0)
        if(k>largo-3||k<3||Math.hypot(u+49,v+26)<2)continue
        pieza(0x484259,u,y+2,v,1.33,3.6,1.42,roca)
        obstaculo(u,v,.85)
        pieza(s===1?0x7eefff:0xa388ff,u*.65+x*.35,y+.8,v*.65+z*.35,.35,2.3,.41,cono)
      }
      lote(x,z,3.6)
    }
  }
  const luz=new T.PointLight(0x67dfff,12,10)
  mundo.add(luz)
  // Pasadizo del foro. El tramo hundido deja ver la mampostería rota.
  for(let k=0;k<6;k++){
    const x=35,z=-21+k*2,y=altura(x,z)
    for(const s of [-1,1]){
      const h=k===3&&s===1?1.1:4.1
      pieza(0xb39365,x+s*2.3,y+h*.5-.22,z,1,h+.5,2)
      obstaculo(x+s*2.3,z,.5,.91)
      if(h<2)for(let j=0;j<6;j++){
        pieza(0xd4b281,x+2+azar(),y+.34,z+azar(),.67,.6,.74,roca).rotation.y=azar()
      }
    }
    if(k!==3&&k!==4)pieza(0xcab288,x,y+4,z,5.6,.8,2.3)
    if(k===4)pieza(0xdfb978,x-1.35,y+3.4,z,2.2,.77,2).rotation.z=-.58
    lote(x,z,3)
  }
  // Puerta central de dos hojas, sin bloqueo de nivel.
  const mapaMadera=textura('vetas')
  const hojas=[-1,1].map(s=>{
    const g=new T.Group()
    g.position.set(s*1.44,altura(0,-18),-18)
    mundo.add(g)
    const hoja=pieza(0x96512d,-s*.71,2,0,1.42,4,.22,caja,g)
    hoja.material.map=mapaMadera
    hoja.castShadow=hoja.receiveShadow=true
    pieza(0x552a1f,-s*.71,1.96,.13,.17,3.44,.1,caja,g).rotation.z=-s*.32
    for(const h of [.55,2.1,3.42])for(const j of [.21,1.18])pieza(0x4a302c,-s*j,h,.23,.07,.07,.06,roca,g)
    for(const h of [.55,2.1,3.42])pieza(0xd49c47,-s*.71,h,.14,1.39,.16,.12,caja,g)
    return g
  })
  const agua=new T.InstancedMesh(caja,new T.MeshBasicMaterial({color:0xc6f7ff}),76)
  agua.frustumCulled=false
  mundo.add(agua)
  const matriz=new T.Matrix4()
  let anterior=0,apertura=0
  return (x,z,t,cam)=>{
    const dt=Math.min(.1,(t-anterior)*.001)
    anterior=t
    const cerca=Math.abs(x)<4&&Math.abs(z+18)<5
    // Si el portón queda entre la cámara y el jugador, retirar las hojas
    // mientras se abren. El mecanismo físico conserva su umbral habitual.
    const f=(-18-z)/(cam.z-z)
    const oculta=f>0&&f<1&&Math.abs(x+f*(cam.x-x))<1.84
    for(const hoja of hojas)hoja.visible=!oculta
    apertura+=((cerca?1:0)-apertura)*(1-Math.exp(-9*dt))
    hojas[0].rotation.y=apertura*1.51
    hojas[1].rotation.y=-apertura*1.51
    luz.visible=x< -40&&z< -13
    if(luz.visible){
      luz.position.set(x+1,altura(x,z)+2.7,z-2)
      luz.intensity=16+2*Math.sin(t*.003)
    }
    agua.visible=x> -54&&x<35
    if(!agua.visible)return
    for(let i=0;i<76;i++){
      if(i<42){
        const u=((t*.001+i*7.41)%23.7)-11.85
        matriz.makeScale(.26+.19*(i%5),.018,.045).setPosition(u,.087+.01*Math.sin(t*.004+i),-8.8+(i*2.13)%5.6)
      }else{
        const u=i%7-3
        matriz.makeScale(.08+.06*(i%3),.61+(i%4)*.32,.06).setPosition(-26+u*1.12+.27*Math.sin(i),14.3-(t*.006+i*3.71)%7.2,-29.64+Math.abs(u)*.4)
      }
      agua.setMatrixAt(i,matriz)
    }
    agua.instanceMatrix.needsUpdate=true
  }
}
