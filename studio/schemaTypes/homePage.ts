import { defineType } from 'sanity'
import { f, strings, required } from './helpers'

const G = (group: string, extra: Record<string, any> = {}) => ({ group, ...extra })

// Secciones del inicio que se pueden acomodar desde el panel (la portada siempre va primero).
// El sitio usa la misma lista en web/src/lib/sections.ts: si agregas una aquí, agrégala allá.
export const homeSections = [
  { title: 'Productos en 3D (visor)', value: 'producto' },
  { title: 'Catálogo de productos', value: 'productos' },
  { title: 'Videos', value: 'videos' },
  { title: 'Conoce SOSIMO (presentación)', value: 'conoce' },
  { title: 'Funcionamiento y operación', value: 'funciona' },
  { title: 'Portafolio integral', value: 'portafolio' },
  { title: 'Plataforma web y app', value: 'plataforma' },
  { title: 'Sectores e industrias', value: 'industrias' },
  { title: 'Impacto estimado (cifras)', value: 'impacto' },
  { title: 'Contacto', value: 'contacto' },
]

// Cómo se llama cada sección en el menú de arriba del sitio (para reconocerla)
const menuName: Record<string, string> = {
  producto: 'Productos',
  productos: 'Productos',
  videos: 'Videos',
  funciona: 'Cómo funciona',
  plataforma: 'Plataforma',
  industrias: 'Industrias',
  contacto: 'Agenda una sesión',
}
const sectionIcon: Record<string, string> = {
  producto: '🧊', productos: '📦', videos: '🎬', conoce: '👋', funciona: '⚙️',
  portafolio: '🗂️', plataforma: '🖥️', industrias: '🏭', impacto: '📈', contacto: '✉️',
}

export const homePage = defineType({
  name: 'homePage',
  title: 'Página de inicio',
  type: 'document',
  icon: () => '🏠',
  groups: [
    { name: 'order', title: '0 · Orden de las secciones' },
    { name: 'hero', title: '1 · Portada', default: true },
    { name: 'viewer', title: '2 · Productos en 3D (visor)' },
    { name: 'caps', title: '2b · Capacidades (debajo del visor)' },
    { name: 'catalog', title: '3 · Catálogo de productos' },
    { name: 'videos', title: '4 · Videos' },
    { name: 'about', title: '5 · Conoce SOSIMO' },
    { name: 'steps', title: '6 · Funcionamiento y operación' },
    { name: 'portfolio', title: '7 · Portafolio integral' },
    { name: 'platform', title: '8 · Plataforma web y app' },
    { name: 'industries', title: '9 · Sectores e industrias' },
    { name: 'stats', title: '10 · Impacto estimado' },
    { name: 'cta', title: '11 · Contacto' },
    { name: 'seo', title: 'Google (SEO)' },
  ],
  fields: [
    // ───────── 0 · ORDEN DE SECCIONES
    f('sectionOrder', 'Orden de las secciones del inicio', 'array',
      'Arrastra (⋮⋮) para cambiar el orden y pulsa «Publicar» (abajo a la derecha): sin publicar, el sitio no cambia. La portada siempre va primero. Si quitas una sección de la lista, se agrega al final; para esconderla usa «Ocultar esta sección».',
      G('order', {
        of: [
          {
            type: 'object',
            name: 'homeSection',
            title: 'Sección',
            fields: [
              f('section', 'Sección', 'string', undefined, { options: { list: homeSections }, validation: required }),
              f('hidden', 'Ocultar esta sección', 'boolean', undefined, { initialValue: false }),
            ],
            preview: {
              select: { s: 'section', hidden: 'hidden' },
              prepare: ({ s, hidden }: any) => ({
                title: homeSections.find((x) => x.value === s)?.title || s,
                subtitle: `${hidden ? '🚫 Oculta' : '✅ Visible'} · ${menuName[s] ? 'En el menú: ' + menuName[s] : 'Sin enlace en el menú'}`,
                media: () => (hidden ? '🚫' : sectionIcon[s] || '📄'),
              }),
            },
          },
        ],
        validation: (r: any) =>
          r.custom((list: any[] | undefined) => {
            const seen = new Set<string>()
            for (const it of list || []) {
              if (seen.has(it?.section)) return 'Una sección está repetida: déjala solo una vez.'
              seen.add(it?.section)
            }
            return true
          }),
      }),
    ),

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
    f('appsTitle', 'Descarga la app · título', 'string', 'Ejemplo: Descarga la app CargoVIU', G('platform')),
    f('appsText', 'Descarga la app · texto', 'text', 'Ejemplo: Descarga la app para tu registro.', G('platform', { rows: 2 })),
    f('appStoreUrl', 'Enlace App Store (iPhone)', 'url', 'Si lo dejas vacío, el botón no aparece.', G('platform')),
    f('playStoreUrl', 'Enlace Google Play (Android)', 'url', 'Si lo dejas vacío, el botón no aparece.', G('platform')),
    f('webAppUrl', 'Enlace de la plataforma web', 'url', 'La versión web, funciona como la app desde la computadora.', G('platform')),
    f('helpUrl', 'Enlace del centro de ayuda', 'url', undefined, G('platform')),
    f('helpNote', 'Nota del centro de ayuda', 'string', 'Ejemplo: Solicita tu código a tu asesor para poder entrar.', G('platform')),

    // ───────── 7 · TÍTULOS
    f('productsTitle', 'Catálogo · título', 'string', 'La lista de productos se arma sola con lo que cargues en «Productos».', G('catalog')),
    f('productsText', 'Catálogo · texto', 'text', undefined, G('catalog', { rows: 2 })),
    f('industriesTitle', 'Industrias · título', 'string', 'Las pestañas se arman solas con lo que cargues en «Industrias».', G('industries')),
    f('industriesText', 'Industrias · texto', 'text', undefined, G('industries', { rows: 2 })),
    f('videosTitle', 'Videos · título', 'string', 'La galería se arma sola con lo que cargues en «Videos».', G('videos')),
    f('videosText', 'Videos · texto', 'text', undefined, G('videos', { rows: 2 })),
    f('faqTitle', 'Preguntas frecuentes · título', 'string', 'Se arman solas con «Preguntas y respuestas».', G('seo', { hidden: true })),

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
