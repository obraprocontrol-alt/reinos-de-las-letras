import * as T from './lib/three.js'

const mapas=new Map()
export function textura(nombre){
  if(!mapas.has(nombre)){
    const url=new URL('./modelos/alba/'+nombre+'.webp',import.meta.url)
    const mapa=new T.TextureLoader().load(url.href)
    mapa.wrapS=mapa.wrapT=T.RepeatWrapping
    mapa.anisotropy=2
    mapas.set(nombre,mapa)
  }
  return mapas.get(nombre)
}

// Proyección según la cara dominante. La escala es común a todos los sillares.
export function acabado(material,nombre,escala){
  material.map=textura(nombre)
  material.customProgramCacheKey=()=>nombre+escala
  material.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 punto=position;
      vec3 cara=normal;
      #ifdef USE_INSTANCING
        punto=(instanceMatrix*vec4(punto,1.)).xyz;
        cara=mat3(instanceMatrix)*cara;
      #endif
      vec3 eje=abs(normalize(cara));
      vMapUv=(eje.y>max(eje.x,eje.z)?punto.xz:eje.x>eje.z?punto.zy:punto.xy)/${escala.toFixed(2)};
    `)
  }
  return material
}

const suave=T.MathUtils.smoothstep
function ruido(x,z){
  const valor=(a,b)=>T.MathUtils.euclideanModulo(Math.sin(a*127.1+b*311.7)*43758.54,1)
  const a=Math.floor(x),b=Math.floor(z),f=suave(x-a,0,1)
  const fila=j=>T.MathUtils.lerp(valor(a,j),valor(a+1,j),f)
  return T.MathUtils.lerp(fila(b),fila(b+1),suave(z-b,0,1))
}
// El cauce y el área jugable quedan a la misma cota que las colisiones.
export function cordillera(mundo,i,camino){
  const paleta=[
    [0x587952,0x57717a,0xcaddde],[0xffcc77,0xd07542,0xffbd76],
    [0xe0efff,0x5a719c,0xffffff],[0x49396a,0x352651,0xa487ce]
  ][i].map(c=>new T.Color(c))
  const pos=[],rgb=[],indices=[],uv=[]
  const paso=i?1:2
  const ancho=i?48:90
  const fila=ancho*2/paso+1
  for(let v=-ancho;v<=ancho;v+=paso)for(let u=-ancho;u<=ancho;u+=paso){
    const x=u-(i?0:10),z=v-(i?4:0)
    const d=i?Math.max(Math.abs(x)-6,-z-14,z-9):Math.max(Math.abs(u)-55,-z-42,z-44)
    const a=ruido(x/11+i*8,z/12),b=ruido(x/4,z/5),c=ruido(x/1.8,z/2)
    const cresta=1-Math.abs(2*a-1)
    const h=(i===1?12:i===2?28:24)*suave(d,0,27)*(.18+.56*cresta+.24*b+.13*c)
    const y=i?h-.025:-9+suave(d,-4,4)*10+h
    const color=paleta[0].clone().lerp(paleta[1],suave(h,0,7)).lerp(paleta[2],suave(h+b*4,11,19))
    if(i){
      const via=Math.min(Math.abs(x-.41*Math.sin(z*.65)),Math.max(Math.abs(z+10.6)+.73,Math.abs(x)-4),Math.hypot(x-3,z-1)-.58,Math.hypot(x+3,z)-.72)
      color.lerp(new T.Color(camino),1-suave(via+c*.52,1.35,2.45))
    }
    color.multiplyScalar(.83+b*.15+c*.21)
    const k=pos.length/3
    pos.push(x,y,z)
    rgb.push(color.r,color.g,color.b)
    uv.push(x/5,z/5)
    if(u>-ancho&&v>-ancho)indices.push(k-fila-1,k-1,k,k-fila-1,k,k-fila)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const material=new T.MeshLambertMaterial({vertexColors:true,map:textura('suelo')})
  material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec3 grano=texture2D(map,vMapUv).rgb;
      diffuseColor.rgb*=.57+.67*grano.r+.21*grano.b;
    `)
  }
  const m=new T.Mesh(g,material)
  m.receiveShadow=true
  mundo.add(m)
}
