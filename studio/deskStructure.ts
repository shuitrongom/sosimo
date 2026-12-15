import type { StructureResolver } from 'sanity/structure'
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list'

export const singletonTypes = new Set(['siteSettings', 'homePage'])

// Menú principal del administrador, en palabras que entiende cualquier persona.
// Productos, industrias, videos y preguntas se ordenan ARRASTRANDO (⋮⋮): el sitio respeta ese orden.
export const structure: StructureResolver = (S, context) =>
  S.list()
    .title('¿Qué quieres editar?')
    .items([
      S.listItem()
        .title('🏠 Página de inicio (textos, cifras, orden de secciones)')
        .id('homePage')
        .child(S.document().schemaType('homePage').documentId('homePage').title('Página de inicio')),
      S.divider(),
      orderableDocumentListDeskItem({ type: 'product', title: '📦 Productos · arrastra para ordenar', id: 'orderable-product', S, context }),
      orderableDocumentListDeskItem({ type: 'industry', title: '🏭 Industrias · arrastra para ordenar', id: 'orderable-industry', S, context }),
      orderableDocumentListDeskItem({ type: 'video', title: '🎬 Videos · arrastra para ordenar (el 1.º es el banner)', id: 'orderable-video', S, context }),
      orderableDocumentListDeskItem({ type: 'faq', title: '❓ Preguntas y respuestas (chatbot) · arrastra para ordenar', id: 'orderable-faq', S, context }),
      S.documentTypeListItem('post').title('📰 Artículos del blog'),
      S.divider(),
      S.listItem()
        .title('⚙️ Datos del sitio, contacto y chatbot')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Datos del sitio')),
    ])
