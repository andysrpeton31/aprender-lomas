# Diseño 2 — 0.3.74
- Los valores de filtros seleccionados y los selectores activos (incluidos los de mobile) toman peso 700; las etiquetas, colores y controles sin selección no cambian.
- En el directorio, con Cerca mío habilitado y ubicación válida, se añade una distancia en azul de acción junto a la dirección de cada sede. Se reutiliza la distancia Haversine del filtro, vinculada al URL de la sede: metros redondeados a decenas hasta un km y kilómetros con hasta un decimal local. No representa una ruta ni tiempo de viaje. No se muestra si la ubicación no está habilitada.
- La distancia no es interactiva, se adapta a una segunda línea cuando falta espacio y no altera los datos de las instituciones.
