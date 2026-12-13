"""Acceso libre, desbloqueos y migración en perfiles de teléfono, tableta y escritorio."""
import os
from playwright.sync_api import sync_playwright

url=os.getenv('JUEGO','http://127.0.0.1:8130/aventura3d.html')
clave='reinos-3d-pruebas-v1'
with sync_playwright() as pw:
    apple=os.getenv('MOTOR')=='webkit'
    browser=pw.webkit.launch() if apple else pw.chromium.launch(
        executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox'])
    for equipo in (['iPhone 13','iPad Pro 11'] if apple else ['Escritorio']):
        opciones=dict(pw.devices[equipo]) if apple else dict(viewport={'width':1366,'height':768})
        opciones.pop('default_browser_type',None)
        p=browser.new_page(**opciones)
        p.set_default_timeout(90000)
        errores=[]
        p.on('pageerror',lambda e:errores.append(str(e)))
        p.on('response',lambda r:errores.append(r.url) if r.status>=400 else None)
        # Congelar solo el bucle del juego tras el primer dibujo real.
        p.add_init_script("""const raf=window.requestAnimationFrame.bind(window)
          window.requestAnimationFrame=f=>f.name==='cuadro'?(window.paso=f):raf(f)
          if(!sessionStorage.iniciado){
            localStorage.setItem('reinos-3d-pruebas-v1',JSON.stringify({
              saldo:0,nivel:17,heroina:true,comprado:false,avance:null,cofres:null
            }))
            localStorage.setItem('reinos-letras-v1','original')
            sessionStorage.iniciado='si'
          }
        """)
        def listo():
            p.wait_for_function("document.body.dataset.listo==='si'",polling=100)
            assert 'Beta 0.1' in p.title()
        def estado():
            return p.evaluate('k=>JSON.parse(localStorage.getItem(k))',clave)
        p.goto(url)
        listo()
        assert estado()['saldo']==0 and estado()['nivel']==17 and estado()['heroina']
        assert p.evaluate("""()=>{
            const c=document.querySelector('canvas').getBoundingClientRect()
            return c.width===innerWidth&&c.height===innerHeight
        }""")
        tocar=p.tap if apple else p.click
        tocar('#perfil')
        tocar('#capa')
        assert estado()['azul'] and estado()['saldo']==0
        print(equipo,p.viewport_size,p.evaluate("""async()=>{
          const {regiones}=await import('./aventura/regiones.js')
          const click=id=>document.getElementById(id).click()
          const comprobar=(b,m)=>{if(!b)throw Error(m)}
          for(const id of ['sword','shield','armor','crown','dragon']){
            click('perfil')
            const b=document.querySelector('[data-equipo='+id+']')
            comprobar(b&&!b.disabled,id)
            b.click()
            comprobar(JSON.parse(localStorage.getItem('reinos-3d-pruebas-v1')).insignia===id,id)
          }
          let total=0
          for(const i of [1,2,3,0]){
            click('mapa')
            const b=document.querySelectorAll('.destino')[i]
            comprobar(!b.disabled,'Viaje bloqueado')
            b.click()
            comprobar(document.title.includes(regiones[i].nombre),'Destino incorrecto')
            click('mapa');click('practica')
            const n=i?8:27
            comprobar(document.querySelectorAll('#elegir option').length===n,'Niveles')
            for(let j=0;j<n;j++){
              const s=document.getElementById('elegir')
              s.value=j
              s.dispatchEvent(new Event('change'))
              const respuesta=i?regiones[i].retos[j][1]:document.querySelector('#elegir option:checked').textContent
              const bs=[...document.querySelectorAll('.letra,.palabra')]
              bs.find(b=>b.textContent!==respuesta).click()
              comprobar(document.getElementById('mensaje').textContent.includes('Sigue'),'Reintento')
              bs.find(b=>b.textContent===respuesta).click()
              comprobar(!document.getElementById('seguir').hidden,'Acierto')
              click('seguir')
              total++
            }
            click('cerrar')
          }
          click('mapa');click('senderos')
          comprobar(document.querySelectorAll('.lugares button:enabled').length===6,'Atlas')
          click('cerrar')
          return total
        }"""),'ejercicios OK')
        assert estado()['saldo']==0 and estado()['nivel']==17
        p.reload()
        listo()
        assert estado()['insignia']=='dragon' and estado()['azul'] and estado()['saldo']==0
        p.on('dialog',lambda d:d.accept())
        tocar('#ajustes')
        with p.expect_navigation():
            tocar('#reset')
        listo()
        assert estado()['nivel']==0 and estado()['saldo']==500 and not estado()['insignia']
        assert p.evaluate("localStorage.getItem('reinos-letras-v1')")=='original'
        assert not errores,errores
        print(equipo,'recarga y reinicio OK')
        p.close()
    browser.close()
