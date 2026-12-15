// Uso (en sitio/studio):  npx sanity exec seed/cambios-dic.mjs --with-user-token
// Cambios pedidos por el cliente (dic.):
//  · Orden de secciones del inicio (Productos 3D → Catálogo → Videos → …), editable en el panel
//  · Redes sociales: Instagram y LinkedIn
//  · Botones de la app (App Store, Google Play, web) y centro de ayuda
//  · "GPS" → "Localización basada en LBS, WiFi, Bluetooth y GPS" (el producto no es solo GPS)
//  · Texto "cómo lo logra" junto a cada cifra de impacto
// Solo llena lo que está vacío, salvo los textos de GPS que el cliente pidió cambiar.
// También corrige borradores abiertos para que al publicarlos no regrese el texto viejo.
import { createRequire } from 'node:module'
const { getCliClient } = createRequire(import.meta.url)('sanity/cli')
const c = getCliClient({ apiVersion: '2024-01-01' })
const key = () => Math.random().toString(36).slice(2, 10)

const LOC = 'LBS, WiFi, Bluetooth y GPS'
const order = ['producto', 'productos', 'videos', 'conoce', 'funciona', 'portafolio', 'plataforma', 'industrias', 'impacto', 'contacto']
const HOW = {
  temperatura: 'El sensor mide la temperatura durante todo el trayecto y envía una alerta inmediata cuando sale del rango configurado, para actuar antes de perder la carga.',
  robo: 'Alertas de apertura no autorizada (sensor de luz), desvío de ruta, geocercas y detección de jammer: el equipo avisa al momento y se puede reaccionar a tiempo.',
  roi: 'Menos merma y menos robos significan menos pérdidas: la inversión en monitoreo se recupera y genera retorno con el tiempo.',
}
const howFor = (label = '') => (/temperatura/i.test(label) ? HOW.temperatura : /robo/i.test(label) ? HOW.robo : /roi|retorno/i.test(label) ? HOW.roi : '')

async function both(id, fn) {
  for (const d of [id, `drafts.${id}`]) {
    const doc = await c.getDocument(d)
    if (doc) { await fn(doc, c.patch(d)); console.log('  ✔', d) }
  }
}

console.log('Inicio:')
await both('homePage', async (doc, p) => {
  if (!doc.sectionOrder?.length) p.set({ sectionOrder: order.map((section) => ({ _key: key(), _type: 'homeSection', section, hidden: false })) })
  p.setIfMissing({
    appsTitle: 'Descarga la app CargoVIU®',
    appsText: 'Puedes descargar la app para tu registro. Disponible para iPhone y Android, y también desde la plataforma web.',
    appStoreUrl: 'https://apps.apple.com/mx/app/cargoviu/id6775819069',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=cn.niceca.flutter.logistics',
    webAppUrl: 'https://cloud.cargoviu.com/cargoviu',
    helpUrl: 'https://help.cargoviu.com/',
    helpNote: 'Solicita tu código a tu asesor para poder entrar.',
  })
  // Textos de localización (pedido del cliente)
  if (/GPS/.test(doc.productsText || '')) p.set({ productsText: `Catálogo de Soluciones de Localización (${LOC}): etiquetas adhesivas y rastreadores Bluetooth.` })
  for (const cap of doc.capabilities || []) {
    if (/LBS, WiFi, Bluetooth y GPS opcional/.test(cap.text || ''))
      p.set({ [`capabilities[_key=="${cap._key}"].text`]: cap.text.replace(/Localización basada en LBS, WiFi, Bluetooth y GPS opcional/, `Localización basada en ${LOC}`) })
  }
  for (const ch of doc.heroChips || []) {
    if (/^GPS activo$/i.test(ch.value || '')) p.set({ [`heroChips[_key=="${ch._key}"].value`]: 'LBS · WiFi · BT · GPS' })
  }
  for (const st of doc.stats || []) {
    const h = howFor(st.label)
    if (!st.how && h) p.set({ [`stats[_key=="${st._key}"].how`]: h })
  }
  await p.commit()
})

console.log('Redes sociales:')
await both('siteSettings', async (doc, p) => {
  const have = (doc.social || []).map((x) => (x.url || '').toLowerCase())
  const add = []
  if (!have.some((u) => u.includes('instagram.com'))) add.push({ _key: key(), _type: 'socialLink', label: 'Instagram', url: 'https://www.instagram.com/sosimosm/' })
  if (!have.some((u) => u.includes('linkedin.com'))) add.push({ _key: key(), _type: 'socialLink', label: 'LinkedIn', url: 'https://www.linkedin.com/company/sosimo/' })
  if (add.length) await p.setIfMissing({ social: [] }).append('social', add).commit()
})

console.log('Preguntas del asistente:')
await both('faq-2', async (doc, p) => {
  if (/GPS opcional/.test(doc.answer || '')) await p.set({ answer: doc.answer.replace(/Ubicación \(LBS, WiFi, Bluetooth y GPS opcional\)/, `Localización basada en ${LOC}`) }).commit()
})
await both('faq-9', async (doc, p) => {
  if (/Soluciones GPS/.test(doc.answer || '')) await p.set({ answer: doc.answer.replace('Catálogo de Soluciones GPS', `Catálogo de Soluciones de Localización (${LOC})`) }).commit()
})

console.log('Productos y videos:')
await both('product-sosimo-sticker-plus', async (doc, p) => {
  if (/GPS/.test(doc.tagline || '')) p.set({ tagline: `Localizador adhesivo · ${LOC}` })
  for (const im of doc.images || []) {
    if (/localizador GPS adhesivo/i.test(im.alt || '')) p.set({ [`images[_key=="${im._key}"].alt`]: `SOSIMO Sticker Plus, localizador adhesivo (${LOC})` })
  }
  await p.commit()
})
await both('video-catalogo', async (doc, p) => {
  if (/soluciones GPS/i.test(doc.title || '')) await p.set({ title: 'Catálogo de soluciones de localización' }).commit()
})

// Revisión final: ¿queda "GPS" suelto en algún texto?
const docs = await c.fetch('*[!(_id in path("drafts.**")) && _type in ["homePage","siteSettings","faq","product","video","industry","post"]]')
const left = []
const walk = (v, id, path) => {
  if (typeof v === 'string') { if (/GPS/.test(v) && !v.includes(LOC) && !/LBS · WiFi · BT · GPS/.test(v)) left.push(`${id} · ${path}: ${v}`) }
  else if (Array.isArray(v)) v.forEach((x, i) => walk(x, id, `${path}[${i}]`))
  else if (v && typeof v === 'object') for (const k of Object.keys(v)) if (!k.startsWith('_')) walk(v[k], id, path ? `${path}.${k}` : k)
}
docs.forEach((d) => walk(d, d._id, ''))
console.log(left.length ? `Aún dicen GPS solo:\n  ${left.join('\n  ')}` : '✔ Ningún texto dice solo "GPS".')
