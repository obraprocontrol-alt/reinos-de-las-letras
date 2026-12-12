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
