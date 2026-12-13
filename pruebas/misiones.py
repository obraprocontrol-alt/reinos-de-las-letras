"""Prueba lógica sin dibujar cada paso. La prueba visual está en alba.py."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox'])
    p=b.new_page(ignore_https_errors=True)
    def simular(route):
        respuesta=route.fetch()
        codigo=respuesta.text().replace('dibujar(x,z,dx,dz,t)','window.pos=[x,z]')
        route.fulfill(response=respuesta,body=codigo)
    p.route('**/aventura/juego.js',simular)
    p.add_init_script('window.requestAnimationFrame=fn=>window.paso=fn')
    p.goto(os.getenv('JUEGO','http://127.0.0.1:8090/aventura3d.html'))
    p.wait_for_function('!!window.pos',polling=100)
    print(p.evaluate("""async()=>{
      const {zonas,puntos}=await import('./aventura/alba.js')
      const {libre}=await import('./aventura/juego.js')
      const $=id=>document.getElementById(id)
      let tiempo=performance.now()+100
      function mover(code){
        dispatchEvent(new KeyboardEvent('keydown',{code}))
        paso(tiempo+=100)
        dispatchEvent(new KeyboardEvent('keyup',{code}))
      }
      // Seguir caminos transitables desde el inicio, sin teletransporte.
      const cola=[[0,60,[]]], visitados=new Set(['0,60']), rutas=new Map()
      for(let i=0;i<cola.length&&rutas.size<puntos.length;i++){
        const [x,z,ruta]=cola[i]
        for(const p of puntos)if(!rutas.has(p)&&Math.hypot(x/10-p.x,z/10-p.z)<1.55)rutas.set(p,ruta)
        for(const [a,b,k] of [[x+3,z,'KeyD'],[x-3,z,'KeyA'],[x,z+3,'KeyS'],[x,z-3,'KeyW']]){
          const clave=a+','+b
          if(visitados.has(clave)||!libre(a/10,b/10))continue
          visitados.add(clave)
          cola.push([a,b,ruta.concat(k)])
        }
      }
      for(const p of puntos){
        $('mapa').click();$('senderos').click();document.querySelector('.lugares button').click()
        for(const k of rutas.get(p))mover(k)
        if($('usar').textContent!==p.tipo)throw Error(p.nombre+' '+pos+' '+$('usar').textContent)
        for(let vez=0;vez<2;vez++){
          $('usar').click()
          if(p.tipo!=='Descubrir'){
            const r=zonas[p.i].retos[Number(p.tipo==='Desafiar')][1]
            const op=[...document.querySelectorAll('.palabra')]
            op.find(b=>b.textContent!==r).click()
            if(!$('mensaje').textContent)throw Error('Falta la pista')
            op.find(b=>b.textContent===r).click()
          }
          $('volver').click()
        }
      }
      const estado=JSON.parse(localStorage.getItem('reinos-3d-pruebas-v1'))
      if(estado.saldo!==1190||estado.hallazgos.filter(Boolean).length!==18)throw Error(JSON.stringify(estado))
      return estado.saldo
    }"""))
    p.reload()
    p.wait_for_function('!!window.pos',polling=100)
    assert 'B O S Q U E' in p.evaluate("""()=>{
      document.querySelector('#mapa').click()
      document.querySelector('#senderos').click()
      return document.querySelector('main').textContent
    }""")
    print('OK')
    b.close()
