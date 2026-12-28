# Diseño 2 — 0.3.79

- Grano exclusivamente en hero azul de inicio. Papel de secciones y aviso sin ruido, conservando cuadrícula, degradados, colores por entidad y footer liso.
- Encabezados internos: 48 px de padding vertical (24 px mobile), breadcrumb 16/24 px con margen inferior de 16 px, título y descripción en la misma escala. FAQ conserva su fondo azul, pero el buscador queda en el cuerpo y no altera la geometría de la cabecera. Textos largos pueden ocupar más renglones.
- Instituciones: Cerca mío solicita ubicación; conserva los 70 registros (o los resultados de búsqueda/localidad), ordena por distancia recta ascendente; sin coordenadas al final y sin distancia inventada. Sin círculo ni radio fijo en mapa, con punto de referencia. Mismo texto del switch activado/desactivado. Mobile conserva dos filas con controles de igual ancho.
- Chip único de distancia: azul de acción, texto blanco, radio de 4 px y punta izquierda; acompaña dirección de institución o institución/localidad de curso, puede saltar de línea completo en pantallas estrechas. En cursos solo se muestra en el catálogo con proximidad activa; conserva radio ajustable y mapa con círculo. No se recupera la dirección postal eliminada anteriormente.
- No se persiste ubicación privada, no se altera Diseño 1 ni datos.
