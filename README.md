# Doctor PC - Sitio Web

Sitio web profesional para Doctor PC, especialista en reparación y mantenimiento de computadoras, notebooks, consolas y PC Gamer.

## Tecnologías

- **React 19** - Biblioteca de UI
- **TypeScript** - Tipado estático
- **Vite** - Build tool y dev server
- **Tailwind CSS v4** - Framework de estilos
- **React Router DOM** - Navegación entre páginas
- **Lucide React** - Iconos
- **GSAP** - Animaciones
- **Puppeteer** - Scraping de reviews de Google Maps

## Características

- Diseño responsive y moderno con tema dark gaming
- Integración con WhatsApp para consultas
- Testimonios reales scrapeados de Google Maps con animación marquee
- Sección de trabajos realizados con galería de videos
- Animaciones y efectos visuales

## Prerequisitos

- Node.js 18+ y npm

## Instalación

```bash
npm install
```

## Desarrollo

```bash
# Iniciar servidor de desarrollo
npm run dev

# El sitio estará disponible en http://localhost:5173
```

## Build

```bash
# Crear build de producción
npm run build

# Preview del build de producción
npm run preview
```

## Scraper de Reviews

El sitio consume reviews reales de Google Maps guardadas como JSON estático.

```bash
# Scrapear reviews de Google Maps
npm run scrape-reviews
```

Genera `src/data/reviews.json` y descarga fotos de perfil en `src/assets/reviews/`. Ver `scripts/scrape-guia.md` para más detalles.

## Estructura del Proyecto

```
src/
├── assets/          # Imágenes y recursos estáticos
│   └── reviews/     # Fotos de perfil de reviewers
├── components/      # Componentes React
│   ├── layout/      # Header, Footer
│   ├── sections/    # Secciones de la página
│   └── ui/          # Componentes de UI reutilizables
├── data/            # Datos estáticos (reviews.json)
├── hooks/           # Custom hooks
├── pages/           # Páginas de la aplicación
│   └── HomePage.tsx
├── App.tsx          # Componente raíz con rutas
├── main.tsx         # Punto de entrada
└── index.css        # Estilos globales
scripts/
├── scrape-reviews.ts  # Scraper de reviews de Google Maps
└── scrape-guia.md     # Guía de uso del scraper
```

## Secciones del Sitio

1. **Hero** - Banner principal con llamado a acción
2. **Sobre Mí** - Información del técnico y estadísticas
3. **Servicios** - Servicios ofrecidos
4. **Mis Trabajos** - Galería de trabajos realizados
5. **Beneficios** - Ventajas del servicio
6. **Testimonios** - Reviews reales de Google Maps
7. **CTA** - Llamado a acción final

## Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run preview` - Preview del build
- `npm run lint` - Ejecutar ESLint
- `npm run scrape-reviews` - Scrapear reviews de Google Maps

## Contacto

Para consultas sobre el sitio web o servicios técnicos:
- WhatsApp: +54 9 381 4452417 - Juan Ruiz Dev

## Licencia

Privado - Todos los derechos reservados
