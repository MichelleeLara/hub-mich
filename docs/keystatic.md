# Keystatic: demo editable de Clínica Vecina

Prueba de "edítalo tú mismo" para los sitios de clientes. La demo estática original
(`public/demo-veterinaria/`) no cambia; la versión editable vive aparte.

## Cómo usarlo

1. `npm run dev`
2. Panel: **http://127.0.0.1:4321/keystatic** (con `localhost` no abre: Keystatic fuerza `127.0.0.1`).
3. Página: http://127.0.0.1:4321/demo-veterinaria-cms/
4. Edita y pulsa **Save**: Keystatic escribe el YAML en `src/data/demo-veterinaria/` y la página
   se recarga sola (tip: panel y página lado a lado para verlo en vivo).

## Qué se puede editar

| Sección del panel | Archivo | Qué cambia en el sitio |
|---|---|---|
| Aviso en la portada | `aviso.yaml` | Franja azul arriba de todo (se prende y apaga) |
| Horario | `horario.yaml` | Tabla, estado "abierto/cerrado" en vivo, resumen del pie |
| Servicios y precios | `servicios.yaml` | Tarjetas, precio de la portada, cinta en movimiento |
| Contacto y ubicación | `negocio.yaml` | WhatsApp, teléfono, dirección, mapa, título |
| Equipo | `equipo.yaml` | Personas, fotos, cifras, mascota residente |
| Preguntas frecuentes | `preguntas.yaml` | Acordeón de preguntas |
| Reseñas | `resenas.yaml` | Calificación y reseñas destacadas |

Los textos de marketing (titulares, pasos de la visita) siguen fijos en
`src/pages/demo-veterinaria-cms/index.astro`: son trabajo de diseño, no del dueño.

## Cómo está montado

- `keystatic.config.ts`: esquema del panel (etiquetas en español, validaciones de hora y teléfono).
- `astro.config.mjs`: la integración solo se carga con `astro dev`, junto con `recargaDatos`, que
  vigila la carpeta de YAML y recarga el navegador al guardar. El build de producción
  sigue 100% estático, sin adapter y sin la ruta `/keystatic`.
- La página lee los YAML en el build con el reader de Keystatic (`readOrThrow`): si un archivo
  falta o no cumple el esquema, el build falla en vez de publicar algo roto.
- Las fotos que se suban desde el panel van a `public/demo-veterinaria-cms/img/`.
- `@keystatic/astro` está fijo en 5.2.0: la 6.0.0 usa `astro:env` y no arranca con Astro 5.0.2.

## Personalización del panel

Todo con opciones oficiales de Keystatic (sin CSS inyectado, que se rompería al actualizar):

- Logo de la clínica junto al nombre (`ui.brand.mark`) y menú agrupado (`ui.navigation`).
- Botón **Preview** (menú `···` de cada sección): abre la página en la parte que se edita.
- Campos en columnas, títulos de lista con datos útiles (nombre · precio · etiqueta) y textos de
  ayuda con ejemplos.

No se puede cambiar: colores, tipografía ni layout general del panel (sigue el modo claro/oscuro
del sistema), ni traducir los botones que Keystatic deja en inglés.

## Límites conocidos

- **Modo local**: el dueño no puede editar en línea. Para eso falta pasar a modo GitHub
  (necesita una GitHub App que creas tú y cuenta de GitHub para cada editor) o Keystatic Cloud
  (entra con correo; gratis hasta 3 usuarios). Ambos requieren agregar `@astrojs/vercel` y
  sacar `/keystatic` del modo solo-dev.
- El panel está en español salvo algunos botones (Save, Unsaved) que Keystatic no traduce.
- Turnos que cruzan la medianoche no se soportan; un día con cierre antes de la apertura se
  muestra como cerrado y el build lo avisa en consola.
- Rendimiento (Lighthouse móvil, mediana de 5): rendimiento 97 vs 96 de la demo original,
  FCP/LCP ~150 ms más lentos y +22 KB. La causa es el CSS de Tailwind que `@astrojs/tailwind`
  inyecta en todas las páginas Astro (26 KB que esta página no usa); la original vive en
  `public/` y se libra. Arreglo posible: `tailwind({ applyBaseStyles: false })` e importar
  `global.css` en el layout del portafolio.
