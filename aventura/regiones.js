// Cada ficha incluye una pista, la respuesta y dos distractores.
export const regiones=[
  {
    nombre:'Bosque del Alba', guardian:'Aldo', monstruo:'Duende de musgo', jefe:'Rey Ciervo',
    color:0x23855d, cielo:0x99dffc, niebla:0xc5ebf9, camino:0xecc179,
    notas:[262,330,392,494,440,392,330,294], musica:'alba',
    tema:'Letras'
  },
  {
    nombre:'Desierto de los Ecos', guardian:'Zaira', monstruo:'Escarabajo solar', jefe:'Gran Escorpión',
    color:0xd46424, cielo:0xffdb96, niebla:0xffc687, camino:0xc67845,
    notas:[220,233,277,330,349,330,277,233], musica:'ecos',
    tema:'Sílabas', pregunta:'Elige la primera sílaba',
    retos:[
      ['Duna','DU','NU','DA'],['Arena','A','AR','RE'],['Palmera','PAL','PA','LA'],
      ['Sol','SOL','SO','OL'],['Camello','CA','ME','CO'],['Tesoro','TE','SE','TO'],
      ['Espejo','ES','PE','E'],['Calor','CA','CAL','CO']
    ]
  },
  {
    nombre:'Montañas de Cristal', guardian:'Nival', monstruo:'Búho de hielo', jefe:'Titán de cuarzo',
    color:0x4178d4, cielo:0xb3e9ff, niebla:0xc5deff, camino:0x859fc1,
    notas:[392,587,784,659,494,587,440,494], musica:'cristal',
    tema:'Palabras', pregunta:'Une las sílabas y elige la palabra',
    retos:[
      ['NIE · VE','NIEVE','NAVE','NUEVE'],['RO · CA','ROCA','ROPA','BOCA'],
      ['PI · CO','PICO','PINO','POCO'],['CRIS · TAL','CRISTAL','CRISOL','METAL'],
      ['HIE · LO','HIELO','HILO','CIELO'],['CUM · BRE','CUMBRE','COBRE','CUMPLE'],
      ['NU · BE','NUBE','NUEVE','SUBE'],['LA · GO','LAGO','LADO','GATO']
    ]
  },
  {
    nombre:'Reino de las Sombras', guardian:'Lúa', monstruo:'Espectro violeta', jefe:'Dragón del eclipse',
    color:0x954bd6, cielo:0x21153e, niebla:0x513267, camino:0x806191,
    notas:[147,220,175,165,196,175,131,165], musica:'sombras',
    tema:'Frases', pregunta:'Completa la frase',
    retos:[
      ['La luna ___ de noche.','brilla','brillan','brillar'],
      ['Los lobos ___ juntos.','corren','corre','correr'],
      ['Una estrella ___ el camino.','ilumina','iluminan','iluminar'],
      ['Las sombras ___ largas.','son','es','ser'],
      ['Yo ___ la puerta.','abro','abren','abrimos'],
      ['El dragón ___ alto.','vuela','vuelan','volar'],
      ['Nosotros ___ el río.','cruzamos','cruzo','cruzan'],
      ['Tú ___ la llave.','tienes','tiene','tienen']
    ]
  }
]
