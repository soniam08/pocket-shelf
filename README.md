# PocketShelf

Biblioteca personal en JavaScript, HTML y CSS, desarrollada por Sonia Martínez.

- Añadir, editar, eliminar y buscar libros.
- Valoraciones por corazones, reseñas y frases favoritas.
- Portadas por género, color o imagen propia.
- Datos guardados únicamente en el almacenamiento local de tu navegador. Los libros iniciales son ficticios.
- Catálogo de publicaciones de la autora con enlaces a Amazon. Solo muestra portadas frontales, no interiores ni archivos completos.

## Ejecutar

No requiere dependencias ni compilación. Desde la carpeta raíz: `python -m http.server 8000`, y abre `http://localhost:8000`.

## Pruebas

`node --test tests/app.test.js`

## Demo

La demo se integra en El estudio de Sonia, su portfolio frontend; no se publica como sitio independiente.

## Organización

`books.js` contiene la lógica pura de búsqueda, filtros, datos y validación de portadas. `app.js` gestiona el estado de la interfaz, el formulario y el guardado local. Las pruebas ejercitan el modelo sin navegador.
