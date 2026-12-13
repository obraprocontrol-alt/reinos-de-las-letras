# Reinos de las Letras

**Documento maestro de desarrollo**

## 1. Objetivo del videojuego

Crear un videojuego educativo de aventuras medievales en español, dirigido a niños y adolescentes de 10 a 16 años, incluyendo estudiantes con dislexia.

El aprendizaje debe formar parte de la aventura y resultar entretenido, motivador y progresivo.

## 2. Plataforma

- GitHub para administrar el código.
- Vercel para publicar el videojuego.
- Compatible con iPad, teléfonos y computadoras.
- Three.js como tecnología inicial para el entorno 3D.
- Código modular que facilite futuras modificaciones.

## 3. Protección de la versión existente

- Conservar intacto el archivo index.html.
- Crear una rama independiente de desarrollo.
- Crear el archivo aventura3d.html.
- No modificar el repositorio Obra Pro.
- No publicar cambios en producción sin aprobación.

## 4. Mundo del videojuego

- Entorno medieval en 3D.
- Cámara en tercera persona detrás del personaje, mostrando su cuerpo completo.
- Selección de personaje masculino o femenino.
- Bosques, ríos, puentes, castillos y campamentos.
- Monstruos y guardianes.
- Espadas y poderes especiales.
- Diferentes reinos con desafíos educativos.

## 5. Sistema educativo

La dificultad aumentará progresivamente:

1. Abecedario español, incluyendo la Ñ.
2. Sílabas.
3. Palabras.
4. Frases.
5. Desafíos avanzados.

Los encuentros con guardianes y monstruos incorporarán ejercicios educativos. El campamento permitirá practicar sin penalizaciones.

## 6. Accesibilidad

- Instrucciones en español.
- Pronunciación mediante audio.
- Velocidad de pronunciación ajustable.
- Tipografía legible.
- Espaciado ajustable.
- Opciones de contraste.
- Repetición de ejercicios.
- Retroalimentación positiva.

## 7. Recompensas

- Monedas.
- Vestuario desbloqueable.
- Poderes especiales.
- Sistema de tres vidas para la versión definitiva.
- Recompensas por completar misiones.

## 8. Modo de pruebas

Durante el desarrollo, permitir:

- Acceso a todos los niveles disponibles.
- Vidas ilimitadas.
- Monedas disponibles para probar compras.
- Acceso a todos los artículos de la tienda.
- Reinicio del progreso.

Las restricciones definitivas se establecerán después de probar el videojuego.

## 9. Controles

- Controles táctiles para iPad y teléfonos.
- Caminar y correr.
- Interactuar con personajes y objetos.
- Controles de teclado para computadoras.

## 10. Primera tarea de desarrollo

Construir un prototipo funcional en 3D que incluya:

- Personaje controlable.
- Bosque medieval.
- Río y puente.
- Castillo.
- Campamento de entrenamiento.
- Guardián con desafíos del abecedario.
- Sistema de monedas.
- Cámara en tercera persona.
- Controles táctiles.

Inspeccionar primero el código existente y reutilizar los sistemas compatibles.

Realizar pruebas, documentar los errores y las limitaciones, y crear un pull request para revisión antes de incorporar los cambios a la versión principal.

## 11. Instrucciones permanentes para Codex

Guardar este documento como DISENO.md en el repositorio y mantenerlo actualizado conforme se aprueben nuevas decisiones.

No eliminar funcionalidades existentes sin autorización. No considerar terminadas las funciones que todavía no se hayan implementado y probado.

El diseño definitivo del combate, los reinos adicionales, la economía y la dificultad se establecerá en futuras etapas.

## 12. Ampliación del mundo

Conservar el Bosque del Alba y añadir Desierto de los Ecos, Montañas de Cristal
y Reino de las Sombras. Cada región tendrá paisaje 3D, caminos y conexiones,
monstruos y guardianes propios, campamento de entrenamiento, tesoros,
recompensas, misiones educativas, música ambiental, efectos y un jefe final.

Durante las pruebas, viajar entre las cuatro regiones sin requisitos de nivel,
monedas ni misiones. Mantener cámara en tercera persona, controles actuales,
compatibilidad con iPad y funciones existentes. Trabajar en una rama
independiente y revisar antes de publicar.

La distribución de ejercicios, las criaturas y los importes de esta iteración
son provisionales. Consultar PRUEBAS.md para el recorrido y sus límites.

## 13. Exploración del Bosque del Alba

La prioridad actual es crear seis zonas con identidades propias dentro del
mismo territorio. La aldea medieval, el bosque profundo, las cascadas, las
cuevas, las ruinas antiguas y el castillo se deben poder recorrer a pie sin
completar misiones. Incluir relieve, caminos, obstáculos, personajes,
enemigos y actividades en cada zona, además de rutas secretas, tesoros
ocultos y misiones educativas repartidas por el mapa.

Conservar los otros tres reinos, el viaje libre, las funciones anteriores
y el soporte táctil. Optimizar el renderizado para iPad. Los desafíos
concretos, las recompensas, la palabra secreta y el trazado se presentan
como prototipo para revisión.

## 14. Cámara libre en tercera persona

Esta etapa se limita a cámara y controles. Mantener los seis escenarios,
los demás reinos y las actividades sin cambios. La cámara debe girar
360° en horizontal, inclinarse y permitir zoom por pellizco. Separar el
joystick de la mirada para poder caminar y girar a la vez. Orientar la
marcha en función de la vista, suavizar el giro y evitar obstrucciones.
Incluir sensibilidad ajustable, controles de ratón y soporte táctil
para Safari en iPad. Conservar los botones y el progreso.

## 15. Mejora gráfica y exploración del Bosque del Alba

Se mantiene el alcance de seis zonas. Los interiores y los miradores
pertenecen a edificios existentes. Conservar el estilo low poly, la cámara
orbital, la compatibilidad táctil, la accesibilidad y los avances educativos.
Durante las pruebas todas las zonas y entradas están disponibles sin pago.

- Ampliar la superficie conectada a pie con colinas, pendientes, rutas
  curvadas, caminos secundarios y desvíos secretos. Variar vegetación,
  raíces, flores y rocas según el entorno.
- Mejorar personajes, árboles, arquitectura, fauna y criaturas. Evaluar GLB
  ligeros compatibles con un futuro uso comercial. Ver MODELOS.md.
- Diferenciar reposo, marcha y carrera. Mantener al personaje visible al
  girar la cámara y al subir o bajar pendientes.
- Abrir las casas y el castillo a la exploración. Incorporar puertas,
  patio, habitaciones, torres, agua animada, túneles iluminados y ruinas
  con pasadizos y tramos derrumbados.
- Mantener los menús accesibles en pantallas pequeñas con texto espaciado.
  No integrar esta revisión en producción sin aprobación.

## 16. Pronunciación y encuadre en los cuatro reinos 3D

Separar la presentación escrita del contenido oral. Preferir una voz
española de México y después otra latinoamericana. Solo admitir voces
identificadas como españolas. Si faltan, informar al jugador sin pasar
al idioma predeterminado del dispositivo.

Ofrecer lectura de palabra completa y por sílabas, repetición y velocidad
ajustable. Leer nombres de letras en español. Evitar signos y mayúsculas
del diseño gráfico en la síntesis. La pista oral de una frase conserva
el espacio en blanco hasta el acierto.

Ajustar el lienzo a la superficie visible incluso al rotar el dispositivo
o cambiar el tamaño de las barras de Safari. No modificar los paisajes,
el progreso, las recompensas ni la versión original de index.html.

## Piloto artístico en revisión

Solo la Aldea del Alba y el Bosque profundo reciben el tratamiento artístico nuevo. Desde la plaza, girar en dirección opuesta al puente permite recorrer el camino empedrado hacia el pozo, las colinas y el lindero del bosque. El mapa conserva seis destinos gratuitos. Las construcciones del sur son exteriores decorativos. Los cinco interiores ya existentes mantienen sus accesos. El personaje animado y su capa acompañan al jugador en todos los reinos e interiores, independientemente del estilo del paisaje.

La revisión debe valorar la escala del personaje, la visibilidad de los senderos, el contraste de las pistas educativas y el rendimiento en Safari para iPad antes de extender el estilo a otras zonas. Fuentes y licencias en MODELOS.md.

## Dirección artística de los cuatro reinos

El protagonista animado de la Aldea del Alba es la referencia aprobada para el nivel de detalle. Conservar su silueta, su ropa, las dos variantes de personaje y la capa equipada al cambiar de destino. La restricción del piloto inicial a dos zonas queda superada por la revisión de los escenarios completos.

La versión de prueba extiende los modelos animados a guías y guardianes. El castillo incorpora una muralla con portón móvil, galería, patio, torres y un palacio. Los arcos de las ruinas, los materiales de interiores, los caminos y las montañas deben mantener la misma escala visual. En los reinos secundarios se conserva la distribución de los encuentros educativos junto al puente. El relieve del fondo queda fuera del recorrido jugable.

Antes de publicar, revisar en teléfono e iPad la lectura de los personajes, el paso por el portón, la cámara en las torres y la fluidez con sombras. El rediseño de escenarios está pendiente de aprobación.

## Beta 0.1

La beta es la aventura 3D. La versión clásica continúa disponible en la raíz con su propio guardado. Durante la beta los cuatro reinos, las seis zonas y los 51 niveles de práctica disponibles son de libre acceso. En el mapa, elegir un reino y luego «Practicar ahora» permite seleccionar un ejercicio sin viajar al campamento. Los encuentros del mapa conservan sus recompensas y los reintentos ilimitados.

Los dos personajes y las capas roja y azul están disponibles desde el principio. Los cinco artículos decorativos de la tienda clásica se pueden equipar como insignias junto al saldo, sin descontar monedas. Cambiar de insignia o de capa conserva los logros previos. Se mantiene el guardado local por navegador y dominio, independiente del juego clásico.

La publicación requiere autorización explícita después de revisar las pruebas. La versión de revisión de Vercel debe permanecer separada de producción.

### Música y dedicatoria de la beta
Cada reino tiene una composición original generada con herramientas/musica.py. La primera interacción activa el audio. En Ajustes se puede desactivar la música y conservar los efectos ambientales. Los ejercicios atenúan la música y silencian el ambiente para facilitar la escucha. La dedicatoria a Harumy y Anthony aparece durante la carga y al final de Ajustes.
