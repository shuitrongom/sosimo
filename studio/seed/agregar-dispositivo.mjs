// Uso (en sitio/studio):  npx sanity exec seed/agregar-dispositivo.mjs --with-user-token
// Agrega el Dispositivo CARGOVIU® (multisensor) como PRIMER producto y como producto principal del visor 3D.
// Solo crea el producto si no existe (no sobrescribe lo que el cliente ya edite) y no toca los otros 4.
// Datos tomados del PDF del cliente (págs. 3, 4 y 6) y de la etiqueta del equipo (modelo y certificaciones).
import { createRequire } from 'node:module'
import { createReadStream, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
const require = createRequire(import.meta.url)
const { getCliClient } = require('sanity/cli')
const { LexoRank } = require('lexorank')
const c = getCliClient({ apiVersion: '2024-01-01' })
const out = []
const log = (...a) => out.push(a.join(' '))
const ID = 'product-dispositivo-iot'
try {
  const exists = await c.getDocument(ID)
  if (exists) {
    log('El producto ya existe; no se sobrescribe.')
  } else {
    const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'img', 'dispositivo-iot.jpg')
    const asset = await c.assets.upload('image', createReadStream(file), { filename: 'dispositivo-cargoviu.jpg' })
    // Orden: antes del primero que ya existe
    const first = await c.fetch('*[_type == "product" && !(_id in path("drafts.**")) && defined(orderRank)] | order(orderRank asc)[0].orderRank')
    const rank = first ? LexoRank.parse(first).genPrev().value : LexoRank.min().genNext().value
    const spec = (k, label, value) => ({ _key: k, _type: 'spec', label, value })
    await c.create({
      _id: ID,
      _type: 'product',
      name: 'Dispositivo CARGOVIU®',
      slug: { _type: 'slug', current: 'dispositivo-iot' },
      category: 'tracker',
      previewShape: 'tracker',
      tagline: 'Hardware multisensor',
      description:
        'Dispositivo de posicionamiento inteligente especialmente diseñado para la gestión del transporte de activos y carga.\n\nBrinda reportes y alertas configurables en nuestra plataforma de acuerdo con la necesidad de cada cliente.',
      highlights: [
        'Ubicación basada en LBS, WiFi, Bluetooth y GPS opcional',
        'Detección de luminosidad, jammer, temperatura, humedad e impacto',
        'Alertas y seguimiento en tiempo real con tiempos configurables',
      ],
      recommendedUse: 'Gestión del transporte de activos y carga',
      featured: true,
      order: 0,
      orderRank: rank,
      images: [{ _type: 'image', _key: 'img1', asset: { _type: 'reference', _ref: asset._id }, alt: 'Dispositivo CARGOVIU® multisensor' }],
      specs: [
        spec('d1', 'Modelo', 'GL100-LA V2.3'),
        spec('d2', 'Ubicación', 'Localización basada en LBS, WiFi, Bluetooth y GPS opcional. Alertas de desvíos de rutas y seguimiento en tiempo real con tiempos configurables'),
        spec('d3', 'Luminosidad', 'Detección de luminosidad para apertura no autorizada de puerta o contenedor. Monitoreo activo de seguridad del compartimiento'),
        spec('d4', 'Jammer', 'Alertamiento inmediato cuando existe presencia de un jammer o inhibidor de señal activo durante el viaje'),
        spec('d5', 'Temperatura', 'Rango de medición de -18 °C a +50 °C. Monitoreo continuo de cadena de frío y alertas automáticas por umbrales predefinidos'),
        spec('d6', 'Humedad', 'Medición porcentual (0 - 100%). Monitoreo ambiental y seguimiento de cumplimiento normativo en carga crítica'),
        spec('d7', 'Impacto', 'Detección de movimientos bruscos anómalos con acelerómetro de 3 ejes. Monitoreo de calidad y evidencias en la manipulación'),
        spec('d8', 'Certificaciones', 'FCC, CE, RoHS'),
      ],
    })
    log('Producto creado:', ID, 'orderRank', rank)
  }

  // Producto principal del visor 3D del inicio (referencia débil para poder borrarlo desde el panel)
  const featured = { _type: 'reference', _ref: ID, _weak: true }
  await c.patch('homePage').set({ featuredProduct: featured }).commit()
  const draft = await c.getDocument('drafts.homePage')
  if (draft) await c.patch('drafts.homePage').set({ featuredProduct: featured }).commit()
  log('Producto principal del inicio → Dispositivo CARGOVIU®')

  const list = await c.fetch('*[_type == "product" && !(_id in path("drafts.**"))] | order(orderRank asc).name')
  log('Productos en el panel:', list.join(' · '))
} catch (e) { log('ERR', e.message) }
writeFileSync('c:/Users/Serch/Documents/sosimo/_disp.txt', out.join('\n') + '\nFIN\n')
