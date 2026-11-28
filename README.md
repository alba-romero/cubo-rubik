
# Cubo de Rubik 3x3

Simulador interactivo de un cubo de Rubik 3x3 en 3D, hecho con HTML, CSS y JavaScript puro (sin librerías). Es una PWA: se puede instalar y funciona sin conexión.

## Funciones
- Cubo 3D con transformaciones CSS (`matrix3d`).
- Giro de capas arrastrando con el ratón o el dedo.
- Movimientos con botones y con teclado (U, D, L, R, F, B; con Mayús, el inverso).
- Botón para mezclar el cubo.
- Botón para resolverlo: deshace los movimientos en orden inverso.
- Modo claro y oscuro automático.
- Instalable y con caché offline (manifest y service worker).

## Estructura
- `index.html`: estructura de la página.
- `styles.css`: estilos y caras del cubo.
- `script.js`: lógica de giros, animación y eventos.
- `manifest.webmanifest` y `sw.js`: configuración de la PWA.

## Cómo ejecutarlo
Abre la carpeta con Live Server (o cualquier servidor local), porque el service worker necesita `localhost` o HTTPS.
