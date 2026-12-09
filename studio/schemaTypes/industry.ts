import { defineType } from 'sanity'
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
    f('order', 'Orden', 'number', 'El 1 aparece primero.', { initialValue: 10 }),
    f('seo', 'Google (SEO)', 'seo'),
  ],
  orderings: [{ title: 'Orden', name: 'orderAsc', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'headline' } },
})
