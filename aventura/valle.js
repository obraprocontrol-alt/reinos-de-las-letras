import {paisajeVivo} from './entorno.js'
import {secundarios,zonas,altura,sector,caminos,secretos,distancia,barreras,puntos} from './alba.js'

export function valle(T,mundo,pieza,agrupar,formas){
  const {caja,cono,tubo,roca}=formas
  const ocre=0xeab76e,roble=0x713c2b,oro=0xffcc54,pizarra=0x465274
  const bloques=[]
  let semilla=77
  const azar=()=>((semilla=semilla*16807%2147483647)/2147483647)
  // Terreno triangulado continuo. Colores por vértice, sin texturas remotas.
  const vertices=[],colores=[]
  const tintas=new Map()
  function tinte(x,z){
    const k=x*100+z
    if(!tintas.has(k)){
      const i=sector(x,z),d=distancia(x,z,caminos)
      const c=new T.Color(zonas[i].color)
      const sendero=new T.Color(i===3?0x807495:i===5?0xb8ad96:ocre)
      const via=distancia(x,z,secundarios)
      c.lerp(sendero,Math.max(1-T.MathUtils.smoothstep(d+azar()*.38,1.18,2.44),
        .76*(1-T.MathUtils.smoothstep(via,.42,1.66))))
      tintas.set(k,c.multiplyScalar(.89+.17*azar()))
    }
    return tintas.get(k)
  }
  for(let x=-68;x<46;x++)for(let z=-45;z<20;z++){
    for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
      vertices.push(x+a,altura(x+a,z+b)-.025,z+b)
      const color=tinte(x+a,z+b)
      colores.push(color.r,color.g,color.b)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colores,3))
  geo.computeVertexNormals()
  mundo.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true})))
  // Agrupar las piezas de cada edificio permite ocultar solo lo que tapa a la heroína.
  function lote(x,z,radio=0){
    const g=new T.Group()
    agrupar(g)
    mundo.add(g)
    bloques.push({g,x,z,radio})
  }
  const obstaculo=(x,z,w,d=w)=>barreras.push([x,z,w+.32,d+.32])
  function arco(x,z,h,color){
    const y=altura(x,z)
    for(const s of [-1,1]){
      pieza(color,x+s*2,y+h/2-.4,z,1.1,h+1,1.2)
      obstaculo(x+s*2,z,.55)
      pieza(oro,x+s*2,y+h-.4,z,1.3,.25,1.4)
    }
    pieza(color,x,y+h,z,5.6,1,1.5)
    lote(x,z,2.8)
  }
  // Aldea de entramado, plaza del mercado y molino.
  for(const [x,z,h,c] of [[-9,-1,4,0xbc392b],[9,-1,3,0x286880],[-14,1,3,0xc46235],[14,-1,5,0x884356],[-9,11,3,0xbc392b]]){
    const y=altura(x,z)
    pieza(0xffdf9f,x,y+h/2-.2,z,4,h+.5,3.6)
    for(const s of [-1,1]){
      pieza(c,x+s*1.16,y+h+.8,z,3.15,.35,4.5).rotation.z=-s*.61
      pieza(roble,x+s*1.85,y+h/2,z+1.83,.24,h,.2)
      pieza(0xffba42,x+s*1.24,y+1.8,z+1.85,.65,1,.11)
      pieza(roble,x+s*1.24,y+1.8,z+1.93,.09,1,.1)
    }
    pieza(roble,x,y+1,z+1.84,1.1,2,.15)
    pieza(roble,x,y+h-.2,z+1.84,4,.25,.23)
    pieza(0xfbcda2,x,y+h+.36,z,2.9,2.9,3.54).rotation.z=.785
    pieza(pizarra,x+1.32,y+h+1,z-1,.57,2.4,.63)
    for(const lado of [-1,1]){
      pieza(roble,x+lado*.7,y+1.12,z+1.92,.17,2.28,.16)
      pieza(roble,x+lado*.92,y+h-.94,z+1.88,1.89,.16,.13).rotation.z=lado*.61
      pieza(0x35734a,x+lado*1.32,y+1.16,z+2.07,.74,.32,.4,roca)
    }
    pieza(oro,x+.29,y+.98,z+1.97,.08,.08,.08,roca)
    pieza(roble,x,y+2.28,z+1.95,1.6,.22,.19)
    pieza(0xfcd171,x,y+2.78,z+2,.19,.29,.17,roca)
    for(let j=0;j<5;j++)pieza(j%2?c:0xffe0a4,x+(j-2)*.39,y+2.53,z+2.26,.39,.12,1).rotation.x=.29
    obstaculo(x,z,2,1.9)
    lote(x,z,2.4)
  }
  for(let j=0;j<7;j++){
    pieza(j%2?0xfff1d1:0xc23943,4+j*.48,2.52,2,.49,.12,2).rotation.x=.19
    pieza(j%2?0xedbb47:0xe84a37,4+j*.48,.94,2.48,.24,.25,.25,roca)
  }
  pieza(roble,5.45,.4,2,3.3,.8,1.1)
  for(const x of [4,6.9])pieza(roble,x,1.3,2,.13,2.6,.13)
  obstaculo(5.45,2,1.7,.6)
  lote(5.45,2,1.7)
  pieza(0xe6c599,-15,3,10,1.9,6,1.9,tubo)
  pieza(0x90513d,-15,7,10,2.4,3,2.4,cono)
  obstaculo(-15,10,2)
  lote(-15,10,2)
  const aspas=new T.Group()
  aspas.position.set(-15,4.8,12)
  mundo.add(aspas)
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2
    pieza(0xfff2cd,1.65*Math.cos(a),1.65*Math.sin(a),0,3.2,.51,.16,caja,aspas).rotation.z=a
  }
  // Hileras de flores, vegetación ribereña y pedregales identifican cada terreno.
  for(let n=0;n<860;n++){
    const x=-57+azar()*94,z=-32+azar()*43,i=sector(x,z)
    if(distancia(x,z,caminos)<2||Math.abs(x)<12&&z< -2&&z> -10)continue
    const y=altura(x,z),s=.08+azar()*.19
    pieza([0xfaf3bf,0x86c457,0x51cba6,0x9663bb,0xd7b27c,0x798382][i],x,y+s*.4,z,s,s*1.25,s,i<3?cono:roca)
  }
  for(let j=0;j<17;j++){
    pieza(0xfff6bf,10+j*.21,.18,7+Math.sin(j*.31),.14,.17,.14,roca)
  }
  lote(0,0)
  // Robledal con doseles, troncos huecos y setas que señalan el paso oculto.
  for(let j=0;j<110;j++){
    const x=-39+azar()*27,z=-13+azar()*27
    if(distancia(x,z,[...caminos,...secretos,...secundarios])<3||Math.hypot(x+26,z-4)<6||Math.hypot(x+15,z-10)<4)continue
    const y=altura(x,z),h=4+azar()*5
    pieza(0x50362d,x,y+h/2-.45,z,.68,h+1,.68,tubo)
    for(const s of [-1,1]){
      pieza(roble,x+s*.73,y+h-1,z,.29,3,.32,tubo).rotation.z=-s*.67
      pieza(s===1?0x175944:0x228061,x+s*1.2,y+h+s*.55,z,2.65,2,2.5,roca)
    }
    for(let k=0;k<4;k++){
      const a=k*1.57+j
      const raiz=pieza(0x684634,x+.67*Math.sin(a),y+.15,z+.67*Math.cos(a),.2,.23,1.14,roca)
      raiz.rotation.order='YXZ'
      raiz.rotation.y=a
      raiz.rotation.x=.27
    }
    pieza(j%3?0x498f46:0xb69332,x+.65,y+h+1.12,z,2.1,1.68,2.37,roca)
    obstaculo(x,z,.68)
    lote(x,z,.95)
  }
  for(const [x,z] of [[-21,6],[-32,-1],[-18,9]]){
    pieza(roble,x,altura(x,z)+.44,z,.66,4,.66,tubo).rotation.z=1.57
    obstaculo(x,z,2,.6)
  }
  secretos.forEach((ruta,n)=>{
    for(let j=1;j<ruta.length;j++){
      const [a,b]=ruta[j-1],[c,d]=ruta[j]
      const pasos=Math.floor(Math.hypot(c-a,d-b)/1.18)
      for(let k=0;k<pasos;k++){
        const f=(k+.45)/pasos
        const x=a+(c-a)*f+.2*Math.sin(j),z=b+(d-b)*f+.27*Math.cos(j),y=altura(x,z)
        pieza(0xffedbc,x,y+.19,z,.07,.4,.07,tubo)
        pieza(n?0xfff8cb:0x58deff,x,y+.41,z,.22,.14,.22,roca)
      }
    }
  })
  lote(-22,0)
  // Anfiteatro de roca con cortinas de agua y espuma en movimiento.
  for(let j=-7;j<=7;j++){
    const x=-26+j*1.12,z=-32+Math.abs(j)*.4
    const h=10-Math.abs(j)*.74+azar()*2
    pieza(0x496073,x,6+h/2-1,z,1.5,h+2,1.7,tubo)
    pieza(0x32866a,x,6+h,z,1.65,.6,1.85,tubo)
    if(Math.abs(j)<4)pieza(j%2?0x6bddfe:0xbefbff,x,10.65,-30+Math.abs(j)*.4,1.2,9,.65)
  }
  pieza(0x38bfe9,-26,6.62,-28,6,.27,3.2,tubo)
  obstaculo(-26,-29,6,3.1)
  lote(-26,-31)
  const espuma=new T.InstancedMesh(roca,new T.MeshLambertMaterial({color:0xdafaff}),18)
  const motas=Array.from({length:18},()=>[-30+azar()*8,-27+azar()])
  const burbuja=new T.Matrix4().makeScale(.45,.34,.4)
  mundo.add(espuma)
  // Gruta excavada en la ladera. Bóveda alta para mantener la cámara dentro.
  for(let j=0;j<18;j++){
    const a=j*.35,x=-52+10*Math.cos(a),z=-22+10*Math.sin(a)
    if(distancia(x,z,[...caminos,...secretos])<3.6||Math.hypot(x+59,z+26)<3)continue
    pieza(0x393653,x,-1,z,2.45,7,2.5,roca)
    obstaculo(x,z,1.7)
    lote(x,z,2.35)
  }
  pieza(0x292545,-52,5,-22,12,2,12,roca)
  for(let j=0;j<30;j++){
    const x=-61+azar()*17,z=-31+azar()*18
    pieza(0x554970,x,3.4,z,.62,1+azar()*3,.62,cono).rotation.z=Math.PI
  }
  lote(-52,-22)
  for(const [x,z] of [[-48,-27],[-59,-25],[-46,-17],[-56,-16],[-41,-22]]){
    for(let j=-2;j<=2;j++){
      pieza(j%2?0x48ebef:0xd084ff,x+j*.39,altura(x,z)+.9,z,.5,2+azar()*2,.52,cono).rotation.z=-j*.29
    }
    obstaculo(x,z,1,.46)
    lote(x,z,1)
  }
  for(let j=0;j<28;j++){
    const a=j*.88
    pieza(j%2?0x93fbff:0xd889ff,-52+Math.cos(a)*7,-3.5+azar()*5,-30+azar(),.09,.15,.09,roca)
  }
  lote(-52,-30)
  // Foro derrumbado, mosaico y fragmentos de acueducto.
  for(const [x,z,h] of [[19,-28,5],[25,-30,6],[31,-28,4],[32,-14,3]])arco(x,z,h,0xd6aa77)
  for(let j=0;j<14;j++){
    const a=j*Math.PI/7,x=26+6*Math.cos(a),z=-22+6*Math.sin(a)
    if(distancia(x,z,[...caminos,...secretos])<2.3)continue
    const h=1+azar()*4
    pieza(0xf3d29c,x,altura(x,z)+h/2-.25,z,.65,h+.5,.65,tubo)
    pieza(0x978464,x,altura(x,z)+h,z,1.6,.44,1.6)
    obstaculo(x,z,.65)
    lote(x,z,.9)
  }
  for(let j=0;j<16;j++){
    const x=26+2*Math.cos(j*.393),z=-22+2*Math.sin(j*.393)
    pieza(j%2?0x297683:oro,x,altura(x,z)+.02,z,.54,.12,.54).rotation.y=-j*.393
  }
  pieza(0xcdac79,32,6,-18,.61,3.9,.61,tubo).rotation.z=1.43
  obstaculo(32,-18,1.9,.6)
  lote(26,-22)
  // Castillo transitable: puerta de entrada, patio y torreones.
  arco(0,-18,5,0xb4acac)
  for(const s of [-1,1]){
    pieza(0xb8b4b5,s*5.8,4.4,-18,6.4,5,1.5)
    obstaculo(s*5.8,-18,3.2,.75)
    for(let j=3;j<9;j++)pieza(0xd9cebb,s*j,7.25,-18,.62,.8,1.6)
    pieza(0xb42744,s*4,5.5,-17.18,1.6,3,.08)
    pieza(oro,s*4,5.7,-17.1,.74,.74,.08).rotation.z=.785
    lote(s*5.8,-18,3.5)
  }
  for(const [x,z,h] of [[-9,-18,9],[9,-18,9],[-6,-33,10],[6,-33,10],[0,-36,14]]){
    pieza(0xd6c6b3,x,2+h/2,z,2,h,2,tubo)
    if(z===-18){
      pieza(roble,x,3.65,z-1.97,1.27,2.5,.17)
      pieza(oro,x,4.94,z-2.1,1.47,.19,.23)
      pieza(0xc3b9a3,x,10.68,z,3.1,.72,3.1,tubo)
    }else pieza(pizarra,x,4+h,z,2.65,5,2.65,cono)
    pieza(0x293046,x,h,z+2,.5,1.7,.1)
    if(z!==-18)pieza(roble,x,h+7,z,.08,2,.08)
    if(z!==-18)pieza(0xc32d50,x+.86,h+7.6,z,1.8,.8,.08)
    obstaculo(x,z,2)
    lote(x,z,2.3)
  }
  pieza(0xc2b6ae,0,5,-34,13,6,2)
  obstaculo(0,-34,6.5,1)
  // Salón del trono al fondo del patio.
  pieza(0x86253b,0,3.04,-28.5,3,.06,9)
  pieza(0x5d352a,0,5.24,-32.89,3.2,4.55,.28)
  for(const s of [-1,1]){
    pieza(oro,s*1.43,3.08,-28.5,.09,.06,9)
    pieza(0xb22946,s*3.55,6.12,-32.76,1.85,4.25,.12)
    pieza(oro,s*3.55,6.38,-32.64,.86,.86,.1).rotation.z=.785
    pieza(0x373459,s*1.78,5.27,-32.65,.31,4.64,.44)
    pieza(oro,s*.28,4.97,-32.62,.14,.14,.18,roca)
    for(let j=0;j<3;j++){
      pieza(0x403554,s*6,5.5+j*1.88,-30.98,.71,1.4,.13)
      pieza(0xffbe57,s*6,5.5+j*1.88,-30.9,.39,1.16,.12)
    }
  }
  for(let j=-6;j<=6;j++)pieza(0xeee0ba,j,8.42,-33.69,.61,.92,1.25)
  pieza(oro,0,7.6,-32.5,3.94,.24,.44)
  lote(0,-34)
  for(const p of puntos){
    const {x,z,i,tipo}=p,y=altura(x,z)
    const color=[0xc53c36,0x26935a,0x268ccb,0xab61da,0xd86f30,0x39458d][i]
    if(tipo==='Descubrir'){
      pieza(oro,x,y+.6,z,.43,.62,.43,roca)
      pieza(0xffffff,x,y+.71,z+.32,.23,.23,.12).rotation.z=.78
    }else if(tipo==='Misión'){
      pieza(color,x,y+.68,z,.56,1.35,.55,tubo)
      pieza(0xffbd82,x,y+1.65,z,.46,.49,.46,roca)
      pieza(i===0?0xffedd6:color,x,y+2.1,z,.61,.43,.6,i%2?cono:roca)
      for(const s of [-1,1]){
        pieza(color,x+s*.52,y+1,z,.16,.45,.19,roca)
        pieza(roble,x+s*.21,y+.18,z,.16,.22,.26,roca)
      }
      pieza(roble,x,y+.82,z,.59,.13,.59,tubo)
      pieza(oro,x,y+.82,z+.56,.16,.16,.1)
      if(i===5)for(const j of [-1,0,1])pieza(oro,x+j*.23,y+2.32,z+.23,.13,.4,.16,cono)
      if(i===2||i===1)pieza(roble,x-.76,y+1,z,.07,2.2,.07,tubo)
      if(i===3)pieza(oro,x,y+2,z+.49,.17,.17,.14,roca)
      for(const s of [-1,1])pieza(0x38263f,x+s*.16,y+1.66,z+.41,.05,.07,.06,roca)
      pieza(oro,x,y+2.98,z,.16,.51,.16)
      pieza(oro,x,y+2.57,z,.1,.1,.1,roca)
      obstaculo(x,z,.4)
    }else{
      const h=i===3?1.62:1
      pieza(i===1?0x423243:color,x,y+h,z,.83,.81,.74,i>3?caja:roca)
      for(const s of [-1,1]){
        pieza(0xffe089,x+s*.2,y+h+.08,z+.72,.12,.13,.08,roca)
        pieza(pizarra,x+s*.58,y+h+.56,z,.34,.7,.32,i===0?roca:cono)
        if(i===3)pieza(0x3e2959,x+s*.94,y+h,z,.88,1.3,.19,cono).rotation.z=-s*.8
        if(i>3)pieza(0x644439,x+s*.31,y+.35,z,.32,.7,.4)
      }
      for(const s of [-1,1]){
        if(i===0)pieza(0xeb987b,x+s*.52,y+1.51,z+.16,.28,.29,.19,roca)
        if(i===1)pieza(0x493847,x+s*.42,y+.37,z+.34,.23,.42,.23,roca)
        if(i===2)pieza(0xefcf85,x+s*.23,y+.76,z+.7,.08,.22,.09,cono).rotation.x=Math.PI
        if(i===4)pieza(0xa75a37,x+s*.77,y+1,z,.38,.58,.49,roca)
        if(i===5)pieza(oro,x+s*.65,y+1.18,z,.34,.27,.51,roca)
      }
      if(i===1)pieza(0x241e31,x,y+.85,z+1.09,.18,.12,.13,roca)
      if(i===2)for(let j=1;j<5;j++)pieza(color,x+.44*j,y+.42,z,.47,.43,.44,roca)
      if(i===1)pieza(0xae9673,x,y+.75,z+.78,.41,.29,.36,roca)
      if(i===5)pieza(0x9cabbc,x,y+1.57,z,.75,.66,.72,tubo)
      obstaculo(x,z,.7)
    }
    lote(x,z,.81)
  }
  const animar=paisajeVivo(T,mundo,pieza,lote,obstaculo,formas)
  // El fondo montañoso cierra la vista más allá de los senderos.
  for(let j=-10;j<=7;j++){
    pieza(0x648795,j*7,-2,-44,10,27+azar()*22,11,cono)
  }
  lote(0,-44)
  // Contacto con el terreno sin mapas de sombras en tiempo real.
  const sombras=new Map()
  for(const [x,z,w,d] of barreras){
    const r=Math.min(4,w+1.9),h=Math.min(4,d+1.8)
    for(let a=Math.floor(x-r);a<=x+r;a++)for(let b=Math.floor(z-h);b<=z+h;b++){
      const k=a*100+b
      const factor=.36*Math.max(0,1-((a-x)/r)**2-((b-z)/h)**2)
      sombras.set(k,Math.max(sombras.get(k)||0,factor))
    }
  }
  const colorSuelo=geo.attributes.color
  for(let j=0;j<vertices.length;j+=3){
    const factor=1-(sombras.get(vertices[j]*100+vertices[j+2])||0)
    for(let k=0;k<3;k++)colorSuelo.array[j+k]*=factor
  }
  // Reutilizar un solo lote por geometría incluso cuando cambia la visibilidad.
  const lotes=new Map()
  for(const b of bloques)for(const m of b.g.children){
    const g=m.geometry
    if(!lotes.has(g))lotes.set(g,[])
    lotes.get(g).push({b,m})
  }
  const visibles=[]
  for(const [g,partes] of lotes){
    const tam=partes.reduce((s,p)=>s+p.m.count,0)
    const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial({flatShading:true}),tam)
    mesh.frustumCulled=false
    mundo.add(mesh)
    visibles.push({partes,mesh})
  }
  for(const b of bloques)mundo.remove(b.g)
  let ultimoX=Infinity,ultimoZ=Infinity
  function recortar(x,z){
    ultimoX=x
    ultimoZ=z
    for(const b of bloques){
      // La cámara puede mirar hacia cualquier punto cardinal.
      b.g.visible=b.radio===0||(b.x-x)**2+(b.z-z)**2<(32+b.radio)**2
    }
    for(const {partes,mesh} of visibles){
      let n=0
      for(const {b,m} of partes){
        if(!b.g.visible)continue
        mesh.instanceMatrix.array.set(m.instanceMatrix.array,n*16)
        if(!mesh.instanceColor)mesh.setColorAt(0,new T.Color())
        mesh.instanceColor.array.set(m.instanceColor.array,n*3)
        n+=m.count
      }
      mesh.count=n
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    }
  }
  return (x,z,t,cambios)=>{
    if(cambios||Math.abs(x-ultimoX)+Math.abs(z-ultimoZ)>.24)recortar(x,z)
    animar(x,z,t)
    aspas.rotation.z=t*.00045
    espuma.visible=x<5&&z<4
    if(espuma.visible){
      motas.forEach(([a,b],j)=>espuma.setMatrixAt(j,burbuja.setPosition(a,6.95+.31*Math.sin(t*.005+j),b)))
      espuma.instanceMatrix.needsUpdate=true
    }
  }
}
