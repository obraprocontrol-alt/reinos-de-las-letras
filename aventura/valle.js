import {acabado} from './relieve.js'
import {arbol,materialSuelo} from './arte.js'
import {paisajeVivo} from './entorno.js'
import {secundarios,zonas,altura,sector,caminos,secretos,distancia,barreras,puntos} from './alba.js'

export function valle(T,mundo,pieza,agrupar,formas){
  const {caja,cono,tubo,roca}=formas
  const ocre=0xeab76e,roble=0x713c2b,oro=0xffcc54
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
  function terreno(minX,maxX,minZ,maxZ){
    for(let x=minX;x<maxX;x++)for(let z=minZ;z<maxZ;z++){
      for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
        vertices.push(x+a,altura(x+a,z+b)-.025,z+b)
        const color=tinte(x+a,z+b)
        colores.push(color.r,color.g,color.b)
      }
    }
  }
  terreno(-68,46,-45,20)
  const semillaOriginal=semilla
  terreno(-51,21,20,47)
  semilla=semillaOriginal
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colores,3))
  geo.computeVertexNormals()
  mundo.add(materialSuelo(geo))
  // Agrupar las piezas de cada edificio permite ocultar solo lo que tapa a la heroína.
  function lote(x,z,radio=0){
    const g=new T.Group()
    agrupar(g)
    mundo.add(g)
    bloques.push({g,x,z,radio})
  }
  const obstaculo=(x,z,w,d=w)=>barreras.push([x,z,w+.32,d+.32])
  const madera=new T.BoxGeometry()
  const piedra=new T.BoxGeometry()
  const columna=new T.CylinderGeometry(1,1,1,12)
  const arcoCurvo=new T.Shape()
  arcoCurvo.moveTo(-2.65,0)
  arcoCurvo.lineTo(-1.45,0)
  arcoCurvo.absarc(0,0,1.45,Math.PI,0,true)
  arcoCurvo.lineTo(2.65,0)
  arcoCurvo.lineTo(2.65,2.1)
  arcoCurvo.lineTo(-2.65,2.1)
  const boveda=new T.ExtrudeGeometry(arcoCurvo,{depth:1.34,bevelThickness:.05,bevelSize:.05,bevelSegments:1,curveSegments:12})
  boveda.translate(0,0,-.67)
  function arco(x,z,h,color){
    const y=altura(x,z),arranque=y+h-1.2
    for(const s of [-1,1]){
      pieza(color,x+s*2,y+(h-2.2)/2,z,1.16,h-.2,1.3,piedra)
      obstaculo(x+s*2,z,.55)
      for(const altura of [y+.16,arranque-.17]){
        pieza(0xada091,x+s*2,altura,z,1.42,.36,1.57,piedra)
      }
    }
    pieza(color,x,arranque,z,1,1,1,boveda)
    for(let j=0;j<15;j++){
      const a=(j+.5)*Math.PI/15
      pieza(j===7?oro:0xffe4ae,x+1.72*Math.cos(a),arranque+1.72*Math.sin(a),z,.33,j===7?.86:.49,1.56,piedra).rotation.z=a-Math.PI/2
    }
    lote(x,z,2.8)
  }
  // Fachadas GLB. Conservar la huella de las cinco puertas.
  for(const [x,z] of [[-9,-1],[9,-1],[-14,1],[14,-1],[-9,11]])obstaculo(x,z,2,1.9)
  obstaculo(5.45,2,1.7,.6)
  obstaculo(-15,10,2)
  // Hileras de flores, vegetación ribereña y pedregales identifican cada terreno.
  for(let n=0;n<860;n++){
    const x=-57+azar()*94,z=-32+azar()*43,i=sector(x,z)
    if(distancia(x,z,caminos)<2||Math.abs(x)<12&&z< -2&&z> -10)continue
    const y=altura(x,z),s=.08+azar()*.19
    if(i<2||i===5)continue
    pieza([0xfaf3bf,0x86c457,0x51cba6,0x9663bb,0xd7b27c,0x798382][i],x,y+s*.4,z,s,s*1.25,s,i<3?cono:roca)
  }
  for(let j=0;j<17;j++){
    pieza(0xfff6bf,10+j*.21,.18,7+Math.sin(j*.31),.14,.17,.14,roca)
  }
  lote(0,0)
  // Robledal con doseles, troncos huecos y setas que señalan el paso oculto.
  for(let j=0;j<110;j++){
    const x=-39+azar()*27,z=-13+azar()*27
    if(distancia(x,z,[...caminos,...secretos,...secundarios.slice(2)])<3||Math.hypot(x+26,z-4)<6||Math.hypot(x+15,z-10)<4)continue
    const y=altura(x,z),h=4+azar()*5
    if(sector(x,z)<2){
      if(sector(x,z)===0)continue
      if(distancia(x,z,secundarios)<2)continue
      arbol(x,z,h+2)
      obstaculo(x,z,.68)
      continue
    }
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
  for(const [x,z] of [[-20,8],[-32,-1],[-18,9]]){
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
    for(let k=0;k<5;k++){
      const fase=Math.sin(j*7.3+k*4.1)
      pieza([0x344957,0x475d6c,0x526d75,0x627d81,0x437956][k],
        x+.28*fase,5+h*(k+.5)*.2,z+.29*fase,1.83,h*.22,1.58+.28*fase,roca).rotation.y=fase
    }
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
    pieza(0xf3d29c,x,altura(x,z)+h/2-.25,z,.65,h+.5,.65,columna)
    pieza(0x978464,x,altura(x,z)+h,z,1.6,.44,1.6,piedra)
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
  // Paseo de ronda, arco de dovelas y contrafuertes.
  arco(0,-18,5.3,0xd4c8b2)
  for(const s of [-1,1]){
    const x=s*5.8
    pieza(0xc6c4bf,x,4.55,-18,6.4,6.6,1.5,piedra)
    obstaculo(x,-18,3.2,.75)
    for(const h of [3.55,7.7,8.04])pieza(0xe1d3bb,x,h,-18,6.6,.29,1.89,piedra)
    for(let j=3;j<9;j++)pieza(0xe1d3bb,s*j,8.46,-18,.63,.92,1.6,piedra)
    for(const j of [3,6.6]){
      pieza(0xb4b2a8,s*j,4.56,-17.28,.69,5.95,.58,piedra)
      pieza(0xe6daba,s*j,7.44,-17.28,.85,.34,.79,piedra)
    }
    pieza(0x214485,s*4.75,6.16,-17.19,1.74,3.24,.11)
    pieza(oro,s*4.75,6.3,-17.09,.8,.8,.1).rotation.z=.785
    for(const j of [-1,1])pieza(oro,s*4.75+j*.78,6.16,-17.1,.08,3.24,.1)
    lote(x,-18,3.5)
  }
  for(const [x,z] of [[-9,-18],[9,-18],[-6,-33],[6,-33],[0,-36]]){
    obstaculo(x,z,2)
    if(z===-18){
      pieza(0xbab8b2,x,5.7,z,2,8.3,2,columna)
      for(const h of [3.2,6.1,9.62,10.62])pieza(0xe5d7c4,x,h,z,2.17,.39,2.17,columna)
      pieza(0xb9ad9b,x,10.3,z,2.37,.82,2.37,columna)
      for(let j=0;j<14;j++){
        const a=j*Math.PI/7
        pieza(0xd8d1c4,x+2.09*Math.sin(a),11.18,z+2.09*Math.cos(a),.59,.98,.6,piedra).rotation.y=a
      }
      pieza(roble,x,4.07,z-1.97,1.27,3.2,.17)
      for(const h of [3.1,4.8,5.68])pieza(oro,x,h,z-2.1,1.47,.15,.23)
      for(const a of [-.82,0,.82]){
        pieza(0x252c41,x+1.97*Math.sin(a),7.68,z+1.97*Math.cos(a),.44,1.71,.21).rotation.y=a
        pieza(0xffce77,x+2.05*Math.sin(a),7.68,z+2.05*Math.cos(a),.2,1.47,.19).rotation.y=a
      }
      lote(x,z,2.5)
    }
  }
  obstaculo(0,-34,6.5,1)
  pieza(0xc7b7a2,0,5,-34,13,6,2,piedra)
  pieza(0x86253b,0,3.04,-28.5,3,.06,9)
  // Galería sobre la entrada del salón real.
  pieza(0xd8cbb2,0,7.62,-31.84,5.27,.36,3.2,piedra)
  for(let j=-6;j<=6;j++)pieza(0xd4c4a8,j*.395,8.23,-30.34,.16,.94,.18,piedra)
  pieza(0xb69052,0,8.74,-30.34,5.22,.17,.26,madera)
  for(let j=0;j<10;j++)pieza(j%2?0x844523:0x985a37,(j-4.5)*.32,5.24,-32.89,.31,4.55,.28,madera)
  for(const h of [3.54,4.6,6.74])for(const s of [-1,1]){
    pieza(0xb38a56,s*.83,h,-32.69,1.47,.17,.14)
    for(const j of [.26,.78,1.37])pieza(oro,s*j,h,-32.59,.055,.055,.052,roca)
  }
  for(const s of [-1,1]){
    pieza(oro,s*1.43,3.08,-28.5,.09,.06,9)
    pieza(0x204078,s*3.55,6.12,-32.76,1.85,4.25,.12)
    pieza(oro,s*3.55,6.38,-32.64,.86,.86,.1).rotation.z=.785
    pieza(0x373459,s*1.78,5.27,-32.65,.31,4.64,.44)
    pieza(oro,s*.28,4.97,-32.62,.14,.14,.18,roca)
  }
  pieza(oro,0,7.6,-32.5,3.94,.24,.44)
  lote(0,-34)
  for(const p of puntos){
    const {x,z,tipo}=p,y=altura(x,z)
    if(tipo!=='Descubrir'){
      obstaculo(x,z,tipo==='Misión'?.4:.7)
      if(tipo==='Misión'){
        pieza(oro,x,y+2.98,z,.16,.51,.16)
        pieza(oro,x,y+2.57,z,.1,.1,.1,roca)
        lote(x,z,.81)
      }
      continue
    }
    if(tipo==='Descubrir'){
      pieza(oro,x,y+.6,z,.43,.62,.43,roca)
      pieza(0xffffff,x,y+.71,z+.32,.23,.23,.12).rotation.z=.78
    }
    lote(x,z,.81)
  }
  const animar=paisajeVivo(T,mundo,pieza,lote,obstaculo,formas)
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
    if(g===madera)acabado(mesh.material,"vetas",3)
    if([piedra,columna,boveda].includes(g))acabado(mesh.material,'cantera',3.5)
    mesh.receiveShadow=true
    mesh.castShadow=g!==roca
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
  return (x,z,t,cambios,cam)=>{
    if(cambios||Math.abs(x-ultimoX)+Math.abs(z-ultimoZ)>.24)recortar(x,z)
    animar(x,z,t,cam)

    espuma.visible=x<5&&z<4
    if(espuma.visible){
      motas.forEach(([a,b],j)=>espuma.setMatrixAt(j,burbuja.setPosition(a,6.95+.31*Math.sin(t*.005+j),b)))
      espuma.instanceMatrix.needsUpdate=true
    }
  }
}
