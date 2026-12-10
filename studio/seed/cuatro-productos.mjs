// Uso (en sitio/studio):  npx sanity exec seed/cuatro-productos.mjs --with-user-token
// Deja solo los 4 productos del Catálogo de Soluciones GPS del PDF y hace que
// cualquier producto se pueda borrar desde el panel sin error.
import { createRequire } from 'node:module'
// sanity/cli es CommonJS: se carga con require para que Node encuentre getCliClient
const { getCliClient } = createRequire(import.meta.url)('sanity/cli')
const c = getCliClient({ apiVersion: '2024-01-01' })

const featured = { _type: 'reference', _ref: 'product-sosimo-sticker-plus', _weak: true }
const tx = c.transaction()
tx.patch('homePage', (p) =>
    p.set({
        featuredProduct: featured,
        viewerLabel: 'Productos',
        viewerTitle: 'Conoce el catálogo. Gíralo con tu dedo.',
        viewerText: 'Arrastra para ver cada producto desde todos los ángulos y elige otro en la lista de abajo.',
        productsText: 'Catálogo de Soluciones GPS: etiquetas adhesivas y rastreadores Bluetooth.',
    }),
)
tx.patch('faq-9', (p) => p.set({ answer: 'Nuestro Catálogo de Soluciones GPS incluye SOSIMO Sticker Plus, SOSIMO Sticker, SOSIMO KeyRing y SOSIMO Magnet. Puedes verlos con sus especificaciones en la sección de Productos.' }))
tx.patch('faq-10', (p) => p.set({ answer: 'Depende del modelo. Sticker Plus: hasta 12 meses. Sticker: batería ecológica apta para avión (40 días de uso). Magnet y KeyRing: hasta 2 años.' }))
tx.patch('product-sosimo-sticker-plus', (p) => p.set({ order: 1 }))
tx.patch('product-sosimo-sticker', (p) => p.set({ order: 2 }))
tx.patch('product-sosimo-keyring', (p) => p.set({ order: 3 }))
tx.patch('product-sosimo-magnet', (p) => p.set({ order: 4 }))
await tx.commit()

// Si había un borrador del inicio con la referencia vieja, también se corrige
const draft = await c.getDocument('drafts.homePage')
if (draft) await c.patch('drafts.homePage').set({ featuredProduct: featured }).commit()

for (const id of ['drafts.product-dispositivo-iot', 'product-dispositivo-iot']) {
    await c.delete(id).catch((e) => console.log('Aviso al borrar', id, '-', e.message))
}
const list = await c.fetch('*[_type == "product" && !(_id in path("drafts.**"))] | order(order asc).name')
console.log(`✔ Listo. Productos en el panel: ${list.length}`)
console.log('  ' + list.join(' · '))
