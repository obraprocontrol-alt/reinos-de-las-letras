# Modelos y dependencias de la aventura

## Piloto de la Aldea y del Bosque profundo

Kay Lousberg publicó las siguientes colecciones KayKit bajo [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), que permite adaptación y uso comercial. Los avisos originales se guardan junto a los GLB en `aventura/modelos/alba/`.

- [Character-Pack-Adventures 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/tree/672074b73ba276876a19e8816ecdc5241817ab47)
- [Character-Pack-Skeletons 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0/tree/15b62b9bad122f72926c10fb14d622c73819fa54)
- [Medieval-Hexagon-Pack 1.0](https://github.com/KayKit-Game-Assets/KayKit-Medieval-Hexagon-Pack-1.0/tree/84fa4e91af6a88989be7c99e0891cede11f2ca38)

Los cuatro aventureros y el esqueleto usan las mallas y animaciones de los dos paquetes de personajes. Con glTF Transform 4 se eliminaron accesorios y clips sin uso, se remuestrearon las pistas y se deduplicaron recursos. El paquete medieval aporta edificios, mercado, rocas y objetos reunidos en `pueblo.glb` con recursos compartidos. Todos se sirven localmente.

Los árboles y el mapa de textura del suelo son originales. Se regeneran con `python3 herramientas/arboleda.py` con NumPy, SciPy y Pillow. Para el zorro, ciervo, lobo y rata se usa `python3 herramientas/fauna.py` con la biblioteca estándar. Las mallas de fauna se cargan una vez por especie. Se clona la geometría para animar las patas, el hocico y la cola de cada ejemplar del piloto. Se descartan a más de 29 unidades del jugador.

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

## Escenarios y reparto de los cuatro reinos

Los tres paquetes CC0 enlazados arriba proporcionan también los siguientes recursos.

- `Barbarian.glb`, `Skeleton_Mage.glb` y `Skeleton_Warrior.glb` conservan las pistas de animación utilizadas y comparten geometrías entre instancias. Se usó glTF Transform 4 con poda de recursos, remuestreo y deduplicación.
- `fortaleza.glb` agrupa los edificios `building_castle_blue`, `building_castle_red` y `building_tower_A_blue` del paquete medieval. Las murallas y el arco de dovelas se construyen en el juego para respetar los pasos y accesos.
- `aventura/lib/clonar.js` contiene la función clone de SkeletonUtils de Three.js bajo la licencia MIT incluida en el proyecto. Permite animar cada copia con su propio esqueleto.

Las mallas de duende, serpiente, murciélago, gólem, escarabajo, escorpión, búho, titán, dragón y palmera son originales. Para regenerarlas, ejecutar `python3 herramientas/criaturas.py` con NumPy. El exportador de mallas compartido está en `herramientas/malla.py`. Para las texturas periódicas de cantera, vetas y hojas usar `python3 herramientas/materiales.py` con NumPy, SciPy y Pillow.

El terreno se genera al cargar con ruido interpolado a tres escalas. Las texturas se comparten por nombre, la vegetación se dibuja en lotes y los personajes lejanos dejan de actualizar su animación. Se mantiene el límite de resolución de sombras de 512 × 512 en equipos multitáctiles. Los recursos nuevos se descargan al iniciar la aventura y el viaje entre reinos no requiere una nueva descarga.
