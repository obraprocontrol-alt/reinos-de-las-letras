"""Con WebGL real y sintetizador simulado. No valida la calidad acústica."""
import os
from playwright.sync_api import sync_playwright

url=os.getenv('JUEGO','http://127.0.0.1:8090/aventura3d.html')
simulador="""
window.registro=[]
window.voces=[{lang:'en-US',name:'English',default:true}]
Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{
  constructor(text){this.text=text}
}})
Object.defineProperty(window,'speechSynthesis',{value:{
  getVoices(){return voces},
  cancel(){},
  speak(u){
    const r={texto:u.text,voz:u.voice.lang,idioma:u.lang,ritmo:u.rate,t:performance.now()}
    registro.push(r)
    setTimeout(()=>{r.fin=performance.now();u.onend()},60)
  }
}})
"""
def probar(browser):
    p=browser.new_page(viewport={'width':1024,'height':768},device_scale_factor=2,
                 has_touch=True,is_mobile=True)
    p.set_default_timeout(35000)
    errores=[]
    p.on('pageerror',lambda e:errores.append(str(e)))
    p.add_init_script(simulador)
    p.goto(url)
    p.wait_for_function("document.body.dataset.listo==='si'",timeout=60000)
    for w,h in [(1024,768),(768,1024),(844,390),(390,844),(667,320)]:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_function("""()=>{
          const c=document.querySelector('canvas'), r=c.getBoundingClientRect()
          const gl=c.getContext('webgl2')||c.getContext('webgl')
          const v=gl.getParameter(gl.VIEWPORT)
          return r.x===0 && r.y===0 && r.right>=visualViewport.width-.5 &&
            r.bottom>=visualViewport.height-.5 && Math.abs(c.width/c.height-r.width/r.height)<.01 &&
            c.width===gl.drawingBufferWidth && c.height===gl.drawingBufferHeight &&
            v[0]===0 && v[1]===0 && v[2]>=c.width && v[3]>=c.height
        }""")
        print('Lienzo',w,h,'OK')
    p.tap('#ajustes')
    p.locator('#ritmo').evaluate("e=>{e.value=.8;e.dispatchEvent(new Event('input'))}")
    p.tap('#prueba')
    assert p.evaluate('registro.length')==0
    assert 'español' in p.inner_text('.aviso-voz')
    p.evaluate("""()=>{
      voces.push({name:'España',lang:'es-ES'},{name:'México',lang:'es-MX',localService:true})
      speechSynthesis.onvoiceschanged()
    }""")
    p.tap('#prueba')
    p.wait_for_function('registro.length===4')
    assert [r['texto'] for r in p.evaluate('registro')]==['cumbre','lago','roca','pico']
    p.tap('#cerrar')
    p.tap('#mapa')
    p.locator('.destino').nth(2).tap()
    p.keyboard.down('w')
    p.wait_for_selector('#usar:text("Practicar")')
    p.keyboard.up('w')
    p.tap('#usar')
    for i,palabra,a,b in [(5,'cumbre','cum','bre'),(7,'lago','la','go'),(1,'roca','ro','ca'),(2,'pico','pi','co')]:
        p.select_option('#elegir',str(i))
        p.evaluate('registro.length=0')
        p.tap('#oir')
        p.tap('#oir')
        p.tap('#silabas')
        p.wait_for_function('registro.length===4')
        r=p.evaluate('registro')
        assert [v['texto'] for v in r]==[palabra,palabra,a,b],r
        assert all(v['idioma']==v['voz']=='es-MX' and v['ritmo']==.8 for v in r)
        assert r[3]['t']-r[2]['fin']>=350
        print(palabra,'OK')
    p.evaluate("""()=>{
      registro.length=0
      document.getElementById('silabas').click()
      document.getElementById('cerrar').click()
    }""")
    p.wait_for_timeout(750)
    assert p.evaluate('registro.length')==1
    assert not errores,errores
    browser.close()

with sync_playwright() as pw:
    if os.getenv('MOTOR')=='webkit':
        probar(pw.webkit.launch())
    else:
        probar(pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader','--no-sandbox']))
