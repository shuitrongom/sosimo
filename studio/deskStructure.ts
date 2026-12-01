import type {StructureResolver} from 'sanity/structure'

export const singletonTypes = new Set(['siteSettings', 'homePage'])

// Menú principal del administrador, en palabras que entiende cualquier persona.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('¿Qué quieres editar?')
    .items([
      S.listItem()
        .title('🏠 Página de inicio (textos, cifras, secciones)')
        .id('homePage')
        .child(S.document().schemaType('homePage').documentId('homePage').title('Página de inicio')),
      S.divider(),
      S.documentTypeListItem('product').title('📦 Productos (fotos, modelo 3D, fichas)'),
      S.documentTypeListItem('industry').title('🏭 Industrias'),
      S.documentTypeListItem('video').title('🎬 Videos'),
      S.documentTypeListItem('faq').title('❓ Preguntas y respuestas (chatbot)'),
      S.documentTypeListItem('post').title('📰 Artículos del blog'),
      S.divider(),
      S.listItem()
        .title('⚙️ Datos del sitio, contacto y chatbot')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Datos del sitio')),
    ])
