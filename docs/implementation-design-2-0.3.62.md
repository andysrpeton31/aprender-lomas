# Diseño 2 — 0.3.62

Handoff revisión 04: D2-005 a D2-016 excepto D2-014 cancelado. Se conservan las superficies crema, la paleta azul/celeste y los radios concéntricos de la versión 0.3.61 (D2-001/002/003). El header sigue recto.

- Filtros laterales: +20% (280→336 px; 240→288 px en escritorio compacto). Selectores individuales al 50% en escritorio. Chevrons del color del texto. Cerca mío institucional fijo a 5 km, sin chip aparte ni desplazamiento horizontal.
- Acciones de tarjetas como enlaces de texto, subrayadas al pasar sobre la tarjeta o enfocar el enlace. El control de mapa conserva su independencia.
- 26 áreas reales asociadas a Material Symbols Outlined de Google, SVG locales de la biblioteca oficial (Apache-2.0), sin relleno. Estrella de destacados en azul de acción. Icono de dirección de 18 px y separación de 6 px.
- Las tarjetas de institución/sede muestran nombre, dirección publicada cuando existe y hasta tres chips derivados de la localidad y de las relaciones reales del catálogo (cursos y áreas); no duplicar localidad en dirección. No se inventan datos ni se cambian fuentes.
- Acciones del carrusel institucional en el color del título. FAQ con hover de la superficie completa y separación extra de 24 px bajo la pregunta; se mantiene el acordeón nativo.
- Las pruebas automatizadas cubren los cambios y el flujo de GitHub Actions compila, ejecuta pruebas y publica ambas ramas de forma independiente. No se modificaron development ni main.
