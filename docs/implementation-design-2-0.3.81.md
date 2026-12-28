# Diseño 2 — 0.3.81: cierre del relevamiento de tarjetas

Se implementan las decisiones pendientes del relevamiento de v0.3.80, sin cambiar la información de las entidades.

- Componentes de tarjetas en `src/components/Cards.tsx`: CourseCard (los seis contextos), InstitutionCard (miniatura única con variante carousel/directory) y CollectionCard (área/localidad). Se comparte la identidad, foto, dirección, chips y estructura de acciones entre las dos miniaturas de institución. La vista directorio sigue siendo horizontal en desktop y vertical en tablet/mobile; la home conserva el carrusel. La acción de mapa conserva el hit area y el enlace de ficha es independiente. Las sedes sin coordenadas conservan acceso a la ficha.
- Todas las superficies editoriales: fondo crema, radios de 16 px (8 px internos), padding vertical 24 px y horizontal 24/16 px, grupos de 6 px, bloques de 12 px, grilla 16 px, título 23/21 px y CTA azul de 14/20, peso 700. Los CTAs se subrayan al interactuar con la superficie o enlace según el contexto.
- El bloque lateral de institución en ficha de curso comparte la jerarquía y geometría editorial. Conserva información de sede, contactos, mapa y una foto de detalle; Ver institución pasa a enlace, no se hace clicable toda la tarjeta porque contiene controles independientes.
- Las localidades incorporan el icono Material Symbols Outlined location_on, como variante de CollectionCard. No se reintroduce el icono en las direcciones de las miniaturas.
- Las grillas completas de cursos, áreas y localidades se alinean en 3 columnas desde 1100 px, 2 entre 721 y 1099 px, 1 en mobile. Catálogo con sidebar conserva su densidad independiente. No se homogeneizan las métricas, popups de mapa o autocompletes con tarjetas editoriales porque tienen otros roles.
- Sugerencias de instituciones: sufijos de sede en mayúsculas, se preservan los nombres de origen como alias para buscar y las URL de cada sede. En las miniaturas los sufijos siguen ocultos visualmente; los nombres accesibles distinguen los registros.
- Se conserva íntegramente el catálogo, los mapas, cálculo de distancia, texturas, cabeceras y colores por entidad, el diseño 1 y main.
- Nuevas pruebas de familia de tarjetas a 1440, 1024, 768, 390 y 320 px, más búsqueda de subsede con nombre de origen.
