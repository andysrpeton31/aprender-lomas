# Aprender Lomas

Rediseño institucional editorial de la plataforma pública de oferta educativa de Lomas de Zamora. Prototipo **v0.1.0**, rama `development`.

## Desarrollo
```sh
npm ci
npm run dev
npm test
npm run build
```

React, TypeScript y Vite. Los datos de catálogo están separados del frontend en `src/data/catalog.json`. La UI implementa el kit MLZ de Andy; sus valores y referencias se centralizan en `src/styles/tokens.css` y `src/components/UI.tsx`. El layout editorial adapta el display y la grilla a desktop y mobile. Google Material Symbols Outlined y Geometria (fuentes servidas desde el kit publicado, sin redistribuirlas). Los controles web grandes siguen la altura de 48 px del kit.

## Datos
Extracción de listados públicos del 21/12/2026: 526 URLs únicas de cursos (coincide con el indicador de portada), 26 áreas, 69 registros de instituciones/sedes (el indicador institucional declara 56 instituciones), 10 localidades y 53 marcadores físicos presentes en el mapa. Los listados no incluyen duración, cupos, requisitos ni localidad por curso; las fichas enlazan a la fuente oficial en lugar de mostrar datos no verificados. El filtro territorial se aplica al mapa de sedes. No se ha creado aún una base de datos ni un backend.

Actualización manual y no destructiva: `pip install lxml`, `python scripts/scrape.py`. El scraper limita las solicitudes concurrentes a dos, conserva URLs y no accede a contenido autenticado. Revisar el resultado antes de incorporarlo al repositorio. Los 53 marcadores no representan todas las sedes, se muestran únicamente los puntos publicados.

## Visuales
Logos e ilustraciones de categorías enlazados desde https://aprender.lomasdezamora.gov.ar/. Fotografías documentales de referencia enlazadas desde La Unión (no redistribuidas). Reemplazar por archivo fotográfico municipal autorizado antes de producción:
- https://launion.com.ar/lomas-zamora/mas-oportunidades-lomas-zamora-dieron-cursos-oficios-650-mujeres-n5439137
- https://launion.com.ar/nota/40563/2024/08/lanzan-nuevos-cursos-gratuitos-de-aprendiz-textil-y-marroquineria
Mapa Leaflet con cartografía OpenStreetMap y atribución.
El prototipo no modifica ni sustituye el sitio oficial.

## Publicación
Para una vista previa, habilitar GitHub Pages con origen GitHub Actions. El workflow publica el build de development cuando se solicita manualmente o cuando hay cambios en esa rama.
