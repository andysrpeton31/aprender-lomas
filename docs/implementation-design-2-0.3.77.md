# Diseño 2 — 0.3.77

- Papel por entidad: cursos celeste (#F0F8FF → #E0F0FC), instituciones lila (#F5F0FF → #EAE0FA), localidades menta (#EDF8F2 → #DCEFE4), áreas temáticas rosa (#FFF1F5 → #F6DDE8). Cuadrícula de 24 px teñida de su familia, grano existente a igual intensidad; tipografía, acción azul y tarjetas crema sin cambios.
- Cabecera de ficha institucional y cursos de esa institución comparten el lila. Fichas de curso y relacionados, celeste. En el catálogo filtrado, el área única tiene prioridad visual sobre localidad; sin área única, localidad seleccionada usa menta. Hero principal, aviso y footer conservan sus fondos.
- Instituciones y sedes, hasta 850 px: buscador a todo el ancho; localidad y Cerca mío alineados en la segunda fila. El valor de localidad vacío es «Todas» (label Localidad); en pantallas pequeñas se oculta el icono redundante de ubicación y se conserva el switch y el texto de 5 km sin desbordes ni saltos. Desktop conserva tres controles en línea.
- Se conserva la geometría congelada de dropdowns de 0.3.76 (margen inferior de 50 px al abrir, altura máxima normal y scroll interno).
- No se alteran los datos ni las otras ramas.
