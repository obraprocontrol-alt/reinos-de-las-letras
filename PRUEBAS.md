# Revisión de la aventura 3D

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
