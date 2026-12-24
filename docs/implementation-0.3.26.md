# Aprender Lomas — alcance v0.3.26
Rama exclusiva: development. Se preserva la URL de cada ficha fuente.
- Curso/edición: agrupación por título normalizado, área y tipo; fichas individuales y acceso a otras ediciones. Año separado del título; últimas ediciones destacadas sin atribuir vigencia confirmada.
- Inscripción: módulo prioritario; enlaces generales a información no son formularios; selector de contacto en modal desktop y drawer mobile. Horarios y costos no publicados se consultan con la institución.
- Filtros y búsqueda: estado en URL, retorno a resultados, equivalencias, tolerancia a errores, alternativas explícitas, modalidad/año/carga horaria, filtros activos y búsqueda por término.
- Mapas: acceso desde Inicio, lista/mapa, agrupación ponderada por cursos vinculados o por sedes en directorio; sin marcadores para cursos virtuales o ubicaciones no verificadas. Iconos Material Symbols Outlined.
- Datos: auditoría del 24/12/2026 en catalogue-audit-20261224.json. Los cursos retirados del listado se conservan con etiqueta histórica y sin inscripción directa. Las ubicaciones anteriores ausentes en el mapa oficial requieren revisión; no se geocodifican por inferencia.
- Recursos: Biblioteca y Tutoriales agrupados y ocultos mientras no haya material publicado. Universidad permanece.
- Versión: visible por defecto para desarrollo, configurable mediante VITE_SHOW_VERSION=false.
- Referencias: https://github.com/Leaflet/Leaflet.markercluster (getAllChildMarkers, zoomToShowLayer, iconCreateFunction), https://leafletjs.com/reference.html, https://santiagom96.github.io/mlz-muni/ui-kit-andy/fundamentos.
- Validación: npm test, npm run build, npm run test:e2e. GitHub Actions publica únicamente si aprueba la compilación y la suite E2E.
