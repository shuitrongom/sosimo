import {defineType} from 'sanity'
import {f, required} from './helpers'

export const post = defineType({
  name: 'post',
  title: 'Artículo',
  type: 'document',
  icon: () => '📰',
  fields: [
    f('title', 'Título', 'string', 'Ejemplo: Cómo proteger la cadena de frío en el transporte', {validation: required}),
    f('slug', 'Dirección web', 'slug', 'Pulsa «Generate».', {options: {source: 'title', maxLength: 90}, validation: required}),
    f('publishedAt', 'Fecha de publicación', 'datetime', undefined, {initialValue: () => new Date().toISOString(), validation: required}),
    f('excerpt', 'Resumen', 'text', 'Una o dos frases. Aparece en la lista de artículos y en Google.', {rows: 3, validation: (r: any) => r.required().max(220)}),
    f('cover', 'Imagen de portada', 'image', 'Ideal 1200 × 630 píxeles.', {
      options: {hotspot: true},
      fields: [f('alt', 'Descripción de la imagen', 'string')],
    }),
    f('body', 'Contenido del artículo', 'array', 'Escribe como en Word: títulos, listas, negritas, enlaces e imágenes.', {
      of: [
        {
          type: 'block',
          styles: [
            {title: 'Texto normal', value: 'normal'},
            {title: 'Título', value: 'h2'},
            {title: 'Subtítulo', value: 'h3'},
            {title: 'Cita', value: 'blockquote'},
          ],
          lists: [
            {title: 'Viñetas', value: 'bullet'},
            {title: 'Numerada', value: 'number'},
          ],
        },
        {type: 'image', options: {hotspot: true}, fields: [f('alt', 'Descripción de la imagen', 'string')]},
      ],
    }),
    f('seo', 'Google (SEO)', 'seo'),
  ],
  orderings: [{title: 'Más recientes', name: 'dateDesc', by: [{field: 'publishedAt', direction: 'desc'}]}],
  preview: {select: {title: 'title', subtitle: 'publishedAt', media: 'cover'}},
})
