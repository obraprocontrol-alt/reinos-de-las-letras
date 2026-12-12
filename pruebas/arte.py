"""Genera vistas de revisión con el renderizador del juego en la carpeta actual."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox'])
    p=b.new_page(viewport={'width':960,'height':600})
    errores=[]
    p.on('pageerror',lambda e:errores.append(str(e)))
    p.on('console',lambda m:errores.append(m.text[:240]) if m.type=='error' else None)
    p.add_init_script("""const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=f=>f.name==='cuadro'?(window.paso=f):raf(f)""")
    def fijar_posicion(route):
        respuesta=route.fetch()
        codigo=respuesta.text().replace('const cerca=', 'if(window.punto)[x,z]=window.punto;const cerca=')
        route.fulfill(response=respuesta,body=codigo)
    p.route('**/aventura/juego.js',fijar_posicion)
    p.goto(os.getenv('JUEGO','http://127.0.0.1:8090/aventura3d.html'))
    p.wait_for_function("document.body.dataset.arte==='listo'",timeout=45000)
    p.evaluate("""async()=>{
        const {dibujar,heroe}=await import('./aventura/bosque.js')
        const {vista}=await import('./aventura/camara.js')
        const {transitable}=await import('./aventura/alba.js')
        const mundo=heroe.grupo.parent
        for(const n of ['lobo','rata','ciervo','zorro','building_windmill_red_origen']){
          if(!mundo.getObjectByName(n))throw Error(n)
        }
        let t=performance.now()
        window.toma=(x,z,giro,distancia)=>{
          if(!transitable(x,z))throw Error('Posición bloqueada '+[x,z])
          window.punto=[x,z]
          paso(t+=300)
          Object.assign(vista,{giro,distancia})
          heroe.grupo.rotation.y=giro
          dibujar(x,z,0,0,t+=300)
          dibujar(x,z,0,0,t+=300)
          if(heroe.grupo.visible)throw Error('Avatar duplicado')
        }
    }""")
    for i,(x,z,giro,d) in enumerate([(0,6,0,6.8),(-26,4,0,6.8),(0,12,3.14159,9),(-12,21,0,6.8)]):
        p.keyboard.press('b')
        p.locator('.lugares button').nth(int(i==1)).click()
        p.evaluate('args=>toma(...args)',[x,z,giro,d])
        p.screenshot(path=f'nueva{i}.jpg',quality=90)
        print('Vista',i)
    assert not errores,errores
    b.close()
