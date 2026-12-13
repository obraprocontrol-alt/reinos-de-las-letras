"""Vistas de revisión sin la interfaz, con la cámara y modelos del juego."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox'])
    p=b.new_page(viewport={'width':860,'height':530})
    errores=[]
    p.on("pageerror",lambda e:errores.append(str(e)))
    p.on('console',lambda e:errores.append(e.text[:650]) if e.type=='error' else None)
    p.add_init_script("window.requestAnimationFrame=f=>window.paso=f")
    p.goto(os.getenv('JUEGO','http://127.0.0.1:8090/aventura3d.html'))
    p.add_style_tag(content='body>*:not(canvas){visibility:hidden!important}')
    p.wait_for_function("!!window.paso",polling=100)
    p.evaluate("""async()=>{
    const {dibujar,cambiar}=await import('./aventura/bosque.js')
    const {vista}=await import('./aventura/camara.js')
    let t=performance.now()
    window.foto=(i,x,z,e,d)=>{
    cambiar(i)
    Object.assign(vista,{elevacion:e,distancia:d,giro:0})
    for(let j=0;j<3;j++)dibujar(x,z,0,0,t+=100)
    }
    }""")
    vistas=[
        (0,0,-6,.06,10,'entrada'),
        (0,0,-24,.16,8,'patio'),
        (1,0,5,.26,8,'desierto'),
        (2,0,5,.25,8,'cristal'),
        (3,0,5,.24,8,'sombras'),
        (0,0,6,.43,6.8,'aldea'),
        (0,26,-22,.23,8,'ruinas'),
        (0,-26,-22,.26,8,'cascadas'),
        (0,-52,-22,.26,8,'cueva')]
    for i,x,z,e,d,n in vistas:
        p.evaluate("args=>foto(...args)",[i,x,z,e,d])
        assert not errores,errores
        p.screenshot(path=n+'.jpg',quality=88)
        print(n)
    assert not errores,errores
    b.close()
