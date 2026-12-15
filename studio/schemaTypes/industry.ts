import { defineType } from 'sanity'
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list'
import { f, strings, required, iconOptions } from './helpers'

export const industry = defineType({
  name: 'industry',
  title: 'Industria',
  type: 'document',
  icon: () => '🏭',
  fields: [
    f('name', 'Nombre de la industria', 'string', 'Ejemplo: Alimentos perecederos', { validation: required }),
    f('slug', 'Dirección web', 'slug', 'Pulsa «Generate».', { options: { source: 'name', maxLength: 80 }, validation: required }),
    f('icon', 'Icono', 'string', undefined, { options: { list: iconOptions }, initialValue: '🏭' }),
    f('scene', 'Animación de la industria', 'string', 'La ilustración animada que acompaña a esta industria. «Automática» elige según el nombre.', {
      options: {
        list: [
          { title: 'Automática', value: 'auto' },
          { title: 'Cadena de frío farmacéutica', value: 'farma' },
          { title: 'Alimentos perecederos', value: 'alimentos' },
          { title: 'Manufactura / alto valor', value: 'altovalor' },
          { title: 'Operadores logísticos (almacén)', value: 'almacen' },
          { title: 'Retail / distribución', value: 'retail' },
          { title: 'Cruce fronterizo', value: 'frontera' },
        ],
      },
      initialValue: 'auto',
    }),
    f('image', 'Foto propia (opcional)', 'image', 'Si subes una foto, se muestra en lugar de la animación. Ideal: horizontal, 1600 × 1000 px.', {
      options: { hotspot: true },
      fields: [f('alt', 'Descripción de la foto', 'string', 'Para Google y personas con lector de pantalla.')],
    }),
    f('headline', 'Titular', 'string', 'La frase grande. Ejemplo: Menos merma, más control: visibilidad en tiempo real', { validation: required }),
    f('description', 'Descripción', 'text', undefined, { rows: 4 }),
    f('benefits', 'Beneficios', 'array', 'Lo que gana un cliente de esta industria.', { of: [{ type: 'benefit' }] }),
    strings('flowSteps', 'Flujo paso a paso (opcional)', 'Si quieres mostrar un proceso: Activar → Monitoreo → Alerta → Reporte. Un paso por renglón.'),
    f('highlight', 'Tarjeta destacada', 'object', 'La tarjeta grande con icono a un lado. Ejemplo: «Protección máxima de carga».', {
      fields: [
        f('icon', 'Icono', 'string', undefined, { options: { list: iconOptions }, initialValue: '🛡️' }),
        f('title', 'Título', 'string'),
        f('text', 'Texto', 'text', undefined, { rows: 2 }),
      ],
    }),
    f('stats', 'Cifras de esta industria (opcional)', 'array', 'Ejemplo: 95 % de reducción de excursiones de temperatura.', { of: [{ type: 'stat' }] }),
    orderRankField({ type: 'industry', newItemPosition: 'after' }),
    f('order', 'Orden (respaldo)', 'number', undefined, { initialValue: 10, hidden: true }),
    f('seo', 'Google (SEO)', 'seo'),
  ],
  orderings: [orderRankOrdering],
  preview: { select: { title: 'name', subtitle: 'headline' } },
})
