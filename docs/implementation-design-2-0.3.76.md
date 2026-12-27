# Diseño 2 — 0.3.76
- La geometría del dropdown se calcula al abrir y se conserva hasta cerrarlo: hacia abajo por defecto, espacio disponible menos 50 px respecto del viewport; solo abre hacia arriba si abajo no cabe una opción utilizable.
- Alturas máximas normales: filtros 360 px, sugerencias 356 px (296 en mobile), contactos 340 px. Si el contenido no necesita todo el espacio, el panel conserva su altura natural. El desplazamiento de página mueve el panel con su control sin modificar altura o dirección; el contenido excedente tiene scroll interno. Al reabrir se recalcula desde el viewport actual.
- La paleta por entidad queda pendiente de aprobación; no se introdujeron cambios cromáticos.
