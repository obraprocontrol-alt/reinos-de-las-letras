"""Validación de carga, gestos y menús en WebKit Linux con Playwright."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.webkit.launch()
    p=b.new_page(viewport={'width':1024,'height':768},has_touch=True,is_mobile=True)
    errores=[]
    p.on('pageerror',lambda e:errores.append(str(e)))
    p.goto(os.getenv('JUEGO','http://127.0.0.1:8090/aventura3d.html'))
    p.wait_for_function("document.body.dataset.listo==='si'",timeout=60000)
    p.wait_for_function("""async()=>{
      const {heroe}=await import('./aventura/bosque.js')
      const mundo=heroe.grupo.parent
      return ['ciervo','zorro'].every(n=>mundo.getObjectByName(n))
    }""",timeout=30000)
    p.mouse.move(560,300)
    p.mouse.down()
    p.mouse.move(860,415)
    p.mouse.up()
    p.wait_for_timeout(900)
    vista=p.evaluate("async()=>({... (await import('./aventura/camara.js')).vista})")
    assert vista['giro']<-.5 and vista['elevacion']>.55,vista
    p.tap('#ajustes')
    p.check('#espacio')
    p.tap('#centrar')
    for w,h in [(1024,768),(768,1024),(390,844),(844,390),(667,320)]:
        p.set_viewport_size({'width':w,'height':h})
        for abrir,fin in [('#ajustes','#reset'),('#perfil','[data-equipo=dragon]'),('#mapa','#senderos'),('#senderos','#reinos')]:
            p.tap(abrir)
            p.locator(fin).scroll_into_view_if_needed()
            assert p.evaluate("""selector=>{
              const m=document.querySelector('main')
              const b=document.querySelector(selector).getBoundingClientRect()
              const r=m.getBoundingClientRect()
              return m.scrollWidth<=m.clientWidth+1&&b.bottom<=r.bottom+1&&b.top>=r.top-1&&b.bottom<=innerHeight
            }""",fin),(w,h,fin)
            if fin!='#senderos':
                p.tap('#cerrar')
        print(w,h,'OK')
    assert not errores,errores
    b.close()
