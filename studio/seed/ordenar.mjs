// Uso (en sitio/studio):  npx sanity exec seed/ordenar.mjs --with-user-token
// Activa el orden por arrastre (⋮⋮) en Productos, Industrias, Videos y Preguntas.
// Solo AGREGA el campo «orderRank» respetando el orden actual (campo «order»). No cambia ningún otro dato.
// Si un documento ya tiene orderRank, no lo toca.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
const require = createRequire(import.meta.url)
const { getCliClient } = require('sanity/cli')
const { LexoRank } = require('lexorank')
const c = getCliClient({ apiVersion: '2024-01-01' })
const out = []
const log = (...a) => out.push(a.join(' '))

try {
  for (const type of ['product', 'industry', 'video', 'faq']) {
    const docs = await c.fetch(`*[_type == $type && !(_id in path("drafts.**"))] | order(order asc, _createdAt asc){_id, orderRank}`, { type })
    let rank = LexoRank.min().genNext().genNext()
    let n = 0
    for (const d of docs) {
      if (!d.orderRank) {
        await c.patch(d._id).set({ orderRank: rank.value }).commit()
        // Si hay un borrador abierto, también lo ponemos al día para que al publicarlo no se pierda el orden
        const dr = await c.getDocument(`drafts.${d._id}`)
        if (dr && !dr.orderRank) await c.patch(`drafts.${d._id}`).set({ orderRank: rank.value }).commit()
        n++
      }
      rank = rank.genNext().genNext()
    }
    log(type, `→ ${n} de ${docs.length} con orden nuevo`)
  }
} catch (e) { log('ERR', e.message) }
writeFileSync('c:/Users/Serch/Documents/sosimo/_ordenar.txt', out.join('\n') + '\nFIN\n')
