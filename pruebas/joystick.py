"""Dirección táctil en teléfono con la simulación real y sin renderizar cada paso."""
import math
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox'])
    p=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    def simular(route):
        r=route.fetch()
        route.fulfill(response=r,body=r.text().replace('dibujar(x,z,dx,dz,t)','window.mov=[x,z,dx,dz]'))
    p.route('**/aventura/juego.js',simular)
    p.add_init_script("window.requestAnimationFrame=f=>window.paso=f")
    p.goto(os.getenv('JUEGO','http://127.0.0.1:8123/aventura3d.html'))
    p.wait_for_function('!!window.mov',polling=100)
    c=p.context.new_cdp_session(p)
    def avanzar():
        return p.evaluate('()=>{paso(window.t+=50);return mov}')
    p.evaluate('window.t=performance.now()')
    for w,h in [(390,844),(844,390)]:
        p.set_viewport_size({'width':w,'height':h})
        pad=p.locator('#pad').bounding_box()
        def tocar(a,b):
            x=pad['x']+pad['width']/2+a
            y=pad['y']+pad['height']/2+b
            c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':1}]})
            resultado=avanzar()
            c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            assert avanzar()[2:]==[0,0]
            return resultado
        for angulo in (0,math.pi/2,math.pi,math.pi*1.5):
            p.evaluate("""async a=>{
                const cam=await import('./aventura/camara.js')
                cam.vista.giro=a
                cam.cancelarCamara()
            }""",angulo)
            for a,b in [(7,-32),(-7,-32),(7,32),(32,6),(-32,6),(23,-23),(0,0),(3,-3)]:
                x,z,dx,dz=tocar(a,b)
                lateral=dx*math.cos(angulo)-dz*math.sin(angulo)
                frontal=dz*math.cos(angulo)+dx*math.sin(angulo)
                print(w,angulo,a,b,round(lateral,3),round(frontal,3))
                if abs(a)<8: assert abs(lateral)<1e-6
                else: assert lateral*a>0
                if abs(b)<8: assert abs(frontal)<1e-6
                else: assert frontal*b>0
    browser.close()
