import {defineType} from 'sanity'
import {f, required} from './helpers'

export const video = defineType({
  name: 'video',
  title: 'Video',
  type: 'document',
  icon: () => '🎬',
  fields: [
    f('title', 'Título del video', 'string', undefined, {validation: required}),
    f('description', 'Descripción corta', 'string', 'Una línea que aparece bajo el título.'),
    f('source', 'El video', 'mediaSource', 'Pega un enlace de YouTube/Vimeo o sube un archivo MP4. Si lo dejas vacío, la tarjeta se muestra como «Próximamente».'),
    f('showOnHome', 'Mostrar en la página de inicio', 'boolean', undefined, {initialValue: true}),
    f('order', 'Orden', 'number', 'El 1 aparece primero (y es el más grande).', {initialValue: 10}),
  ],
  orderings: [{title: 'Orden', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
  preview: {select: {title: 'title', subtitle: 'description'}},
})
