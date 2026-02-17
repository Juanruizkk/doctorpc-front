# Guía: Scraper de Reviews de Google Maps

## Requisitos previos

- Node.js instalado
- Dependencias del proyecto instaladas (`npm install`)

## Ejecutar el scraper

```bash
npm run scrape-reviews
```

## Qué hace el script

1. Abre un navegador (Chromium via Puppeteer)
2. Navega a la URL compartida de Google del negocio
3. Busca y clickea "Ver todas las opiniones en Google" en el panel derecho
4. Espera a que cargue el overlay con todas las reviews
5. Scrollea para cargar más reviews
6. Expande textos truncados (botones "Más")
7. Extrae de cada review: nombre, comentario, rating, foto de perfil, fecha
8. Descarga las fotos de perfil a `src/assets/reviews/`
9. Genera `src/data/reviews.json` con los datos

## Archivos generados

- `src/data/reviews.json` — JSON con todas las reviews
- `src/assets/reviews/*.jpg` — Fotos de perfil de los reviewers

## Configuración

El script está en `scripts/scrape-reviews.ts`. Opciones clave:

- **URL del negocio** (línea ~9): `MAPS_SEARCH_URL` — cambiar si el link compartido cambia
- **headless** (línea ~57): `false` para ver el navegador, `true` para ejecutar en segundo plano

## Troubleshooting

Si el scraper no encuentra reviews:

1. Asegurate de que `headless: false` esté seteado para ver qué pasa
2. Si Google cambió la estructura HTML, el script genera archivos de debug:
   - `debug-screenshot.png` — Captura de lo que ve el navegador
   - `debug-page.html` — HTML completo de la página
3. Los selectores CSS clave del overlay de reviews de Google:
   - `div.bwb7ce` — Contenedor de cada review
   - `div.Vpc5Fe` — Nombre del reviewer
   - `div.dHX2k[role="img"]` — Estrellas (aria-label: "Calificación: X de 5")
   - `div.OA1nbd` — Texto del comentario
   - `div.wSokxc` — Foto de perfil (background-image en style)
   - `span.y3Ibjb` — Fecha relativa
