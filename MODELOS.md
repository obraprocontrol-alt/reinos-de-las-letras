# Modelos y dependencias de la aventura

## Evaluación de GLB

Se incorporan dos modelos originales para comparar la carga de mallas GLB
con la generación en Three.js. No se han importado diseños, texturas ni
animaciones de terceros. El código fuente geométrico está en
`herramientas/fauna.py`. Desde la raíz, ejecutar `python3 herramientas/fauna.py`
para regenerarlos. Solo requiere la biblioteca estándar.

| Archivo | Tamaño en bytes | Uso |
| --- | ---: | --- |
| aventura/modelos/zorro.glb | 11 528 | Aldea y caminos |
| aventura/modelos/ciervo.glb | 12 548 | Laderas y lindes |

Son mallas indexadas con color por vértice, un material por animal y sin
texturas, esqueletos ni descodificadores adicionales. La carga se difiere
hasta el primer fotograma y las tres copias de cada especie comparten la
geometría. Un fallo de fauna no impide iniciar la aventura. Se ocultan a más
de 29 unidades. Su animación es un desplazamiento ambiental sencillo.

Se recomienda conservar las mallas procedurales para el terreno, edificios
y personajes personalizables. Para futuros GLB externos se debe documentar
autor, enlace, versión, permisos comerciales y de modificación, y cualquier
atribución necesaria antes de incorporarlos. Los dos GLB actuales no dependen
de licencias de bancos de modelos. Este análisis no concede licencias sobre
el resto del repositorio.

## Distribución de Three.js

`aventura/lib/three.js` es la distribución ES minificada de three@0.160.0.
`aventura/lib/gltf.js` incluye GLTFLoader de la misma versión y las utilidades
que utiliza. La licencia MIT de Three.js permite uso comercial con el aviso
de licencia incluido en `aventura/lib/LICENSE-three.txt`. El juego sirve las
dependencias desde el mismo origen, sin peticiones a una CDN.

Para reproducir el empaquetado, en una carpeta temporal instalar
`npm install --ignore-scripts three@0.160.0 esbuild@0.25.5` y ejecutar

```sh
cp node_modules/three/build/three.module.min.js three.js
cp node_modules/three/LICENSE LICENSE-three.txt
node_modules/.bin/esbuild node_modules/three/examples/jsm/loaders/GLTFLoader.js --bundle --format=esm --external:three --minify --outfile=gltf.js
sed -i 's|from"three"|from"./three.js"|g' gltf.js
```

Copiar los tres archivos resultantes a `aventura/lib/`. No se requiere un
paso de compilación para desplegar el juego.
