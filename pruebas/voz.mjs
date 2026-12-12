// Ejecutar con Node 22 o posterior. Verifica el catálogo sin altavoces ni red.
import assert from 'node:assert/strict'
import {letras} from '../aventura/letras.js'
import {regiones} from '../aventura/regiones.js'
import {zonas} from '../aventura/alba.js'
import {nombres,lectura,elegirVoz,misionOral} from '../aventura/voz.js'

function validar(s){
  assert.match(s,/^[a-záéíóúüñ]+( [a-záéíóúüñ]+)*$/)
}
assert.equal(letras.length,27)
assert.deepEqual(Object.keys(nombres),letras.map(l=>l.letra.toLowerCase()))
assert.equal(nombres.ñ,'eñe')
let total=0
for(const {letra,ejemplos} of letras){
  for(const [palabra] of ejemplos){
    const a=lectura(0,{palabra,letra})
    validar(a.letra)
    assert.equal(a.silabas.join(''),palabra.toLowerCase())
    a.silabas.forEach(validar)
    total++
  }
}
console.log('27 letras y',total,'ejemplos')
for(const [i,r] of regiones.entries()){
  if(!i)continue
  for(const [palabra,letra] of r.retos){
    const a=lectura(i,{palabra,letra})
    validar(a.pista)
    validar(a.palabra)
    a.silabas.forEach(validar)
    assert.equal(a.silabas.join(''),a.palabra)
    if(i===1)assert.equal(a.silabas[0],letra.toLowerCase())
    if(i===2)assert.deepEqual(a.silabas,palabra.toLowerCase().split(' · '))
    if(i===3){
      assert.ok(a.pista.includes('espacio en blanco'))
      assert.equal(a.frase,palabra.replace('___',letra).toLowerCase().slice(0,-1))
      validar(a.frase)
    }
  }
  console.log(r.nombre,r.retos.length,'OK')
}
for(const z of zonas)for(const [p,...opciones] of z.retos){
  misionOral(p,opciones).forEach(validar)
}
assert.deepEqual(misionOral('¿Qué ingrediente empieza por H?',[]),['qué ingrediente empieza por hache'])
assert.deepEqual(misionOral('¿Qué palabra tiene la Ñ?',[]),['qué palabra tiene la eñe'])
const [en,es,ar,mx,local]=['en-US','es-ES','es-AR','es_MX','es-MX'].map((lang,i)=>({lang,localService:i===4}))
assert.equal(elegirVoz([en]),null)
assert.equal(elegirVoz([]),null)
assert.equal(elegirVoz([en,es]),es)
assert.equal(elegirVoz([en,es,ar]),ar)
assert.equal(elegirVoz([en,es,ar,mx]),mx)
assert.equal(elegirVoz([mx,en,local]),local)
console.log('12 misiones y prioridad de idiomas OK')
