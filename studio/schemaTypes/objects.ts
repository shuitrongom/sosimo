import { defineType } from 'sanity'
import { f, iconOptions, required } from './helpers'

/** Video: enlace (YouTube/Vimeo/MP4) o archivo subido. */
export const mediaSource = defineType({
  name: 'mediaSource',
  title: 'Video',
  type: 'object',
  fields: [
    f('sourceType', '¿De dónde viene el video?', 'string', undefined, {
      initialValue: 'url',
      options: {
        layout: 'radio',
        list: [
          { title: 'Pegar un enlace (YouTube, Vimeo o un MP4 en línea)', value: 'url' },
          { title: 'Subir un archivo MP4 desde mi computadora', value: 'file' },
        ],
      },
    }),
    f('url', 'Enlace del video', 'url', 'Pega el enlace completo. Ejemplo: https://www.youtube.com/watch?v=XXXXXXXXXXX', {
      hidden: ({ parent }: any) => parent?.sourceType === 'file',
      validation: (r: any) => r.uri({ scheme: ['https'] }).error('El enlace debe empezar con https://'),
    }),
    f('file', 'Archivo de video (MP4)', 'file', 'Recomendado: menos de 50 MB. Para videos largos es mejor usar YouTube o Vimeo.', {
      options: { accept: 'video/mp4,video/webm' },
      hidden: ({ parent }: any) => parent?.sourceType !== 'file',
    }),
  ],
})

/** Datos para Google al compartir o buscar la página. */
export const seo = defineType({
  name: 'seo',
  title: 'Cómo se ve en Google y al compartir',
  type: 'object',
  options: { collapsible: true, collapsed: true },
  fields: [
    f('title', 'Título para Google', 'string', 'Ideal: entre 40 y 60 letras. Si lo dejas vacío se usa el título normal.', {
      validation: (r: any) => r.max(70).warning('Más de 70 letras: Google lo puede cortar.'),
    }),
    f('description', 'Descripción para Google', 'text', 'Ideal: entre 120 y 160 letras. Resume la página en una o dos frases.', {
      rows: 3,
      validation: (r: any) => r.max(180).warning('Más de 180 letras: Google lo puede cortar.'),
    }),
    f('ogImage', 'Imagen al compartir en WhatsApp o redes', 'image', 'Tamaño recomendado 1200 × 630 píxeles.', { options: { hotspot: true } }),
  ],
})

export const cta = defineType({
  name: 'cta',
  title: 'Botón',
  type: 'object',
  fields: [
    f('label', 'Texto del botón', 'string', undefined, { validation: required }),
    f('link', 'A dónde lleva', 'string', 'Ejemplos: #contacto (baja a contacto), /productos (otra página) o https://... (sitio externo).'),
  ],
  preview: { select: { title: 'label', subtitle: 'link' } },
})

export const iconCard = defineType({
  name: 'iconCard',
  title: 'Tarjeta',
  type: 'object',
  fields: [
    f('icon', 'Icono', 'string', undefined, { options: { list: iconOptions }, initialValue: '📦' }),
    f('title', 'Título', 'string', undefined, { validation: required }),
    f('text', 'Texto', 'text', undefined, { rows: 3 }),
    f('tag', 'Etiqueta pequeña (opcional)', 'string', 'Ejemplo: «Hardware multisensor».'),
  ],
  preview: { select: { title: 'title', subtitle: 'text', icon: 'icon' }, prepare: ({ title, subtitle, icon }: any) => ({ title: `${icon || ''} ${title || ''}`, subtitle }) },
})

export const stat = defineType({
  name: 'stat',
  title: 'Cifra',
  type: 'object',
  fields: [
    f('value', 'Número', 'number', 'Solo el número. Ejemplo: 95', { validation: required }),
    f('suffix', 'Símbolo después del número', 'string', 'Ejemplo: % o +. Puede quedar vacío.'),
    f('label', 'Qué significa', 'string', 'Ejemplo: Reducción de excursiones de temperatura', { validation: required }),
    f('how', 'Cómo lo logra el dispositivo (opcional)', 'text', 'Se muestra junto a la gráfica 3D. Ejemplo: Alertas inmediatas cuando la temperatura sale de rango.', { rows: 2 }),
    f('trend', 'Tipo de gráfica', 'string', '«Automática» decide por el texto: reducción/disminución baja, retorno/ROI sube.', {
      initialValue: 'auto',
      options: { layout: 'radio', list: [{ title: 'Automática', value: 'auto' }, { title: 'Baja (se reduce un problema)', value: 'down' }, { title: 'Sube (ganancia o retorno)', value: 'up' }] },
    }),
  ],
  preview: { select: { title: 'label', value: 'value', suffix: 'suffix' }, prepare: ({ title, value, suffix }: any) => ({ title: `${value ?? ''}${suffix ?? ''}  ·  ${title ?? ''}` }) },
})

export const spec = defineType({
  name: 'spec',
  title: 'Especificación',
  type: 'object',
  fields: [
    f('label', 'Concepto', 'string', 'Ejemplo: Batería', { validation: required }),
    f('value', 'Valor', 'string', 'Ejemplo: Hasta 2 años', { validation: required }),
  ],
  preview: { select: { title: 'label', subtitle: 'value' } },
})

export const benefit = defineType({
  name: 'benefit',
  title: 'Beneficio',
  type: 'object',
  fields: [
    f('title', 'Título', 'string', undefined, { validation: required }),
    f('text', 'Explicación', 'text', undefined, { rows: 2 }),
  ],
  preview: { select: { title: 'title', subtitle: 'text' } },
})

export const hotspot = defineType({
  name: 'hotspot',
  title: 'Punto sobre el producto 3D',
  type: 'object',
  fields: [
    f('label', 'Nombre del punto', 'string', 'Ejemplo: Temperatura', { validation: required }),
    f('detail', 'Explicación corta', 'string', 'Ejemplo: -18 °C a +50 °C'),
    f('x', 'Posición horizontal', 'number', 'De -1 (extremo izquierdo) a 1 (extremo derecho). 0 es el centro.', {
      initialValue: 0.5,
      validation: (r: any) => r.min(-1).max(1),
    }),
    f('y', 'Posición vertical', 'number', 'De -1 (abajo) a 1 (arriba). 0 es el centro.', {
      initialValue: 0,
      validation: (r: any) => r.min(-1).max(1),
    }),
    f('side', 'Lado del producto', 'string', undefined, {
      initialValue: 'front',
      options: { layout: 'radio', list: [{ title: 'Frente', value: 'front' }, { title: 'Parte de atrás', value: 'back' }] },
    }),
  ],
  preview: { select: { title: 'label', subtitle: 'detail' } },
})

export const objectTypes = [mediaSource, seo, cta, iconCard, stat, spec, benefit, hotspot]
