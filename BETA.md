# Reinos de las Letras · Beta 0.1

## Estado de la entrega

Candidata para revisión. El proyecto de Vercel es `reinos-de-las-letras` (`prj_mWLXRKVif1Ls9Dq0Qh9XbC8cHyw2`). La rama de revisión es `beta/0.1`. El juego es estático y sirve modelos, texturas y Three.js desde el mismo origen.

- La ruta de la aventura es `/aventura3d.html`. El acceso corto `/beta` la redirige temporalmente.
- La raíz sigue sirviendo el `index.html` clásico intacto.
- El progreso de la aventura se guarda con `reinos-3d-pruebas-v1`. Una vista previa de Vercel y producción tienen almacenamientos separados. Ningún respaldo de Git contiene las partidas locales de los jugadores.
- Las condiciones de acceso son las de la beta descritas en DISENO.md. Las insignias son decorativas.

## Control de publicación

1. Revisar el informe en PRUEBAS.md y el despliegue de vista previa del mismo commit. Comprobar un recorrido por el puente, una misión, el selector de práctica, el audio y el cambio de orientación en dispositivos físicos.
2. Esperar aprobación expresa del responsable. Mantener el PR abierto sin fusionar hasta entonces. La rama incluye las revisiones 3D previas, por lo que no hace falta fusionarlas por separado.
3. Confirmar que la base de producción continúa en `cddf54c0106450cddcd9f4d28db9806e699dc3bd`. Si cambió, revisar las diferencias y repetir la validación antes de integrar.
4. Solo tras aprobación, integrar el PR revisado en `main` del repositorio `obraprocontrol-alt/reinos-de-las-letras` y supervisar el despliegue automático de Vercel. Evitar una segunda publicación manual. Comprobar el dominio `reinos-de-las-letras.vercel.app`, la raíz clásica, la redirección, la identificación Beta 0.1, la carga de recursos y la conservación de partidas anteriores.

## Recuperación

Se verificaron las etiquetas de respaldo en GitHub. La versión 3D previa está en `respaldo/pre-beta-0.1` (d7e3a22). El estado original de producción está en `respaldo/produccion-pre-beta-0.1` (cddf54c). Ante un fallo grave después de publicar, volver en Vercel al despliegue anterior `reinos-de-las-letras-q4vjnxlxe-obrapro3.vercel.app` y preparar una reversión por PR desde la etiqueta de producción. Conservar el historial y no borrar el almacenamiento de los usuarios.
