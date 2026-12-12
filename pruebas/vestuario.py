"""Verifica la identidad y la posición del avatar en cada destino."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox'])
    p=b.new_page(viewport={'width':390,'height':844},has_touch=True)
    errores=[]
    p.on('pageerror',lambda e:errores.append(str(e)))
    p.add_init_script("window.requestAnimationFrame=f=>window.paso=f")
    p.goto(os.getenv('JUEGO','http://127.0.0.1:8125/aventura3d.html'))
    p.wait_for_function('!!window.paso',polling=100)
    print(p.evaluate("""async()=>{
      const {heroe,dibujar,cambiar}=await import('./aventura/bosque.js')
      const {zonas}=await import('./aventura/alba.js')
      const {interior}=await import('./aventura/interiores.js')
      const escena=heroe.grupo.parent
      let t=performance.now(),total=0
      for(const chica of [false,true]){
        heroe.pelo.visible=chica
        let anterior
        for(const color of [0x274dea,0xd73643]){
          heroe.capa.material.color.set(color)
          function revisar(x,z){
            dibujar(x,z,0,0,t+=100)
            const capas=[]
            escena.traverseVisible(m=>{if(m.isMesh&&m.name.startsWith('Rogue_Cape')&&!m.material.map)capas.push(m)})
            if(heroe.grupo.visible||capas.length!==1)throw Error('Capas '+capas.map(m=>m.name))
            const capa=capas[0]
            if(capa.material.color.getHex()!==color||anterior&&anterior!==capa)throw Error('Cambio de vestuario')
            anterior=capa
            let raiz=capa
            while(raiz.parent!==escena)raiz=raiz.parent
            if(!raiz.position.equals(heroe.grupo.position))throw Error('Posición')
            total++
          }
          cambiar(0)
          for(const {x,z} of zonas)revisar(x,z)
          for(let i=0;i<10;i++){interior.id=i;revisar(0,0)}
          interior.id=-1
          for(const i of [1,2,3,0]){cambiar(i);revisar(0,6)}
        }
      }
      return total
    }"""))
    assert not errores,errores
    b.close()
