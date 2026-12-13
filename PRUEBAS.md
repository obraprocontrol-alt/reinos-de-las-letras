# Revisión de la aventura 3D

## Primera versión del bosque (histórico)

Desde la raíz, ejecutar `python -m http.server 8090 --bind 127.0.0.1` y abrir
http://127.0.0.1:8090/aventura3d.html. Se necesita WebGL y conexión a jsDelivr para Three.js 0.160.0.

## Recorrido comprobado

En Chromium de Linux con WebGL por software y Playwright para Python,
ejecutar `python pruebas/recorrido.py` con el servidor activo.
El guion usa /usr/bin/chromium, un contexto temporal y dos capturas locales.
Se probó la carga a 880 × 540 y el recorrido a 390 × 844.

- Activar Correr y arrastrar el círculo hacia arriba hasta Practicar.
  Seleccionar Ñ, resolver y repetir. El saldo inicial se mantiene en 500.
- Cerrar y avanzar por el puente con W hasta Hablar. Pulsar E.
  Fallar y acertar en A, B y C. El mensaje permite reintentar y el saldo sube a 530.
- Comprar la capa azul desde el saldo. Al recargar quedan 430 monedas.
  Cambiar de personaje, activar contraste y espaciado y confirmar el reinicio.
  El saldo vuelve a 500.
- Verificación adicional en Node de 2700 retos. Orden de 27 letras, tres opciones distintas,
  respuesta incluida e inicial correcta contando Á como A.
- Comparación con main sin diferencias en index.html. Datos separados en reinos-3d-pruebas-v1.

## Incidencias y límites

La primera simulación a velocidad de carrera salió del área del campamento antes de interactuar.
Se amplió el radio y se detiene el control al soltar o cancelar el toque. Pasó la repetición
a velocidad de carrera. El primer aviso 404 del icono se resolvió con un icono integrado.

La cámara sigue el eje del camino y no gira al retroceder. El castillo es escenografía.
Solo hay una zona, un guardián y una capa comprable. Las letras se repiten tras la Z.
Los precios y la recompensa de 30 monedas por tres aciertos son provisionales.
El campamento permite elegir cualquier letra. El guardián sigue el orden del alfabeto.
La persistencia requiere almacenamiento local habilitado.

Pendientes de validar en iPad y teléfonos físicos, Safari, voces españolas del sistema,
rendimiento en equipos modestos y legibilidad con estudiantes. No se ha probado Vercel.
Quedan para otras etapas el combate, monstruos, poderes, otros reinos, las etapas
posteriores al abecedario y las restricciones definitivas.

## Cuatro regiones en desarrollo

Abrir el mapa con el botón superior izquierdo o M. También se puede viajar
desde el portal, a la izquierda tras cruzar el puente. Cada viaje empieza
al principio del camino. No consume saldo ni exige completar encuentros.

| Región | Ejercicio | Monstruo | Guardián | Jefe |
| --- | --- | --- | --- | --- |
| Bosque del Alba | Inicial | Duende de musgo | Aldo | Rey Ciervo |
| Desierto de los Ecos | Primera sílaba | Escarabajo solar | Zaira | Gran Escorpión |
| Montañas de Cristal | Unir sílabas | Búho de hielo | Nival | Titán de cuarzo |
| Reino de las Sombras | Concordancia en frases | Espectro violeta | Lúa | Dragón del eclipse |

El campamento está a la izquierda al inicio. A la derecha se encuentran
el cofre y el monstruo. Al otro lado del puente, caminar a la derecha
del guardián para desafiar al jefe. Los errores permiten reintentar.
Cada cofre entrega 50 monedas una vez por partida guardada. El monstruo
entrega 10 por un reto, el guardián 30 por tres y el jefe 100 por cinco.
Los encuentros se pueden repetir. El avance parcial del jefe se pierde
al cerrar el diálogo. La victoria queda marcada en el mapa al viajar.

Ejecutar los dos guiones desde una carpeta temporal con el servidor activo
para dejar allí las capturas. Se puede indicar la URL local completa mediante
JUEGO en regiones.py. Los guiones usan Chromium, Playwright y contextos de
pruebas aislados que ignoran errores de certificados del entorno de pruebas.
No se ha cambiado la validación de certificados del juego.

- recorrido.py comprueba la regresión del bosque original, incluida la Ñ.
- regiones.py usa pasos de tiempo fijos, simula las teclas y los botones
  con saldo inicial cero y recorre las cuatro regiones. Comprueba el reintento,
  la repetición del cofre, el portal y el saldo final de 760 monedas.
- En capturas se detectaron dunas que tapaban el camino lateral y una
  superposición visual entre monstruo y cofre. Se separaron los modelos.

La música y los efectos se sintetizan tras la primera interacción. Se
pueden desactivar en Ajustes sin desactivar la pronunciación. Se comparten
el trazado base, la tienda de campaña, el puente y la cámara de seguimiento.
Los portales abren el mapa. Los jefes se vencen con ejercicios educativos.
Queda pendiente comprobar Safari en iPad físico, la mezcla de sonido con
la pronunciación y el rendimiento sostenido en dispositivos modestos.

Resultados en Chromium Linux con WebGL por software. Pasaron la regresión
del bosque y el recorrido de cuatro regiones, repetido tras los ajustes
visuales. En una prueba adicional a 390 × 844 con toques simulados se
verificaron el mapa, la creación de osciladores para música y efectos y el
silencio al desactivar el audio. La primera carga de la prueba regional
agotó el tiempo de espera con la configuración TLS predeterminada. Se repitió
con la configuración del guion original y el servidor local en el puerto 8092.

## Senderos del Alba

La rama parte de desarrollo/cuatro-regiones. Abrir aventura3d.html y
pulsar **Mapa · Reinos → Explorar las seis zonas del Alba** o la tecla B.
Las flechas en el aviso superior indican los puntos cardinales en pantalla.
El mapa muestra el camino principal y la posición actual. Se puede caminar
o viajar sin coste. Las tres marcas por zona registran guía, enemigo y reliquia.
La tecla M conserva el selector de reinos.

| Zona | Rasgo del terreno | Actividades |
| --- | --- | --- |
| Aldea | Plaza y mercado junto al puente | Ingredientes y rimas |
| Bosque profundo | Ladera de robles y troncos caídos | Sílabas y animales |
| Cascadas | Estanque en la parte alta del valle | Concordancia y sinónimos |
| Cuevas | Descenso hacia una bóveda de cristal | Lectura inversa y Ñ |
| Ruinas | Meseta con arcos rotos y mosaico | Inscripciones y antónimos |
| Castillo | Puerta fortificada y patio interior | Mensajes y tiempos verbales |

Hay dos desvíos sin dibujar en el mapa, marcados por setas azules y flores
claras. Cada reliquia revela una letra de la palabra secreta. Los tres
encuentros nuevos por zona conceden 15, 25 y 75 monedas solo la primera
vez. Los retos originales del puente y sus premios repetibles se mantienen.
El guardado añade hallazgos a la clave anterior. Reiniciar también los borra.

### Verificación

Usar el servidor local descrito arriba. Para alba.py, misiones.py y
regiones.py se puede definir JUEGO con la URL completa. Ejecutar desde
un directorio temporal para guardar las capturas fuera del repositorio.

- alba.py comprueba por búsqueda en anchura que los seis destinos y los
  18 encuentros estén conectados a pie (paso de 0,5 unidades). En Chromium
  se alcanzaron 12 793 posiciones. Se probaron los seis accesos táctiles y
  se revisaron capturas a 720 × 480.
- misiones.py sustituye solo la llamada de dibujo por el registro de
  posición en una copia en memoria. Simula teclas en las rutas desde la
  aldea, responde mal y después bien, repite los 18 encuentros y recarga.
  Saldo comprobado de 500 a 1190 y palabra completa tras recargar.
- regiones.py pasó con los cuatro reinos y saldo final de 760.
- Se corrigieron la disposición repetitiva de los encuentros y el aspecto
  cuadriculado de los caminos detectados en las primeras capturas.

### Límites de la prueba

El suelo usa una malla de colores por vértice. Las piezas del valle se
agrupan por geometría y se actualizan al desplazarse. Se ocultan obstáculos
cercanos que cruzan la línea de cámara y se limita el lienzo a unos 1,55
millones de píxeles físicos. La cámara conserva el norte hacia arriba.
El recorte de edificios puede ser visible al pasar detrás de ellos.
Las casas son exteriores, el castillo permite recorrer el patio y los
encuentros son educativos con personajes estáticos. Las pruebas de Linux
no acreditan FPS, memoria, audio ni autonomía en Safari de iPad físico.

También pasó recorrido.py en Chromium con servidor en 8094 y espera máxima
ampliada a 30 segundos para WebGL por software.

## Cámara libre

Esta sección sustituye las notas anteriores sobre cámara fija y flechas
orientadas al norte. Los mapas mantienen el norte arriba. Al viajar se
restablece la orientación y el zoom. Se conserva la sensibilidad.

- Arrastrar sobre el escenario, por ejemplo en el lado derecho. El dedo
  que inicia el movimiento en el joystick permanece asignado a ese control.
  Usar otros dos dedos sobre el escenario para el zoom durante la marcha.
- En computadora, arrastrar con el botón principal y usar la rueda. La tecla R
  centra la cámara. En Ajustes se puede centrar y cambiar la sensibilidad.
- Ejecutar pruebas/camara.py con el servidor de la primera sección o con
  JUEGO apuntando a la URL completa. Usa Chromium y eventos multitáctiles
  de CDP con un reloj controlado. Se comprobó giro sin mover al héroe,
  avance según la orientación, giro y pellizco durante la marcha,
  cancelación, vuelta completa, rueda, centrado, persistencia y acceso al
  control de reinicio en 667 × 320 con espaciado ampliado.
- La primera prueba leyó el zoom antes de la entrega de los eventos táctiles.
  El guion ahora espera a que Chromium entregue el desplazamiento.
- Se comprobó la retracción ante una casa, la muralla y un árbol. Los
  volúmenes envolventes son aproximaciones. Al acercarse demasiado se
  oculta temporalmente la pieza que tapa al personaje. Puede notarse en
  copas, esquinas o paredes compuestas. No se cambian las colisiones de paso.
- Pasaron recorrido.py, misiones.py y regiones.py en Chromium local.
  Se usó el puerto 8096 y hasta 30 segundos de espera para recorrido.py.
- WebKit 26.5 en Linux con ventana móvil de 1024 × 768 cargó el juego.
  Se comprobó el cambio de los dos ángulos por arrastre de ratón y la
  interacción táctil con Ajustes, Centrar y el selector de seis zonas.
  La pinza simultánea con el joystick se simuló en Chromium. Queda por
  validar en Safari de un iPad físico, incluidos los gestos del sistema.

## Alba inmersivo

Partida desde b235d2a en desarrollo/cuatro-regiones. Se mantienen las seis
zonas. El mapa distingue caminos secundarios por trazos y entradas por casas
doradas. Acercarse al frente de las casas. Pulsar Entrar o E y, desde
dentro, acercarse a la puerta sur para salir. El portón del patio se abre
automáticamente. Las torres tienen acceso por el lado del patio. La puerta
del fondo conduce al salón y las dos puertas laterales del salón a sus
habitaciones. Las transiciones cambian el espacio de juego, sin animación
de escaleras. Las dos torres ofrecen vistas del exterior.

### Comprobaciones locales

Se usó un servidor HTTP en el puerto 8101 y un directorio temporal para
capturas. Para las pruebas parametrizadas, definir JUEGO como
http://127.0.0.1:8101/aventura3d.html. No se necesita CDN para la aventura.

- alba.py. En la cuadrícula de 0,5 unidades desde la aldea, 18 848
  posiciones exteriores conectadas frente a las 12 793 registradas
  previamente (+47,3 %). Es una estimación de superficie por muestreo.
  Las seis zonas y los 18 encuentros son alcanzables. Se revisaron las
  capturas para ajustar la separación de las setas y nivelar el patio.
- interiores.py. Búsqueda de rutas a pie y simulación de las teclas desde
  la aldea. Se sustituyó el dibujo continuo por capturas a demanda.
  Pasaron entradas y salidas de las cinco casas, salón, biblioteca,
  cámara de los mapas y ambas torres. El saldo no cambió. Se corrigió en
  la prueba una posición obsoleta al volver al inicio por el mapa.
- camara.py. Una pendiente reducía el radio de visión a 1,30. Se ajustó
  el ángulo mínimo según el perfil del suelo. La prueba pasó después con
  radio 4,27 en ese punto, incluidos giro, zoom, multitáctil y ajustes.
- misiones.py. Los 18 encuentros conservan pagos únicos y progreso tras
  recargar. Pasaron también regiones.py y el recorrido original de
  recorrido.py adaptado al puerto 8101 con espera de hasta 30 segundos.
- webkit.py. WebKit 26.5 en Linux cargó las dos especies GLB. Se comprobaron
  los ángulos de giro, el centrado y el acceso al final de Ajustes, perfil,
  mapa y atlas con espaciado ampliado en 1024 × 768, 390 × 844 y 667 × 320.

### Límites

Pendientes las mediciones de FPS, memoria y temperatura en Safari en un
iPad físico. Los animales se desplazan por recorridos breves sin interacción.
Las entradas usan transiciones entre estancias. El mobiliario y las
colisiones son aproximados. Puede notarse el recorte temporal de objetos
cercanos o de una pared al girar en un interior. No se añaden reinos,
zonas educativas ni requisitos de progreso.

## Pronunciación y pantalla

### Causa y alcance

En Montañas se enviaba al sintetizador la pista impresa en mayúsculas con
puntos medios. La aventura especificaba el idioma de la emisión sin elegir
una voz de la lista. Ahora se selecciona la voz explícitamente al tocar cada
botón. Se prefieren México, otras voces de América Latina
y después otras voces españolas. A igualdad de región se prioriza la voz
local. Las emisiones se cancelan al repetir, cambiar de ejercicio o cerrar.
La pausa de referencia entre fragmentos es de 300 ms tras terminar cada
emisión y se adapta al ritmo. Se conserva el intervalo de 0,5 a 1,25.

La imagen 3D usa las dimensiones CSS del espacio visible, separadas del
límite interno de 1,55 millones de píxeles. Al cambiar el tamaño, la
orientación o el área visible, la proyección y el búfer se actualizan
juntos antes de dibujar el siguiente fotograma.

### Reproducción de las pruebas

Desde la raíz, ejecutar `node pruebas/voz.mjs` con Node 24.
Se verifican los 27 nombres de letras, la reconstrucción de 39 ejemplos
del bosque, 8 retos de sílabas, 8 de palabras, 8 frases y las 12 misiones
del Alba. Se comprueban también acentos, caracteres permitidos, orden de
preferencia de voces y ausencia de voz española.

Con el servidor HTTP activo, ejecutar `python pruebas/voz_pantalla.py`
y `MOTOR=webkit python pruebas/voz_pantalla.py` con Playwright.
Se puede definir JUEGO para indicar la URL completa. Se usó el puerto
8103. Estas pruebas usan WebGL real y simulan las voces para registrar
las llamadas, incluida una lista que al principio solo tiene inglés.
Se comprueban en ambos motores los límites del lienzo y del viewport
WebGL a doble densidad en 1024 × 768, 768 × 1024, 844 × 390, 390 × 844
y 667 × 320. También se prueban selección tardía de es-MX, velocidad,
repetición, cancelación y las secuencias cum/bre, la/go, ro/ca y pi/co.
Se corrigió una colisión de nombres en el cierre del navegador del guion.

### Validación pendiente en Safari de iPad

WebKit de Linux no reproduce el motor de voz de iPadOS. Las verificaciones
de texto no acreditan calidad acústica. En el iPad, abrir Ajustes y revisar
el nombre y la región de la voz. Tocar Probar voz para oír las cuatro
palabras, volver a probar a velocidad reducida y contrastar con Por sílabas
en el campamento de Montañas. En el campamento del bosque, revisar Escuchar
letra con las 27 opciones, incluida la Ñ. Probar también las frases antes
y después de acertar. Girar el dispositivo con Safari abierto y comprobar
los bordes derecho e inferior con las barras visibles y ocultas.

En una comprobación adicional con la API sin sustituir, WebKit Linux
enumeró cuatro voces en-US y ninguna española. Ajustes mantuvo el aviso
de falta de voz española incluso después de pulsar Probar voz.

## Piloto de arte del Alba

Con el servidor local activo, establecer JUEGO con la URL de aventura3d.html. Ejecutar las pruebas desde una carpeta temporal para que las capturas de cada ejecución queden separadas.

- `pruebas/arte.py` en Chromium con SwiftShader generó las cuatro vistas de [la comparativa](pruebas/comparativa/). Verifica el molino, las cuatro especies de fauna, los puntos transitables y la ausencia de un segundo avatar clásico en esos puntos. Las vistas se fijan por código de prueba.
- El recorrido de `alba.py` a intervalos de 0,5 alcanzó 22 961 posiciones desde la plaza frente a las 18 848 anteriores. Llegó a los seis destinos y a los 18 encuentros.
- `interiores.py` completó las ocho entradas y salidas. `misiones.py` confirmó 1 190 monedas.
- `regiones.py` completó los encuentros en los cuatro reinos. El renderizado por software agotó el tiempo de 30 segundos al consultar el saldo al final. La repetición sin dibujar los pasos intermedios confirmó el saldo de 760 y los cuatro recorridos.
- `webkit.py` en WebKit de Linux cargó el mundo y la fauna, aceptó el giro de cámara y comprobó los menús en 1024 × 768, 390 × 844 y 667 × 320. Falta medir tiempos de carga, memoria y fluidez sostenida en Safari de iPad físico. Los controles táctiles usan mapas de sombra de 512 × 512, con actualización limitada a una cada 85 ms.

Para la revisión manual, alternar ambos personajes y la capa, recorrer los senderos del sur hacia el molino, girar la cámara junto a los troncos y regresar del castillo a la plaza. Confirmar el guardado al recargar.

El recorrido visual de las seis zonas terminó sin errores de página. En `camara.py`, el punto inicial estaba a la misma distancia de las nuevas fachadas a ambos lados del camino. Se desplazó el punto de prueba de z=5 a z=4,5 para medir la recuperación gradual del zoom al girar. La distancia pasó de 3,39 a 3,53 en el primer intervalo de 16 ms. Pasaron también el joystick simultáneo con giro, la pinza, la cancelación, la vuelta completa, la rueda, el centrado, la persistencia de sensibilidad y el desplazamiento del menú.

## Joystick táctil en teléfono

Con JUEGO apuntando a aventura3d.html, ejecutar `python pruebas/joystick.py`. En Chromium con eventos táctiles, empujar 32 px hacia arriba y 7 px al lado producía una componente lateral de 0,214. Tras el ajuste se obtiene 0 y avance completo. Se comprobaron 64 combinaciones en 390 × 844 y 844 × 390, con cuatro orientaciones de cámara, reposo, liberación, ejes y diagonal. La prueba lee la salida de movimiento antes de renderizar. Falta comprobar el tacto en un teléfono físico.

## Continuidad del vestuario

`pruebas/vestuario.py` completó 80 comprobaciones en Chromium con pantalla simulada de 390 × 844. Para cada personaje y capa roja o azul se recorrieron las seis zonas, diez interiores y los cuatro reinos mediante cambios de escena. Se verificó que quedara visible una sola capa del jugador, que conservara su identidad y color y que el avatar siguiera la posición del jugador incluso en las torres.

## Rediseño de escenarios y reparto

Las [nueve capturas de revisión](pruebas/escenarios/) se generaron con `pruebas/escenarios.py` en Chromium con SwiftShader. El script oculta la interfaz y fija el encuadre. Las capturas se guardan en la carpeta desde la que se ejecuta. Para reproducirlas, usar la variable JUEGO con la dirección de aventura3d.html.

- La vista del patio detectó que las hojas cerradas tapaban al jugador desde fuera. Se ocultan cuando atraviesan la línea de visión. Se comprobó de nuevo la vista desde el portón. La textura de la mampostería aparecía también en el agua y se limitó a piezas de arquitectura.
- Pasaron las 80 comprobaciones de vestuario, las 64 combinaciones del joystick, los gestos simultáneos, la recuperación del zoom y los ajustes de cámara. El recorrido de interiores confirmó las ocho entradas y salidas y el acceso a la biblioteca y la sala de mapas. La prueba de misiones terminó con 1 190 monedas.
- El catálogo de voz pasó las pruebas de 27 letras, 39 ejemplos, los retos regionales y 12 misiones. Estas pruebas verifican el contenido, sin evaluar de oído la voz instalada.
- WebKit de Linux comprobó carga, cámara y menús en 1024 × 768, 390 × 844 y 667 × 320. Falta medir la carga inicial, el consumo de memoria y la fluidez en Safari de iPad y teléfono físicos.
- El primer recorrido de regiones excedió los 12 segundos de espera inicial en el entorno de renderizado por software. Se ampliaron los tiempos de espera de la prueba. Con la ventana a 360 × 260 completó los cuatro reinos, las actividades, los portales y la comprobación de 760 monedas.

## Beta 0.1 · evaluación previa a publicación

Pruebas locales con Playwright. Configurar JUEGO con la URL de aventura3d.html de un servidor HTTP y ejecutar los scripts desde un directorio temporal. Para la matriz de Apple usar MOTOR=webkit con pruebas/beta.py y pruebas/voz_pantalla.py. Para escritorio usar Chromium. Las pruebas que fijan el reloj de simulación comprueban funcionamiento, sin medir fotogramas por segundo.

| Área | Resultado |
| --- | --- |
| Perfiles de prueba | Chromium de escritorio a 1366 × 768 y WebKit Linux con perfiles de iPhone 13 y iPad Pro 11. En cada perfil se completaron los 51 ejercicios con saldo inicial cero, incluido error, acierto y repetición en cada ejercicio. |
| Acceso | Cuatro reinos, seis zonas del Alba, 27 letras, ocho ejercicios de sílabas, ocho de palabras y ocho de frases. Cambiar de capa y seleccionar las cinco insignias no descuenta monedas. |
| Guardado | El caso de migración incluye una partida anterior con nivel 17, sin monedas y con listas incompletas. Se verifica la selección de la capa y la insignia después de recargar y la separación de la partida clásica al reiniciar. |
| Encuentros y vestuario | misiones.py terminó con 1 190 monedas, interiores.py completó ocho entradas y salidas y vestuario.py verificó 80 combinaciones. |
| Controles | joystick.py comprobó 64 combinaciones de dirección, orientación y reposo. |
| Pantalla y menús | WebKit comprobó los menús desplazables y el lienzo completo en 1024 × 768, 768 × 1024, 390 × 844, 844 × 390 y 667 × 320. |
| Voz | voz.mjs validó 27 letras, 39 ejemplos, 24 retos y 12 misiones. voz_pantalla.py probó en WebKit la selección de es-MX, el rechazo de una voz inglesa, la velocidad, las pausas y la repetición de cumbre, lago, roca y pico con síntesis simulada. |

**Limitaciones.** WebKit Linux simula perfiles de pantalla y entrada. La pronunciación real depende de las voces instaladas. Queda pendiente probar en Safari de iPhone y iPad físicos el audio, la carga en red móvil, el uso de memoria, la fluidez durante una sesión prolongada y la recuperación al volver de otra aplicación. Los resultados no certifican todos los modelos ni versiones de sistema operativo.

### Joystick vertical en teléfono

Se reprodujo la desviación al iniciar el toque 16 puntos a un lado del centro y avanzar casi recto. La componente lateral de la dirección era de 0,33 durante el arrastre. Tras la corrección quedó en cero. En teléfonos verticales de hasta 540 píxeles CSS de ancho, un toque dentro de los 20 puntos centrales ajusta solo el origen lateral del gesto. El aro exterior permite avanzar al tocarlo y las diagonales conservan el control analógico.

`pruebas/vertical.py` probó 430 × 932 y 430 × 739 a escala 3 con desplazamientos iniciales a ambos lados, avance, diagonal y liberación. Pasó con entrada táctil por CDP en Chromium y con eventos sintéticos en WebKit Linux mediante MOTOR=webkit. La prueba de WebKit no verifica la captura nativa del dedo. Falta comprobar el gesto en el iPhone 15 Pro Max físico.

Se reprodujo una regresión al tocar 16 puntos debajo del centro. La entrada vertical quedaba en cero. Al mantener fijo el centro vertical, el mismo toque mueve al personaje hacia atrás sin desplazamiento lateral. En ambas alturas pasaron el toque inferior, el cambio de avance a retroceso sin soltar, la parada central y la liberación en Chromium y WebKit simulado. También pasaron las 64 combinaciones de joystick.py.

### Audio y dedicatoria
Con el servidor local en el puerto 8141, ejecutar `python pruebas/musica.py` y repetir con `MOTOR=webkit`. Comprueba la dedicatoria en vista vertical de 430 × 820 y en Ajustes, las cuatro pistas bajo demanda, la atenuación en práctica, los efectos sin música, el silencio y la reutilización de audio. Se congela el bucle gráfico para aislar el audio. Las pruebas automatizadas no evalúan el equilibrio percibido de la mezcla en altavoces de iPhone o iPad. Pendiente escuchar en Safari físico.
