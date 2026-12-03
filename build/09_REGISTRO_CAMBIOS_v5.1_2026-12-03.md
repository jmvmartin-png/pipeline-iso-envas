# Registro de cambios · Pipeline ISO-ENVAS v5.1 (03/12/2026)

**Dirección:** https://jmvmartin-png.github.io/pipeline-iso-envas/ (mismo usuario y contraseña).

## Qué cambia: páginas ilimitadas al dibujar y escribir a mano

| Dónde | Antes | Ahora |
|---|---|---|
| **Dibujar** (Apuntes de clientes · Nuevo apunte, y botón «Dibujar» de la ficha) y **A mano** (Inicio) | Una sola hoja del tamaño de la pantalla | Cuaderno de hojas verticales **sin límite**: al deslizar hacia arriba van apareciendo páginas nuevas. Contador «Pág. x/y» y botón «+ Pág.». |
| **Notas manuscritas (lápiz)** de la ficha del cliente | Máximo 20 páginas, cambio de página solo con los botones | **Sin límite de páginas.** Al llegar al final de la página y seguir deslizando hacia arriba se pasa a la siguiente o se crea una nueva; al principio, deslizando hacia abajo, se vuelve a la anterior. También con la rueda del ratón. Los botones siguen funcionando. |

### Cómo se pasa de página en «Dibujar» / «A mano»
- **Con lápiz (tablet, iPad, S-Pen):** al detectar el lápiz, la mano deja de pintar y el **dedo desplaza** las páginas (se recuerda en el dispositivo; se cambia con «✎ Solo lápiz»).
- **Solo con el dedo (móvil):** el dedo dibuja y, para pasar de página:
  - deslizar por la **franja derecha ⇕** (al lado de la hoja), o
  - deslizar con **dos dedos**, o
  - activar **«✋ Desplazar»** (el dedo mueve las páginas; se vuelve a pulsar para dibujar).
- Con ratón: rueda o barra de desplazamiento.

### Al pulsar «Añadir»
Se genera una imagen PNG por cada página con contenido (las páginas vacías se descartan). Si hay varias, se adjuntan al apunte como `dibujo_<fecha>_p1.png`, `_p2.png`… Cada una aparece como adjunto del apunte (y en «Documentación» de la ficha, igual que antes).

### Rendimiento
Solo se mantienen dibujadas en memoria las páginas cercanas a la pantalla; las demás se liberan y se vuelven a dibujar al volver a ellas. Así el móvil no se queda sin memoria aunque haya muchas páginas.

## Archivos
| Sitio | Archivo | Cambio |
|---|---|---|
| GitHub · `build/` | `v5_sketch.js` (nuevo) | Cuaderno de dibujo con páginas ilimitadas |
| GitHub · `build/` | `build_v5.py` | Inserta `v5_sketch.js`, enlaza «Dibujar»/«A mano» con el cuaderno nuevo, nombra los PNG por página y, en las notas manuscritas, quita el límite de 20 páginas y añade el paso de página al deslizar |
| GitHub · raíz | `index.html`, `v5.html` | Regenerados con `python3 build/build_v5.py --produccion` |
| Supabase | — | **Sin cambios necesarios:** cada página es un adjunto más en el bucket privado `documentos` (sin límite de tamaño ni de número de archivos) y en la colección `apuntes` / `notas`. |

## Pruebas realizadas
- Móvil 390 px con pantalla táctil simulada: dibujo con un dedo, desplazamiento por la franja derecha, con dos dedos, con «Desplazar» y con rueda; aparecen páginas nuevas al bajar (prueba hasta 16 páginas); «Añadir» genera un PNG por página con contenido.
- Notas manuscritas: con «Solo lápiz», deslizar al final crea/pasa a la página siguiente (1→2→3) y deslizar al principio vuelve a la anterior; rueda del ratón también.
- La app completa carga sin errores de JavaScript.

## Volver atrás
- En GitHub, copiar `index_antes_v5.1_2026-12-03.html` sobre `index.html` (o pedírselo a Claude).
- Base de datos: no hace falta tocar nada.
