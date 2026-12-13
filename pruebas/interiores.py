"""Recorre a pie las entradas desde la aldea sin depender de la GPU."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox'])
    p=browser.new_page(viewport={'width':740,'height':460},has_touch=True)
    p.on('pageerror',lambda e: print(e))
    def simular(route):
        respuesta=route.fetch()
        codigo=respuesta.text().replace('dibujar(x,z,dx,dz,t)','window.pos=[x,z];window.foto=()=>dibujar(x,z,0,0,t)')
        route.fulfill(response=respuesta,body=codigo)
    p.route('**/aventura/juego.js',simular)
    p.add_init_script("""const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=f=>f.name==='cuadro'?(window.paso=f):raf(f)""")
    p.goto(os.getenv('JUEGO','http://127.0.0.1:8090/aventura3d.html'))
    p.wait_for_function('!!window.pos',polling=100)
    p.evaluate("""async()=>{
      const {entradas,interior,umbral}=await import('./aventura/interiores.js')
      const {puntos}=await import('./aventura/alba.js')
      const {libre}=await import('./aventura/juego.js')
      const $=id=>document.getElementById(id)
      let tiempo=performance.now()+100
      function caminar(code){
        dispatchEvent(new KeyboardEvent('keydown',{code}))
        paso(tiempo+=100)
        dispatchEvent(new KeyboardEvent('keyup',{code}))
      }
      window.ir=(id)=>{
        const [u,v]=pos
        const cola=[[0,0,[]]], visitados=new Set(['0,0'])
        for(let i=0;i<cola.length;i++){
          const [x,z,ruta]=cola[i],a=u+x*.3,b=v+z*.3
          if(umbral(a,b)?.destino===id&&
             (interior.id>=0||!puntos.some(p=>Math.hypot(p.x-a,p.z-b)<2.54))){
            ruta.forEach(caminar)
            $('usar').click()
            caminar('KeyZ')
            if(interior.id!==id)throw Error('No se pudo entrar en '+id+' desde '+pos)
            return
          }
          for(const [m,n,k] of [[x+1,z,'KeyD'],[x-1,z,'KeyA'],[x,z+1,'KeyS'],[x,z-1,'KeyW']]){
            const clave=m+','+n
            if(visitados.has(clave)||!libre(u+m*.3,v+n*.3))continue
            visitados.add(clave)
            cola.push([m,n,ruta.concat(k)])
          }
        }
        throw Error('No existe ruta a '+id)
      }
      window.reiniciar=()=>{
        $('mapa').click();$('senderos').click();document.querySelector('.lugares button').click();caminar('KeyZ')
      }
    }""")
    for i in range(8):
        p.evaluate('i=>{reiniciar();ir(i);foto()}',i)
        p.screenshot(path=f'casa-{i}.png')
        if i==5:
            p.evaluate('()=>{ir(8);ir(5);ir(9);ir(5)}')
        p.evaluate('ir(-1)')
        print('Entrada y salida',i,'OK')
    assert p.inner_text('#saldo')=='500'
    browser.close()
