"""Recorrido con gestos táctiles, teclado y reinicio. Reloj independiente de la GPU."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    p.set_default_timeout(90000)
    errores=[]
    p.on('pageerror',lambda e:errores.append(str(e)))
    p.add_init_script("""const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=f=>f.name==='cuadro'?(window.paso=f):raf(f)""")
    p.goto(os.getenv('JUEGO','http://127.0.0.1:8130/aventura3d.html'))
    def listo():
        p.wait_for_function("document.body.dataset.listo==='si'",polling=100)
    listo()
    p.evaluate('window.t=performance.now()')
    p.screenshot(path='bosque.png')
    p.tap('#correr')
    c=p.context.new_cdp_session(p)
    r=p.locator('#pad').bounding_box()
    c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':r['x']+r['width']/2,'y':r['y']+6}]})
    def caminar(hasta):
        p.evaluate("""destino=>{
            for(let j=0;j<32;j++){
                paso(t+=100)
                if(document.querySelector('#usar').textContent===destino)return
            }
            throw Error(destino)
        }""",hasta)
    caminar('Practicar')
    c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    p.tap('#usar')
    p.select_option('#elegir','14')
    p.locator('.letra',has_text='Ñ').tap()
    assert 'Muy bien' in p.inner_text('#mensaje')
    p.click('#seguir')
    p.click('#cerrar')
    p.keyboard.down('Shift')
    p.keyboard.down('w')
    caminar('Hablar')
    p.keyboard.up('w')
    p.keyboard.up('Shift')
    p.screenshot(path='guardian.png')
    p.keyboard.press('e')
    for l in 'ABC':
        p.locator('.letra').filter(has_not_text=l).first.click()
        assert 'Sigue' in p.inner_text('#mensaje')
        p.locator('.letra',has_text=l).click()
        p.click('#seguir')
    assert p.inner_text('#saldo')=='530'
    p.click('#perfil')
    p.click('#capa')
    p.reload()
    listo()
    assert p.inner_text('#saldo')=='530'
    p.click('#perfil')
    assert 'roja' in p.inner_text('#capa')
    p.click('#avatar')
    p.click('#ajustes')
    p.check('#alto')
    p.check('#espacio')
    p.on('dialog',lambda d:d.accept())
    with p.expect_navigation():
        p.click('#reset')
    listo()
    assert p.inner_text('#saldo')=='500'
    assert not errores,errores
    print('Recorrido OK')
    b.close()
