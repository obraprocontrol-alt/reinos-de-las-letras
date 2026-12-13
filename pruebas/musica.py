"""Reproducción Web Audio real con seguimiento de los canales y la descarga."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    webkit=os.getenv('MOTOR')=='webkit'
    b=pw.webkit.launch() if webkit else pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox'])
    p=b.new_page(has_touch=True,is_mobile=True,viewport={'width':430,'height':820})
    p.set_default_timeout(60000)
    errores=[]
    p.on('pageerror',lambda e:errores.append(str(e)))
    pistas=[]
    p.on('response',lambda r:pistas.append((r.url.split('/')[-1],r.status)) if '.mp3' in r.url else None)
    p.add_init_script("""const raf=window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame=f=>f.name==='cuadro'?(window.paso=f):raf(f)
      window.canales=[]
      window.bucles=[]
      window.efectos=0
      const ganancia=AudioContext.prototype.createGain
      AudioContext.prototype.createGain=function(){
        window.ctx=this
        const g=ganancia.call(this)
        canales.push(g)
        return g
      }
      const start=AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.loop&&this.buffer.duration>10)bucles.push(this.buffer.duration)
        else efectos++
        return start.apply(this,args)
      }
    """)
    p.route("**/aventura/juego.js",lambda r:r.abort())
    url=os.getenv("JUEGO","http://127.0.0.1:8141/aventura3d.html")
    p.goto(url)
    d=p.locator("#inicio .dedicatoria")
    assert "Harumy y Anthony" in d.inner_text()
    assert d.evaluate("el=>el.getBoundingClientRect().right<=innerWidth && el.getBoundingClientRect().bottom<=innerHeight")
    p.unroute("**/aventura/juego.js")
    p.goto(url)
    p.wait_for_function("document.body.dataset.listo==='si'")
    assert not pistas
    p.tap('#mapa')
    p.wait_for_function("bucles.length===1&&ctx.state==='running'&&canales[1].gain.value>.25")
    p.tap('#practica')
    p.wait_for_function('canales[1].gain.value<.04')
    p.tap('#cerrar')
    p.wait_for_function('canales[1].gain.value>.25')
    for i in [1,2,3]:
        p.tap('#mapa')
        p.locator('.destino').nth(i).tap()
        p.wait_for_function(f'bucles.length==={i+1}')
    print(pistas,p.evaluate('bucles'))
    assert pistas==[(n+'.mp3',200) for n in ['alba','ecos','cristal','sombras']]
    p.tap('#ajustes')
    assert 'Harumy y Anthony' in p.locator('dialog .dedicatoria').inner_text()
    p.uncheck('#musica')
    p.tap('#cerrar')
    p.wait_for_function("ctx.state==='running'&&canales[1].gain.value<.005")
    p.evaluate("""async()=>{
      const {recorrido}=await import('./aventura/audio.js')
      window.prev=efectos
      recorrido(0,-6,0,false,true,false)
    }""")
    assert p.evaluate('efectos>prev')
    p.tap('#ajustes')
    p.uncheck('#sonido')
    p.wait_for_function("ctx.state==='suspended'")
    p.check('#sonido')
    p.check('#musica')
    p.wait_for_function("ctx.state==='running'&&bucles.length===5")
    assert len(pistas)==4
    assert not errores,errores
    print('Canales, lectura, ambiente, caché y silencio OK')
    b.close()
