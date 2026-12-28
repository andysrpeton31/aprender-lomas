# Diseño 2 — 0.3.83

- Dropdowns anclados (filtros, autocompletado y contactos): mínimo útil de 240 px para priorizar abrir hacia abajo, después de descontar el margen de 50 px del viewport y el gap del control.
- Si no alcanza y arriba hay más espacio, abrir hacia arriba; si ninguna dirección alcanza el mínimo, elegir el lado más amplio. No se fuerza una altura superior al espacio disponible ni se cambia el máximo normal de cada componente.
- Posición y altura se calculan una sola vez al abrir; se mantienen al desplazar la página, con scroll interno y nuevo cálculo al reabrir.
- Los selectores mobile en drawer mantienen su comportamiento.
- Pruebas unitarias de límite y espacio insuficiente, E2E del filtro y autocompletado (desktop, tablet y mobile). Sin cambios de datos ni Diseño 1.
