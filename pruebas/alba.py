"""Capturas y recorridos de las seis zonas a resolución reducida."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox'])
    p=b.new_page(viewport={'width':720,'height':480},has_touch=True,ignore_https_errors=True)
    errores=[]
    p.on('pageerror',lambda e: errores.append(str(e)))
    p.on('console',lambda m: print(m.text[:160]) if m.type=='error' else None)
    p.goto(os.getenv('JUEGO','http://127.0.0.1:8090/aventura3d.html'))
    p.wait_for_selector('canvas',timeout=60000)
    resultado=p.evaluate("""async()=>{
      const {zonas,puntos}=await import('./aventura/alba.js')
      const {libre}=await import('./aventura/juego.js')
      const cola=[[0,6]], visitados=new Set(['0,6'])
      for(let i=0;i<cola.length;i++){
        const [x,z]=cola[i]
        for(const [a,b] of [[x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]]){
          const clave=a+','+b
          if(visitados.has(clave)||!libre(a,b))continue
          visitados.add(clave)
          cola.push([a,b])
        }
      }
      return {celdas:cola.length,
        zonas:zonas.filter(p=>!visitados.has(p.x+','+p.z)),
        encuentros:puntos.filter(p=>!cola.some(([a,b])=>Math.hypot(a-p.x,b-p.z)<2.4))}
    }""")
    print(resultado)
    assert not resultado['zonas'] and not resultado['encuentros']
    for i in range(6):
        p.tap('#mapa')
        p.tap('#senderos')
        p.locator('.lugares button').nth(i).tap()
        p.wait_for_timeout(400)
        print(p.inner_text('#mapa strong'))
        p.screenshot(path=f'alba-{i}.png')
    print(errores)
    assert not errores
    b.close()
