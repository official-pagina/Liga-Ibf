# Liga IBF

App web (se instala en el celular) para la liga de la iglesia: perfiles, Mi liga, ranking y panel del líder para dar puntos.

- Página: GitHub Pages (rama `main`, carpeta raíz).
- Datos y cuentas: Firebase (Authentication con correo y Firestore).
- `config.js`: configuración de Firebase y huella del correo del líder.

## Archivos del código
- `app.js`: arranque. Cada sección vive en `app/` (reglas, utiles, datos-demo, datos-firebase, estado, minijuegos, anuncios, misiones, ranking, comunidad, perfil, lider, instalar, retos, vivo, bienvenida, login, eventos).
- `juegos.js`: lista de juegos y `abrirJuego`. Cada juego (sus preguntas y su forma de jugar) vive en `juegos/` (trivia, versiculo, libros, memorama, quien); lo que comparten está en `juegos/comun.js`.
