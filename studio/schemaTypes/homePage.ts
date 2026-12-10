import { defineType } from 'sanity'
import { f, strings, required } from './helpers'

const G = (group: string, extra: Record<string, any> = {}) => ({ group, ...extra })

export const homePage = defineType({
  name: 'homePage',
  title: 'Página de inicio',
  type: 'document',
  icon: () => '🏠',
  groups: [
    { name: 'hero', title: '1 · Portada', default: true },
    { name: 'about', title: '2 · Presentación' },
    { name: 'viewer', title: '3 · Producto en 3D' },
    { name: 'caps', title: '4 · Capacidades' },
    { name: 'steps', title: '5 · Cómo funciona' },
    { name: 'portfolio', title: '6 · Portafolio' },
    { name: 'platform', title: '6b · Plataforma web y app' },
    { name: 'titles', title: '7 · Títulos de secciones' },
    { name: 'stats', title: '8 · Cifras' },
    { name: 'cta', title: '9 · Contacto final' },
    { name: 'seo', title: 'Google (SEO)' },
  ],
  fields: [
    // ───────── 1 · PORTADA
    f('heroKicker', 'Etiqueta pequeña sobre el título', 'string', 'Ejemplo: Distribuidor autorizado CARGOVIU®', G('hero')),
    f('heroTitleBefore', 'Título (primera línea)', 'string', 'Ejemplo: Seguridad y control', G('hero', { validation: required })),
    f('heroTitleHighlight', 'Título (segunda línea, con color)', 'string', 'Ejemplo: en cada envío.', G('hero', { validation: required })),
    f('heroSubtitle', 'Frase debajo del título', 'text', undefined, G('hero', { rows: 3 })),
    f('heroPrimaryCta', 'Botón principal', 'cta', undefined, G('hero')),
    f('heroSecondaryCta', 'Botón secundario', 'cta', undefined, G('hero')),
    f('heroVideo', 'Video de la portada (botón «Ver video»)', 'mediaSource', 'Si no cargas ningún video, el botón «Ver video» no aparece.', G('hero')),
    f('heroVideoLabel', 'Texto del botón de video', 'string', 'Ejemplo: Ver video', G('hero', { initialValue: 'Ver video' })),
    f('heroBackgroundVideo', 'Video de fondo (opcional, sin sonido)', 'file', 'MP4 corto de 10 a 20 segundos, menos de 8 MB. Se reproduce en bucle detrás del globo.', G('hero', { options: { accept: 'video/mp4,video/webm' } })),
    strings('heroTags', 'Etiquetas bajo los botones', 'Ejemplo: Ubicación, Temperatura, Humedad…', G('hero')),
    f('heroChips', 'Lecturas flotantes de ejemplo', 'array', 'Las tarjetitas que flotan junto al globo. Máximo 4. Son ilustrativas.', {
      ...G('hero'),
      validation: (r: any) => r.max(4),
      of: [
        {
          type: 'object',
          name: 'heroChip',
          title: 'Lectura flotante',
          fields: [
            f('label', 'Qué mide', 'string', 'Ejemplo: Temperatura', { validation: required }),
            f('value', 'Valor de ejemplo', 'string', 'Ejemplo: +4.2 °C', { validation: required }),
            f('alert', 'Mostrar como alerta (rojo)', 'boolean', undefined, { initialValue: false }),
          ],
          preview: { select: { title: 'label', subtitle: 'value' } },
        },
      ],
    }),

    // ───────── 2 · PRESENTACIÓN
    f('aboutLabel', 'Etiqueta de la sección', 'string', undefined, G('about')),
    f('aboutTitle', 'Título', 'string', undefined, G('about')),
    f('aboutText', 'Texto principal', 'text', undefined, G('about', { rows: 5 })),
    f('aboutQuote', 'Frase destacada', 'string', undefined, G('about')),
    f('valueCards', 'Tarjetas de valor (recomendado: 3)', 'array', undefined, G('about', { of: [{ type: 'iconCard' }] })),

    // ───────── 3 · PRODUCTO 3D
    f('viewerLabel', 'Etiqueta de la sección', 'string', undefined, G('viewer')),
    f('viewerTitle', 'Título', 'string', undefined, G('viewer')),
    f('viewerText', 'Texto', 'text', undefined, G('viewer', { rows: 3 })),
    f('featuredProduct', 'Producto que se muestra en 3D en el inicio', 'reference', 'Elige cuál de tus productos se puede girar en esta sección. Su modelo 3D se carga en «Productos».', G('viewer', { to: [{ type: 'product' }], weak: true })),

    // ───────── 4 · CAPACIDADES
    f('capsTitle', 'Título de la lista', 'string', undefined, G('caps')),
    f('capsText', 'Texto introductorio', 'text', undefined, G('caps', { rows: 3 })),
    f('capabilities', 'Capacidades del dispositivo', 'array', 'Cada una con su icono, título y explicación.', G('caps', { of: [{ type: 'iconCard' }] })),

    // ───────── 5 · CÓMO FUNCIONA
    f('stepsLabel', 'Etiqueta de la sección', 'string', undefined, G('steps')),
    f('stepsTitle', 'Título', 'string', undefined, G('steps')),
    f('steps', 'Pasos', 'array', 'Recomendado: 3 pasos.', G('steps', { of: [{ type: 'iconCard' }] })),

    // ───────── 6 · PORTAFOLIO
    f('portfolioLabel', 'Etiqueta de la sección', 'string', undefined, G('portfolio')),
    f('portfolioTitle', 'Título', 'string', undefined, G('portfolio')),
    f('portfolio', 'Servicios del portafolio', 'array', 'Recomendado: 4 tarjetas.', G('portfolio', { of: [{ type: 'iconCard' }] })),

    // ───────── 6b · PLATAFORMA WEB Y APP
    f('platformLabel', 'Etiqueta de la sección', 'string', 'Ejemplo: Visibilidad y control', G('platform')),
    f('platformTitle', 'Título', 'string', 'Ejemplo: Tu operación en una sola pantalla', G('platform')),
    f('platformText', 'Texto', 'text', undefined, G('platform', { rows: 3 })),
    f('platformFeatures', 'Funciones de la plataforma', 'array', 'Recomendado: 4 a 6 tarjetas (geocercas, reportes, app, agente de IA…).', G('platform', { of: [{ type: 'iconCard' }] })),
    f('platformMetrics', 'Lecturas del tablero de ejemplo', 'array', 'Los datos que se mueven en el tablero animado. Son ilustrativos.', G('platform', { of: [{ type: 'spec' }] })),

    // ───────── 7 · TÍTULOS
    f('productsTitle', 'Productos · título', 'string', 'La lista de productos se arma sola con lo que cargues en «Productos».', G('titles')),
    f('productsText', 'Productos · texto', 'text', undefined, G('titles', { rows: 2 })),
    f('industriesTitle', 'Industrias · título', 'string', 'Las pestañas se arman solas con lo que cargues en «Industrias».', G('titles')),
    f('industriesText', 'Industrias · texto', 'text', undefined, G('titles', { rows: 2 })),
    f('videosTitle', 'Videos · título', 'string', 'La galería se arma sola con lo que cargues en «Videos».', G('titles')),
    f('videosText', 'Videos · texto', 'text', undefined, G('titles', { rows: 2 })),
    f('faqTitle', 'Preguntas frecuentes · título', 'string', 'Se arman solas con «Preguntas y respuestas».', G('titles')),

    // ───────── 8 · CIFRAS
    f('statsTitle', 'Título', 'string', undefined, G('stats')),
    f('stats', 'Cifras animadas', 'array', 'Cada cifra cuenta de 0 al número cuando aparece en pantalla.', G('stats', { of: [{ type: 'stat' }] })),
    f('statsNote', 'Nota al pie', 'string', 'Ejemplo: Cifras estimadas según casos de uso.', G('stats')),

    // ───────── 9 · CONTACTO
    f('ctaKicker', 'Etiqueta pequeña', 'string', undefined, G('cta')),
    f('ctaTitle', 'Título', 'string', 'Ejemplo: Agenda una Discovery Session', G('cta')),
    f('ctaText', 'Texto', 'text', undefined, G('cta', { rows: 3 })),

    f('seo', 'Google (SEO) de la página de inicio', 'seo', undefined, G('seo')),
  ],
  preview: { prepare: () => ({ title: 'Página de inicio' }) },
})
