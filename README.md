# Aprender Lomas

Rediseño institucional · Propuesta B de Figma del sitio público de oferta educativa de Lomas de Zamora. **v0.3.57**, rama `development`. Sitio web responsive, no PWA; no modifica ni sustituye el portal oficial.

## Variantes de diseño y publicación

- Diseño 1 (rama `development`): https://andysrpeton31.github.io/aprender-lomas/
- Diseño 2 (rama `design-2`): https://andysrpeton31.github.io/aprender-lomas/design-2/
- `main` permanece reservada para aprobaciones.

Un único workflow (`.github/workflows/preview.yml`) se ejecuta al actualizar cualquiera de las dos ramas: compila y prueba cada una independientemente, reúne los artefactos en un sitio estático y publica ambas URLs juntas. Cada URL incluye `deployment.json` con rama, commit y versión para comprobar el origen real. Mantener el workflow coordinado en las dos ramas. Los cambios visuales y sus versiones se realizan por separado en la rama correspondiente.

## Desarrollo
```sh
npm ci
npm run dev
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

React, TypeScript y Vite. El UI Kit MLZ de Andy se toma como referencia obligatoria de tokens, controles y Material Symbols Outlined. Se usan componentes comunes, rutas de fragmento compartibles (compatibles con GitHub Pages sin servidor) y módulos condicionales.
 
## Datos y actualización
Corte del 21/12/2026: 526 cursos únicos, 526 fichas de cursos con descripción íntegra (460 recuperadas en v0.2.1), 26 áreas, 69 registros de instituciones y sedes con detalle (la portada oficial declara 56 instituciones), diez localidades con oferta, 53 marcadores geográficos y ocho preguntas frecuentes. Se incluyen las páginas públicas de Biblioteca Virtual, Tutoriales y Universidad. No se añaden datos ausentes; la carga horaria numérica solo se destaca si existe. Los estados pendientes que publica el origen se conservan, omitiendo marcadores vacíos como «- horas». Inscripciones se consultan con cada institución, según las fichas oficiales; se conservan enlaces publicados cuando son válidos, excluyendo los marcadores de guion. También se mantienen los enlaces públicos de contacto y las relaciones con sedes y localidades. Las 526 descripciones coinciden con la exportación auditada del 21/12/2026.

Actualización manual, revisable y limitada a contenido público:
```sh
pip install lxml
python scripts/scrape.py
python scripts/scrape_details.py
python scripts/scrape_localities.py
python scripts/split_details.py
npm test
```
El scraper conserva URL de origen y cachea las respuestas. Vaciar `.scrape-cache/` para una nueva extracción. Los datos versionados se encuentran en `src/data/catalog.json`, `src/data/localities.json` y `src/data/details/`. No hay base de datos ni backend aún. No se realiza ninguna inscripción desde el prototipo.

## Visuales
El rediseño B usa los recursos aprobados de Figma, con el logo Aprender Lomas, marcas municipales blancas en el pie, gráficos del hero, íconos Material y fotografías provisionales rotuladas como ilustrativas. La grilla central es de 1200 px. La versión visible en el encabezado se toma de package.json. Material Symbols Outlined subconjunto de Google Fonts, licencia Apache 2.0 adjunta; Manrope variable de Google Fonts alojada localmente, con licencia SIL OFL 1.1 adjunta (excepción tipográfica aprobada para Aprender Lomas). Las fotografías de instituciones son ilustrativas y deben reemplazarse por fotografías reales autorizadas antes de producción. El mapa conserva la integración Leaflet existente. Mapa Leaflet y OpenStreetMap con atribución.

## Publicación
GitHub Actions ejecuta tests, build y pruebas Chromium responsive en 1440, 768, 390 y 320 px antes de desplegar GitHub Pages desde `development`. La rama `main` se reserva para aprobaciones.

## Búsqueda v0.3.1
Autocompletado local desde tres caracteres, insensible a tildes y mayúsculas, con prefijos y distancia de edición (incluye errores de letras consecutivas invertidas). Hasta ocho sugerencias ordenadas por relevancia, identificadas como categoría, localidad, institución o curso; navegación directa, teclado y cierre con Escape. El catálogo también admite errores y conserva las coincidencias de descripción; el directorio limita las sugerencias a lugares e instituciones. Sin servicios externos ni cambios de datos.

Ajustes visuales: chip Destacado con estrella oficial Material Symbols y compensación óptica; flechas decorativas retiradas de enlaces secundarios, subrayado al pasar el puntero. La tarjeta de Dirección usa coordenadas publicadas del mismo domicilio para la vista previa OpenStreetMap; si no existe una coincidencia de domicilio, ofrece búsqueda de dirección sin inventar ubicación. SVG de Material Symbols Outlined procedentes de google/material-design-icons (Apache 2.0).

## v0.3.2
Fichas de cursos con descripción de tres líneas expandible, requisitos con iconografía Material Symbols y separación únicamente de listas explícitas de la fuente. Navegación breadcrumb sin salto de línea en pantallas pequeñas, tarjeta completa clickeable, acciones a la izquierda, paginación cuadrada y tarjeta de dirección de dos columnas con ubicación verificada. Filtros personalizados: áreas, instituciones y tipos múltiples (OR dentro del grupo y AND entre grupos); localidad única, chips removibles y drawer móvil con confirmación, cancelación y arrastre. Iconos de sugerencias en tres pares de colores del kit MLZ (Alert 100/950, Success 100/700, Info 50/700).

## v0.3.7
Iconos Material SVG con URL CSS entre comillas para corregir las máscaras al compilar; nuevos pares auxiliares HSL del UI Kit y hover de superficie en todos los desplegables, scrollbars finas. Footer con marcas Aprender Lomas y municipio. Directorio desktop en dos columnas sincronizadas, listado completo con scroll propio y mapa vertical, desplegable de localidad única, popups personalizados y mapa de dirección al borde de su tarjeta.

## v0.3.8
Requisitos como lista plana, sin cajas individuales; 12 px entre filas y 8 px entre ícono y texto. Se mantienen los requisitos normalizados y el separador entre secciones.

## v0.3.9
Tarjeta de dirección con fondo blanco, mapa a los bordes y atribución compacta de 10 px únicamente en mapas de vista previa, preservando los enlaces de Leaflet y OpenStreetMap.

## v0.3.10
Módulo de contactos con separación uniforme de 8 px entre las áreas interactivas, el borde interior y las líneas divisorias. Se conservan las áreas interactivas de 48 px.

## v0.3.11
Lista de requisitos con 24 px de separación vertical entre ítems en desktop y mobile; se mantiene el formato plano.

## v0.3.12
Hover y focus-visible de todas las tarjetas de cursos en Primario 200 para distinguir mejor la superficie activa; textos secundarios con contraste reforzado, sin bordes ni subrayados adicionales.

## v0.3.13
Dropdowns desktop anclados al disparador, sin overlay ni bloqueo del scroll, con radio de aplicación inmediata y selección múltiple mediante Confirmar/Limpiar. Drawer exclusivamente en pantallas compactas (≤850 px). Chips removibles unificados, incluyendo búsqueda entre comillas, edición y filtros; el input conserva el término y actualizarlo o quitar el chip sincroniza resultados. Referencia: DropdownVariantsGallery del MLZ UI Kit Andy.

- **v0.3.14:** Chips de modalidad, duración y destacado alineados a la izquierda; filtros activos desplazables en mobile con limpieza fija; selección con acento del sitio y cierre animado del drawer.

- **v0.3.15:** Hover compartido #DBE8EC, padding interno uniforme 16 px, separación de divisores 8 px y radio 8 px en las tarjetas y consultas frecuentes.

- **v0.3.16:** Alineación izquierda de contenidos de tarjetas y hover sutil con tinta al 3,5% sobre el fondo real; respetar los colores de texto y los estados de selección.

- **v0.3.17:** Unificar el estilo neutro de las chips de modalidad y duración, conservando Destacado como etiqueta diferenciada.

- **v0.3.18:** Contactos sin divisores internos y CTA alineados al pie de las tarjetas de áreas, cursos, instituciones y recursos.

- **v0.3.19:** Mapa y listado independientes, contactos compactos con enlaces descriptivos y tarjetas de áreas de altura uniforme en desktop.

- **v0.3.20:** CTA de sección junto al título, carrusel de instituciones en home, listado de sedes compacto con acciones independientes y sin resaltado lateral.

- **v0.3.21:** CTA bajo encabezados en mobile, chips de tipo de formación, carrusel sin separadores ni scrollbar y selector lista/mapa del catálogo con sedes y cursos vinculados a datos publicados.

- **v0.3.22:** navegación persistente, enlaces a mapas, configuración de versión y corrección de contadores.
- **v0.3.23:** búsqueda por equivalencias y filtros de modalidad, año y carga horaria.

- **v0.3.24:** auditoría de catálogo y ubicaciones; agrupadores dinámicos y ediciones por año.

- **v0.3.25:** inscripción prioritaria, canales de contacto y datos faltantes explícitos.

- **v0.3.26:** grupos de ediciones conservando sus fichas individuales; recursos condicionales, accesibilidad y pruebas de mapas.

- **v0.3.27:** ficha de curso sin botonera de regreso ni chips superiores, datos del curso unificados y accesos directos de contacto en la institución.
- **v0.3.28:** mayor altura del hero y cifras en negrita; sede y dirección publicada bajo la institución en cada curso; contactos con íconos de marca, ficha redondeada; banner fotográfico de formación y empleo, y recursos de aprendizaje solo cuando están publicados.

- **v0.3.29:** contacto plano compartido y mapa de sede a altura completa; scroll uniforme, foco Info 500, acción de mapa diferenciada, zoom y clusters animados; hero ampliado.

- **v0.3.30:** hero restituido a v0.3.28; sede junto al nombre de institución, dirección secundaria; menú de contacto de inscripción anclado en escritorio y drawer en mobile.

- **v0.3.31:** accesos del carrusel institucional con iconos y controles de 32 px; subrayado del CTA en hover y foco de tarjetas clicables.

- **v0.3.32:** Material Symbols Outlined con registro tipado de 35 SVG locales. Se elimina el fallback de ligaduras y se incorpora el símbolo oficial de mapa; pruebas de decodificación real de cada glifo presente.

- **v0.3.33:** footer de dos niveles (alternativa 04): navegación en tres columnas, Aprender Lomas y descripción arriba, cierre municipal de fondo azul más oscuro con marca original y disposición responsive.

- **v0.3.34:** centro de ayuda responsive con cuatro temas, búsqueda a partir de tres caracteres tolerante a errores, preguntas de la fuente y siete preguntas prácticas basadas en las funciones del catálogo. Accesos contextuales y contacto. Logo municipal del footer al 50 % de su ancho anterior.

- **v0.3.35:** auditoría de costo de las 532 fichas y su HTML cacheado: 48 descripciones UniTE indican expresamente “no arancelado”; 484 no informan costo. Se destaca el dato ausente en rojo, sin suponer aranceles, importes ni gratuidad.

- **v0.3.36:** catálogo alternativa A: buscador protagonista de ancho completo con botón Buscar, chips y limpieza debajo; filtros principales laterales y caja desplegable de filtros adicionales; contador y vista Lista/Mapa conservados; drawers y chips desplazables en mobile.

- **v0.3.37:** buscador del catálogo con el input estándar de 52 px, sin cápsula ni botón Buscar; Enter confirma, X solo con texto, sugerencias y filtros existentes preservados.

### v0.3.38
- Acciones basadas en el celeste de marca, con variante accesible para texto y botones; Info 500 sustituido en la interfaz de Aprender Lomas.
- Buscadores y filtros normalizados (52 px, radio 4 px, foco interno, dropdown desktop y drawer mobile).
- Cerca mío en Inicio, Cursos e Instituciones: permiso explícito, radio inicial de 5 km (1, 3, 5, 10 km), cálculo Haversine sobre sedes publicadas, orden por distancia y mapa centrado en el rango. No persiste la posición ni inventa coordenadas.

### v0.3.39
- Inicio mobile: accesos Localidades, Cursos y Mapa en una fila, con nombres completos accesibles y hero más compacto; se conserva el buscador de 52 px sin botón.
- Instituciones: reutiliza AddressCard en mobile, con mapa pequeño y dirección verificada; desktop conserva el mapa de columna completa. Inscripción: botón centrado sin chevron; opciones planas en drawer y contorneadas en desktop.
- Corrige la prueba E2E que bloqueó la publicación de v0.3.38: el radio de distancia desktop se desmonta al seleccionarse; se verifica el nuevo valor y los resultados, no un radio ya retirado del DOM.

### v0.3.40
- Conserva la separación interior simétrica de 8 px en las opciones de inscripción del drawer mobile, sin bordes ni cápsulas.

### v0.3.41
- Cerca mío se retira de Inicio y pasa a Filtrar cursos: bloque con switch y selección de radio. En mobile se aplica junto con el resto de filtros al confirmar el drawer; la distancia queda como chip removible. Instituciones mantiene su control de cercanía.
- Inicio: Localidades usa marcador, Cursos usa escuela y Mapa de cursos conserva mapa; los tres son Material Symbols Outlined.

### v0.3.42
- Instituciones y sedes: el switch Cerca mío queda después de Localidad, a la derecha en desktop y al final en mobile. Filtro binario de 5 km, independiente de los kilómetros elegidos en Cursos; sin selector de distancia.

### v0.3.43
- Hero de Inicio: gráfica de tres trazos reconstruida a partir de la silueta del símbolo original, con base vertical inferior, diagonales que convergen hacia la derecha y paleta diferenciada para desktop y mobile.

### v0.3.44
- Catálogo mobile: buscador de ancho completo, fila fija de Localidad y Más filtros (mitades iguales), chips debajo. Localidad abre su propio drawer y Más filtros reúne todos los filtros existentes, con búsqueda de opciones en listas largas y confirmación conjunta. Desktop conserva la barra lateral.

### v0.3.45
- Filtros desktop: elimina paneles envolventes de Cerca mío y Más filtros; filas blancas con padding horizontal de 16 px, hover suave, distancia independiente cuando se activa cercanía y filtros adicionales de ancho completo, con chevron. Mobile y datos sin cambios.

### v0.3.46
- Todas las tarjetas de cursos: año de edición con el mismo estilo y peso 500 que los demás chips de atributos; dirección a 14 px, con la institución a 15 px.

### v0.3.47
- Desktop: contacto de inscripción en popover blanco de ancho mínimo 360 px, filas planas sin bordes y hover por fila; Cerca mío y descripción reunidos en una sola tarjeta interactiva con gap de 4 px y padding de 12 px; Distancia se conserva fuera de la tarjeta. Mobile sin cambios visuales.

### v0.3.48
- Inicio sin gráfica lateral, con degradado azul y textura de grano; anuncio verde de oferta formativa con texto y acción.
- Tarjetas de cursos con cuatro grupos y separación de 12 px; institución y dirección comparten color. Footer con enlaces blancos, títulos bold y marca municipal 18% mayor sin aumentar la altura de la franja.
- Cerca mío: selección directa de 10, 5 o 3 km en la misma tarjeta, 5 km inicial, borde activo y texto oscuro en reposo. Funciona en desktop y drawer mobile; instituciones conserva filtro fijo de 5 km.

### v0.3.49
- Cerca mío: slider compacto de 1 a 10 km, con pasos de 1 km e inicio en 5 km; mantiene el borde neutro de la tarjeta al activarse. Disponible en desktop y drawer de cursos; instituciones mantiene su filtro fijo de 5 km.

### v0.3.50
- Mapa de cursos: al activar Cerca mío, el encuadre inicial corresponde a 5 km; cambiar la distancia entre 1 y 10 km conserva el centro y el zoom actual, actualiza el círculo y los marcadores sin recrear el mapa base. Si no hay coincidencias, se conserva el mapa de cercanía.

### v0.3.51
- Mapas interactivos: el scroll de página conserva prioridad mientras la rueda o el trackpad están en movimiento. Después de 450 ms sin desplazamiento, si el puntero está sobre el mapa, aparece la mano y la rueda activa el zoom sin clic previo. Al salir, se recupera el scroll normal. Las miniaturas y los gestos táctiles no cambian.

### v0.3.52
- Identidad Aprender Lomas en Comunidad: tres imágenes WebP originales independientes, proporciones y centrado vertical de la referencia. Firma en Comunidad visible en desktop/tablet y oculta hasta 720 px en header/footer. Footer con símbolo a color y textos blancos por contraste; favicon con el símbolo.

### v0.3.53
- Navegación mobile: transición lateral push de 240 ms en ambos sentidos. El menú entra desde la derecha y desplaza el contenido hacia la izquierda; al cerrar se invierte la transición. Header y banner permanecen en su posición; se conserva el scroll y se respeta la preferencia de movimiento reducido.

### v0.3.54
- Hero de Inicio: antetítulo Educación y formación profesional y los tres enlaces de acceso rápido en blanco, en desktop y mobile; título y breadcrumbs conservan su color.

### v0.3.55
- Identidad: cuatro WebP suministrados por Andy (símbolo, Aprender, Lomas y en Comunidad), centrados por sus límites visibles sin alterar los archivos; se conserva la variante mobile y el contraste del footer. La firma en Comunidad presenta un recorte en el extremo derecho del recurso original.

### v0.3.56
- Firma en Comunidad completa, sin recorte de la última letra; espacio horizontal duplicado entre el logotipo y la firma. Se conserva la variante móvil y el ancho de marca en el footer.

### v0.3.57
- Corrección de identidad: recurso de firma con URL nueva contra caché obsoleta; todos los WebP mantienen su relación de aspecto intrínseca. Se recupera la proporción del renglón LOMAS de la referencia original y la firma completa con mayor separación; se verifica que no existan deformaciones ni recortes.
