# Diseño 2 — 0.3.80

## Cambios aprobados
- Miniaturas de institución tanto en Inicio como en Instituciones y sedes: se omite el renglón de tipo de sede. Se conserva la dirección, foto, chips, CTA y proximidad.
- Ficha final de institución: etiqueta de sede en mayúsculas, 20–32 px según viewport, peso 500, 12 px bajo el título. Bloque lateral de institución en el curso: etiqueta en mayúsculas, mantiene 18 px.
- Los 70 registros conservan sus 15 etiquetas originales; no se altera el dato, URL ni asociación de sede.
- Cabeceras: un único componente PageTitle, incluso FAQ; se elimina el contenedor y reglas especiales de Cursos. Breadcrumb 16/24, título y descripción en la misma escala y posición; 48/24 px de padding. Las descripciones de las secciones de una línea reservan dos líneas en mobile. El texto más largo de FAQ puede aumentar su altura naturalmente; Inicio no se toca.

## Inventario de tarjetas (diagnóstico, no rediseño)

| Entidad | Contexto | Componente actual | Diferencia |
|---|---|---|---|
| Institución | Inicio, Encontrá dónde estudiar | InstitutionCard compact + InstitutionCardMeta | Foto superior, CTA único, carrusel |
| Institución | Instituciones y sedes | DirectoryInstitutionCard + InstitutionCardMeta | Foto lateral, selección mapa y enlace al detalle, distancia opcional |
| Institución | Ficha de curso | aside.side-card | Foto superior, sede, dirección/mapa, contactos, botón |
| Institución | Mapa | InstitutionMap, popup | Nombre, dirección, enlace; sin foto |
| Curso | Inicio, destacados | CourseCard | Banderín y grilla 2 columnas |
| Curso | Catálogo (incluye filtros de área/localidad) | CourseCard | Grilla de resultados, distancia opcional |
| Curso | Alternativas de búsqueda | CourseCard | Misma tarjeta; las instituciones relacionadas son enlaces simples |
| Curso | Ficha de curso, otras ediciones/sedes | CourseCard | Misma tarjeta; 3 columnas desktop |
| Curso | Ficha de curso, relacionados | CourseCard | Misma tarjeta; 3 columnas desktop |
| Curso | Ficha de institución | CourseCard | Misma tarjeta; grilla 2 columnas |
| Curso | Mapa | InstitutionMap, popup | Lista de enlaces de cursos por sede |
| Área | Inicio, Encontrá lo que te gusta | AreaLink | Mismo componente, subconjunto |
| Área | Áreas temáticas | AreaLink | Mismo componente, listado completo |
| Localidad | Localidades | resource-link | Título, cantidad y enlace; sin icono |
| Entidades | Buscadores | Autocomplete | Fila compacta, icono y subtítulo; no es una tarjeta |
| Entidades | Métricas Inicio | stat | Contador y enlace de navegación; no es ficha de entidad |
| Ayuda/recursos | FAQ y recursos | help-category / resource-link | Otros propósitos; fuera de la unificación de entidad |

Siguiente revisión sugerida: aprobar una tarjeta institucional base y sus variantes de orientación/densidad, distinguir las miniaturas de un bloque informativo de detalle y mantener un patrón compacto para mapa y búsqueda. Las tarjetas de curso y área ya comparten código, pero hay que revisar las variantes por contexto visual y estado (destacado, distancia, títulos largos, sin datos, foco/hover), sin cambiar los datos ni duplicar componentes antes de aprobar.
