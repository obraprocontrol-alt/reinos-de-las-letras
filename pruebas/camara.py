"""Gestos reales de Chromium mediante CDP y reloj de simulación controlado."""
import math
import os
from playwright.sync_api import sync_playwright

url=os.getenv('JUEGO','http://127.0.0.1:8090/aventura3d.html')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',
                                args=['--enable-unsafe-swiftshader','--no-sandbox'])
    p=browser.new_page(viewport={'width':820,'height':620},has_touch=True,ignore_https_errors=True)
    errores=[]
    p.on('pageerror',lambda e: errores.append(str(e)))
    p.add_init_script("""const raf=window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>f.name==='cuadro'?(window.frameJuego=f):raf(f)""")
    p.goto(url)
    p.wait_for_function('!!window.frameJuego',timeout=60000)
    p.evaluate("""async()=>{
      const {vista}=await import('./aventura/camara.js')
      const {heroe}=await import('./aventura/bosque.js')
      window.t=performance.now()+100
      window.avanzar=n=>{
        for(let j=0;j<n;j++)frameJuego(t+=100)
        const {x,z}=heroe.grupo.position
        return {...vista,x,z,rumbo:heroe.grupo.rotation.y}
      }
    }""")
    def paso(n=1):
        return p.evaluate('n=>avanzar(n)',n)
    c=p.context.new_cdp_session(p)
    def toque(tipo,*dedos):
        c.send('Input.dispatchTouchEvent',{'type':'touch'+tipo,'touchPoints':[
            {'x':x,'y':y,'id':i} for i,x,y in dedos]})
    p.evaluate("addEventListener('pointermove',e=>window.ultimo=e.clientX)")
    inicial=paso()
    toque('Start',(1,490,260))
    toque('Move',(1,746,310))
    toque('End')
    mirar=paso(4)
    assert mirar['x']==0 and mirar['z']==6 and mirar['rumbo']==inicial['rumbo']
    assert mirar['giro'] < -1.5 and mirar['elevacion']>.65, mirar
    pad=p.locator('#pad').bounding_box()
    joy=(2,pad['x']+pad['width']/2,pad['y']+8)
    toque('Start',joy)
    toque('Start',joy,(3,650,230))
    toque('Move',joy,(3,615,220))
    p.wait_for_function('ultimo===615')
    andando=paso(3)
    assert andando['x']>.7 and andando['giro']>mirar['giro'], andando
    toque('Start',joy,(3,615,220),(4,695,220))
    toque('Move',joy,(3,530,220),(4,760,220))
    p.wait_for_function('ultimo===530||ultimo===760')
    zoom=paso(3)
    assert zoom['distancia']<4 and zoom['x']>andando['x'], zoom
    toque('Cancel')
    quieto=paso(2)
    assert quieto['x']==zoom['x']
    print('Giro, joystick simultáneo, pinza y cancelación OK')
    p.keyboard.press('r')
    paso()
    for _ in range(3):
        p.mouse.move(290,180)
        p.mouse.down()
        p.mouse.move(660,180)
        p.mouse.up()
        vuelta=paso(3)
    assert vuelta['giro']< -math.tau, vuelta
    p.mouse.wheel(0,500)
    p.wait_for_timeout(200)
    assert paso(4)['distancia']>8
    p.tap('#ajustes')
    p.locator('#sensibilidad').evaluate("""e=>{e.value='1.7';e.dispatchEvent(new Event('input'))}""")
    p.tap('#centrar')
    assert paso()['giro']==0
    print('Vuelta completa, rueda y centrado OK')
    # Probar el cálculo con las piezas reales registradas y cámaras independientes.
    resultados=p.evaluate("""async()=>{
      const T=await import('./aventura/lib/three.js')
      const {vista,centrar}=await import('./aventura/camara.js')
      const {colocar,reiniciarOrbita}=await import('./aventura/colision.js')
      const {altura,barreras}=await import('./aventura/alba.js')
      const cam=new T.PerspectiveCamera()
      const radios=[]
      // Mirar desde la casa oeste, la fachada de la muralla y un roble.
      // En z=5 ambas fachadas quedan equidistantes y no hay zoom que recuperar.
      const arbol=barreras.find(([x,z,w])=>x< -18&&Math.abs(w-1)<.01&&z>0)
      for(const [x,z] of [[-9,4.5],[5.8,-12], [arbol[0],arbol[1]+5]]){
        reiniciarOrbita(0)
        vista.giro=Math.PI
        vista.elevacion=.08
        const y=altura(x,z),centro=new T.Vector3(x,y+1.36,z)
        colocar(cam,x,y,z,100)
        const antes=cam.position.distanceTo(centro)
        vista.giro=0
        colocar(cam,x,y,z,116)
        const despues=cam.position.distanceTo(centro)
        radios.push([antes,despues])
      }
      centrar()
      reiniciarOrbita(0)
      return radios
    }""")
    print('Distancias ante obstáculos y al girar',resultados)
    assert all(2.64<=d<6.8 for d,_ in resultados)
    assert resultados[0][0]<resultados[0][1]<6.8
    p.set_viewport_size({'width':667,'height':320})
    p.tap('#ajustes')
    p.check('#espacio')
    assert p.locator('#reset').is_visible()
    p.locator('#reset').scroll_into_view_if_needed()
    assert p.locator('#reset').bounding_box()['y']<320
    p.tap('#cerrar')
    p.reload()
    p.wait_for_function('!!window.frameJuego')
    p.tap('#ajustes')
    assert p.input_value('#sensibilidad')=='1.7'
    assert not errores,errores
    print('Ajustes persistentes y menú desplazable OK')
    browser.close()
