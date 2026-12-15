import { defineType } from 'sanity'
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list'
import { f, strings, required } from './helpers'

const G = (group: string, extra: Record<string, any> = {}) => ({ group, ...extra })

// Valida que el archivo 3D sea .glb y no sea demasiado pesado (un modelo pesado hace lenta la página).
const validateModel = async (value: any, ctx: any) => {
  const ref = value?.asset?._ref
  if (!ref) return true
  const client = ctx.getClient({ apiVersion: '2025-01-01' })
  const asset = await client.fetch('*[_id == $id][0]{size, extension, originalFilename}', { id: ref })
  if (!asset) return true
  if (asset.extension && String(asset.extension).toLowerCase() !== 'glb') {
    return 'El archivo debe ser formato .glb (no .obj, .fbx ni .stl). Pídele a quien hizo el modelo que lo exporte como GLB.'
  }
  const mb = asset.size / 1048576
  if (mb > 10) return `El modelo pesa ${mb.toFixed(1)} MB y el máximo es 10 MB. Pide una versión optimizada (ideal: menos de 5 MB).`
  return true
}

export const product = defineType({
  name: 'product',
  title: 'Producto',
  type: 'document',
  icon: () => '📦',
  groups: [
    { name: 'basic', title: '1 · Datos principales', default: true },
    { name: 'media', title: '2 · Fotos y modelo 3D' },
    { name: 'specs', title: '3 · Especificaciones' },
    { name: 'seo', title: 'Google (SEO)' },
  ],
  fields: [
    f('name', 'Nombre del producto', 'string', 'Ejemplo: SOSIMO Sticker Plus', G('basic', { validation: required })),
    f('slug', 'Dirección web', 'slug', 'Pulsa «Generate» y se crea sola a partir del nombre. Será: sosimosm.com/productos/nombre', G('basic', { options: { source: 'name', maxLength: 80 }, validation: required })),
    f('category', 'Tipo de producto', 'string', 'Sirve para agrupar en la tienda y para la forma 3D de muestra mientras no subas el modelo real.', G('basic', {
      initialValue: 'tracker',
      validation: required,
      options: {
        list: [
          { title: 'Dispositivo multisensor', value: 'tracker' },
          { title: 'Etiqueta adhesiva', value: 'sticker' },
          { title: 'Magnético', value: 'magnet' },
          { title: 'Personal y mascotas', value: 'keyring' },
        ],
      },
    })),
    f('tagline', 'Frase corta', 'string', 'Una línea que resume el producto. Ejemplo: Localizador GPS adhesivo', G('basic')),
    f('description', 'Descripción', 'text', 'Explica para qué sirve y cómo se usa. Puedes separar párrafos con una línea en blanco.', G('basic', { rows: 6 })),
    strings('highlights', 'Puntos destacados', 'Frases cortas con lo mejor del producto. Una por renglón.', G('basic')),
    f('recommendedUse', 'Uso recomendado', 'string', 'Ejemplo: Gestión logística • Cadena de suministro • Paquetes', G('basic')),
    f('featured', 'Mostrar en la página de inicio', 'boolean', 'Apágalo si no quieres que aparezca en el inicio (seguirá en la sección de productos).', G('basic', { initialValue: true })),
    // El orden se cambia arrastrando en la lista «Productos» (el campo numérico queda oculto como respaldo).
    orderRankField({ type: 'product', newItemPosition: 'after' }),
    f('order', 'Orden (respaldo)', 'number', undefined, G('basic', { initialValue: 10, hidden: true })),

    f('images', 'Fotos del producto', 'array', 'La primera es la principal. Fondo claro o transparente se ve mejor. Mínimo 1200 px de ancho.', {
      ...G('media'),
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [f('alt', 'Descripción de la foto (para Google y accesibilidad)', 'string', 'Ejemplo: Dispositivo CARGOVIU visto de frente', { validation: required })],
        },
      ],
    }),
    f('model3d', 'Modelo 3D (.glb)', 'file', 'Sube aquí el archivo 3D del producto. Debe ser formato .glb y pesar menos de 10 MB (ideal menos de 5 MB). Si no subes nada, se muestra una forma 3D de muestra.', {
      ...G('media'),
      options: { accept: '.glb,model/gltf-binary' },
      validation: (r: any) => r.custom(validateModel),
    }),
    f('previewShape', 'Forma 3D de muestra (mientras no subas el modelo real)', 'string', 'Se usa solo si «Modelo 3D (.glb)» está vacío. Es una representación ilustrativa.', {
      ...G('media'),
      options: {
        list: [
          { title: 'Dispositivo multisensor (CARGOVIU)', value: 'tracker' },
          { title: 'Etiqueta adhesiva (Sticker Plus)', value: 'sticker' },
          { title: 'Etiqueta ultra flexible con QR (Sticker)', value: 'stickerflex' },
          { title: 'Rueda magnética (Magnet)', value: 'magnet' },
          { title: 'Llavero (KeyRing)', value: 'keyring' },
        ],
      },
    }),
    f('modelRotationY', 'Ajuste: girar el modelo de frente (grados)', 'number', 'Solo si al subir el modelo se ve de lado o al revés. Prueba 90, 180 o -90. Normalmente 0.', { ...G('media'), initialValue: 0, options: {} }),
    f('modelRotationX', 'Ajuste: inclinar el modelo (grados)', 'number', 'Solo si el modelo se ve acostado. Prueba -90 o 90. Normalmente 0.', { ...G('media'), initialValue: 0 }),
    f('hotspots', 'Puntos de información sobre el 3D', 'array', 'Puntos brillantes que explican cada sensor al pulsar «Sensores». Opcional.', { ...G('media'), of: [{ type: 'hotspot' }] }),

    f('specs', 'Especificaciones técnicas', 'array', 'Datos como dimensiones, batería, alcance…', { ...G('specs'), of: [{ type: 'spec' }] }),
    f('datasheet', 'Ficha técnica en PDF (opcional)', 'file', 'Los visitantes podrán descargarla.', { ...G('specs'), options: { accept: 'application/pdf' } }),

    f('seo', 'Google (SEO)', 'seo', undefined, G('seo')),
  ],
  orderings: [orderRankOrdering],
  preview: { select: { title: 'name', subtitle: 'tagline', media: 'images.0' } },
})
