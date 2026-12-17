// Uso (en sitio/studio):  npx sanity exec seed/textos-dispositivo.mjs --with-user-token
// Actualiza SOLO 4 campos para incluir el Dispositivo CARGOVIU® y publica el enlace al Aviso de privacidad.
// No toca nada más (parche parcial) y también corrige el borrador si existe.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const { getCliClient } = createRequire(import.meta.url)('sanity/cli')
const c = getCliClient({ apiVersion: '2024-01-01' })
const out = []
const cambios = [
  ['faq-9', { answer: 'Nuestras soluciones incluyen el Dispositivo CARGOVIU® multisensor y el Catálogo de Soluciones de Localización (LBS, WiFi, Bluetooth y GPS): SOSIMO Sticker Plus, SOSIMO Sticker, SOSIMO KeyRing y SOSIMO Magnet. Puedes verlos con sus especificaciones en la sección de Productos.' }],
  ['faq-10', { answer: 'Depende del modelo. Sticker Plus: hasta 12 meses. Sticker: batería ecológica apta para avión (40 días de uso). Magnet y KeyRing: hasta 2 años. Para el Dispositivo CARGOVIU®, consulta con un asesor.' }],
  ['homePage', { productsText: 'Dispositivo multisensor CARGOVIU® y Catálogo de Soluciones de Localización (LBS, WiFi, Bluetooth y GPS): etiquetas adhesivas y rastreadores Bluetooth.' }],
]
try {
  const ss = await c.fetch('*[_type=="siteSettings" && !(_id in path("drafts.**"))][0]._id')
  if (ss) cambios.push([ss, { privacyUrl: '/aviso-de-privacidad' }])
  for (const [id, set] of cambios) {
    for (const docId of [id, `drafts.${id}`]) {
      const d = await c.getDocument(docId)
      if (d) { await c.patch(docId).set(set).commit(); out.push('OK ' + docId + ' ← ' + Object.keys(set).join(',')) }
    }
  }
} catch (e) { out.push('ERR ' + e.message) }
writeFileSync('c:/Users/Serch/Documents/sosimo/_textos.txt', out.join('\n') + '\nFIN\n')
