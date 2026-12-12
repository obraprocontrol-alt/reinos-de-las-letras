const lessons=[
 {
  letter:"A",monster:"👹",
  words:[
   ["Árbol","🌳","A","E"],
   ["Avión","✈️","A","O"],
   ["Araña","🕷️","A","I"],
   ["Anillo","💍","A","U"]
  ]
 },
 {
  letter:"B",monster:"👺",
  words:[
   ["Barco","🚢","B","D"],
   ["Ballena","🐋","B","P"],
   ["Burro","🫏","B","M"],
   ["Botella","🍼","B","D"]
  ]
 },
 {
  letter:"C",monster:"🐲",
  words:[
   ["Casa","🏠","C","S"],
   ["Caballo","🐴","C","T"],
   ["Cama","🛏️","C","P"],
   ["Conejo","🐇","C","M"]
  ]
 },
 {
  letter:"D",monster:"👾",
  words:[
   ["Dado","🎲","D","B"],
   ["Delfín","🐬","D","P"],
   ["Dinosaurio","🦖","D","T"],
   ["Dedo","☝️","D","B"]
  ]
 }
];

// Conservar las palabras y los distractores del juego original.
export const letras = lessons.map(({letter,words}) => ({
  letra:letter, ejemplos:words.map(([palabra,,,otra])=>[palabra,otra])
}))
for(const palabra of 'Estrella Faro Gato Hada Isla Jardín Kiwi Luna Mago Nube Ñandú Oso Puente Queso Río Sol Torre Uva Valle Wifi Xilófono Yate Zorro'.split(' ')){
  letras.push({letra:palabra[0], ejemplos:[[palabra]]})
}

export function reto(i){
  const {letra,ejemplos}=letras[i]
  const [palabra,otra]=ejemplos[Math.floor(Math.random()*ejemplos.length)]
  const opciones=new Set([letra,otra||letras[(i+1)%27].letra])
  while(opciones.size<3) opciones.add(letras[Math.floor(Math.random()*27)].letra)
  return {palabra,letra,opciones:[...opciones].sort(()=>Math.random()-.5)}
}

export function hablar(texto,rate){
  if(!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const voice=new SpeechSynthesisUtterance(texto)
  voice.lang='es-MX'
  voice.rate=Number(rate)
  speechSynthesis.speak(voice)
}
