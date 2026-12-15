import { defineType } from 'sanity'
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list'
import { f, required } from './helpers'

export const video = defineType({
  name: 'video',
  title: 'Video',
  type: 'document',
  icon: () => '🎬',
  fields: [
    f('title', 'Título del video', 'string', undefined, { validation: required }),
    f('description', 'Descripción corta', 'string', 'Una línea que aparece bajo el título.'),
    f('source', 'El video', 'mediaSource', 'Pega un enlace de YouTube/Vimeo o sube un archivo MP4. Si lo dejas vacío, el video no se muestra en el sitio.'),
    f('showOnHome', 'Mostrar en la página de inicio', 'boolean', undefined, { initialValue: true }),
    // El orden se cambia arrastrando en la lista «Videos»: el primero es el que se reproduce solo como banner.
    orderRankField({ type: 'video', newItemPosition: 'after' }),
    f('order', 'Orden (respaldo)', 'number', undefined, { initialValue: 10, hidden: true }),
  ],
  orderings: [orderRankOrdering],
  preview: { select: { title: 'title', subtitle: 'description' } },
})
