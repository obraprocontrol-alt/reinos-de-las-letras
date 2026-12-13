"""Ejecutar desde una carpeta temporal con el servidor de PRUEBAS.md activo."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--enable-unsafe-swiftshader','--no-sandbox'])
    page = browser.new_page(viewport={'width': 768, 'height': 576}, has_touch=True, ignore_https_errors=True)
    errors = []
    page.on("console",lambda msg: print(msg.text[:120]) if msg.type=="error" else None)
    page.on('pageerror', lambda error: errors.append(str(error)))
    # Reloj manual para que la distancia no dependa de la velocidad de la GPU.
    page.add_init_script("""
      localStorage.setItem('reinos-3d-pruebas-v1','{"saldo":0}')
      window.requestAnimationFrame = cb => { window.frameJuego=cb }
    """)
    page.goto(os.getenv('JUEGO','http://127.0.0.1:8090/aventura3d.html'))
    page.wait_for_function('!!window.frameJuego', polling=100, timeout=60000)
    page.evaluate("""async ()=>{
      const {regiones}=await import('./aventura/regiones.js')
      window.tick=performance.now()+100
      const $=id=>document.getElementById(id)
      window.mover=(code,n)=>{
        dispatchEvent(new KeyboardEvent('keydown',{code}))
        for(let j=0;j<n;j++) frameJuego(tick+=100)
        dispatchEvent(new KeyboardEvent('keyup',{code}))
      }
      window.usar=zona=>{
        if($('usar').textContent!==zona) throw Error(zona+' / '+$('usar').textContent)
        $('usar').click()
      }
      window.resolver=(i,n)=>{
        for(let j=0;j<n;j++){
          const pista=document.querySelector('main strong').textContent
          const correcta=i?regiones[i].retos.find(r=>r[0]===pista)[1]:pista[0].replace('Á','A')
          const botones=[...document.querySelectorAll('.letra,.palabra')]
          botones.find(b=>b.textContent!==correcta).click()
          if(!$('mensaje').textContent.includes('Sigue'))throw Error('reintento')
          botones.find(b=>b.textContent===correcta).click()
          $('seguir').click()
        }
      }
      $('correr').click()
    }""")
    for i in [1,2,3,0]:
        page.evaluate("""i=>{
          document.querySelector('#mapa').click()
          document.querySelectorAll('.destino')[i].click()
          mover('KeyW',1)
        }""", i)
        page.screenshot(path=f'region-{i}.png')
        page.evaluate("""i=>{
          mover('KeyW',6)
          usar('Practicar');resolver(i,1);document.querySelector('#cerrar').click()
          mover('KeyD',3)
          usar('Cofre');document.querySelector('#cerrar').click()
          usar('Cofre');document.querySelector('#cerrar').click()
          mover('KeyW',5)
          mover('KeyD',2);usar('Monstruo');resolver(i,1)
          mover('KeyA',5);mover('KeyW',16)
          usar('Hablar');resolver(i,3)
          mover('KeyD',6);usar('Jefe');resolver(i,5)
          mover('KeyA',12);usar('Portal');document.querySelector('#cerrar').click()
        }""",i)
        print('Región',i,'OK')
    assert page.inner_text('#saldo',timeout=120000) == '760'
    assert not errors, errors
    browser.close()
