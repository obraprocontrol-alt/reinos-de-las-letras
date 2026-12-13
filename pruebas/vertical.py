"""Arrastre por CDP y prueba de dirección con eventos sintéticos en WebKit."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    webkit=os.getenv('MOTOR')=='webkit'
    b=pw.webkit.launch() if webkit else pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox'])
    p=b.new_page(viewport={'width':430,'height':932},has_touch=True,is_mobile=True,device_scale_factor=3)
    def simular(route):
        r=route.fetch()
        route.fulfill(response=r,body=r.text().replace('dibujar(x,z,dx,dz,t)','window.mov=[x,z,dx,dz]'))
    p.route('**/aventura/juego.js',simular)
    p.add_init_script("window.requestAnimationFrame=f=>window.paso=f")
    p.goto(os.getenv('JUEGO','http://127.0.0.1:8134/aventura3d.html'))
    p.wait_for_function('!!window.mov',polling=100,timeout=60000)
    c=None if webkit else p.context.new_cdp_session(p)
    p.evaluate('window.t=performance.now();window.eventos=0;addEventListener("pointermove",()=>eventos++)')
    for h in [932,739]:
        p.set_viewport_size({'width':430,'height':h})
        r=p.locator('#pad').bounding_box()
        def gesto(tipo,x=0,y=0):
            punto={'x':r['x']+r['width']/2+x,'y':r['y']+r['height']/2+y,'id':1}
            if webkit:
                # Playwright WebKit carece de arrastre táctil nativo.
                return p.evaluate("""([tipo,punto])=>{
                  const pad=document.getElementById('pad')
                  const evento={Start:'pointerdown',Move:'pointermove',End:'pointerup'}[tipo]
                  pad.setPointerCapture=()=>{}
                  pad.dispatchEvent(new PointerEvent(evento,{pointerId:1,pointerType:'touch',
                    button:0,clientX:punto.x,clientY:punto.y,bubbles:true}))
                  delete pad.setPointerCapture
                  paso(window.t+=50)
                  return mov
                }""",[tipo,punto])
            previo=p.evaluate('eventos')
            c.send('Input.dispatchTouchEvent',{'type':'touch'+tipo,'touchPoints':[] if tipo=='End' else [punto]})
            if tipo=="Move":p.wait_for_function("n=>eventos>n",arg=previo,polling=20,timeout=4000)
            return p.evaluate('()=>{paso(window.t+=50);return mov}')
        for lado in [-1,1]:
            inicio=gesto('Start',16*lado,2)
            avance=gesto('Move',17*lado,-32)
            print(h,inicio,avance)
            assert inicio[2:]==[0,0] and avance[2:]==[0,-1]
            assert inicio[0]==avance[0] and inicio[1]>avance[1]
            assert gesto('Move',32*lado,-32)[2:]==[0,-1]
            diagonal=gesto('Move',50*lado,-32)
            assert diagonal[2]*lado>.6 and diagonal[3]<-.6,diagonal
            assert gesto('End')[2:]==[0,0]
            assert gesto('Start',15*lado,-32)[2:]==[0,-1]
            assert gesto('End')[2:]==[0,0]
            # Pulsar la mitad inferior y cambiar de sentido sin levantar el dedo.
            antes=p.evaluate('mov')
            atras=gesto('Start',4*lado,16)
            print('Retroceso',h,atras)
            assert atras[0]==antes[0] and atras[1]>antes[1] and atras[3]>0
            assert gesto('Move',4*lado,-34)[2:]==[0,-1]
            assert gesto('Move',4*lado,0)[2:]==[0,0]
            assert gesto('Move',4*lado,32)[2:]==[0,1]
            assert gesto('End')[2:]==[0,0]
            assert gesto('Start',0,34)[2:]==[0,1]
            assert gesto('End')[2:]==[0,0]
    print('Vertical OK')
    b.close()
