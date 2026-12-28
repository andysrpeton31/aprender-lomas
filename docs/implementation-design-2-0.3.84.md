# Diseño 2 — 0.3.84

- El mínimo de un dropdown flotante ya no es fijo: se mide el alto natural de hasta dos opciones completas, incluyendo sus gaps, padding, bordes, buscador si existe y acciones si existen.
- Los selectores cortos, como Modalidad (dos opciones), abren hacia abajo cuando entra todo su contenido sin reservar altura para un buscador inexistente.
- Se conservan los 50 px de margen al viewport (el borde del panel, no su sombra), el máximo propio de cada selector y la prioridad hacia abajo. Cuando no entra el mínimo, se prefiere arriba si hay más espacio.
- Un menú corto no se estira para tocar el margen; un menú largo usa scroll interno. Altura y dirección se fijan al abrir, sin seguir el scroll de la página. Los paneles inferiores mobile no cambian.
- Pruebas de límite de dos opciones, filtros con y sin búsqueda, autocompletado responsive, selección de contacto y margen.
