# Diseño 2 — 0.3.73
- Geometría compartida para autocompletados, filtros y contacto: abajo primero con 50 px de margen respecto del viewport visual; recálculo al hacer scroll y redimensionar. Se eliminan los topes fijos de altura. Solo se invierte cuando no cabe una opción utilizable (64 px) y arriba hay más espacio.
- Scroll interno; en filtros muy bajos (menos de 180 px), se permite desplazar el panel completo para llegar a Confirmar/Limpiar. Los drawers mobile conservan el comportamiento anterior.
- Navegación por teclado de sugerencias desplaza únicamente el panel, no la página.
