import { defineType } from 'sanity'
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list'
import { f, strings, required } from './helpers'

export const faq = defineType({
  name: 'faq',
  title: 'Pregunta y respuesta',
  type: 'document',
  icon: () => '❓',
  fields: [
    f('question', 'Pregunta', 'string', 'Escríbela como la haría un cliente. Ejemplo: ¿Qué mide el dispositivo?', { validation: required }),
    f('answer', 'Respuesta', 'text', 'Clara y breve (2 a 4 frases). El chatbot la mostrará tal cual.', { rows: 5, validation: required }),
    strings('keywords', 'Otras palabras con las que podrían preguntarlo (opcional)', 'Ayudan al chatbot a encontrar esta respuesta. Ejemplo: sensores, mide, funciones, capacidades. Una por renglón.'),
    f('active', 'Mostrar en el sitio y en el chatbot', 'boolean', 'Apágalo para ocultarla sin borrarla.', { initialValue: true }),
    orderRankField({ type: 'faq', newItemPosition: 'after' }),
    f('order', 'Orden (respaldo)', 'number', undefined, { initialValue: 10, hidden: true }),
  ],
  orderings: [orderRankOrdering],
  preview: { select: { title: 'question', subtitle: 'answer' } },
})
