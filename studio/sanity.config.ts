import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { esESLocale } from '@sanity/locale-es-es'
import { schemaTypes } from './schemaTypes'
import { structure, singletonTypes } from './deskStructure'
import { projectId, dataset } from './project'

export default defineConfig({
  name: 'sosimo',
  title: 'SOSIMO® · Administrador del sitio',
  projectId,
  dataset,

  plugins: [
    structureTool({ structure, title: 'Contenido' }),
    // Todo el panel en español (botones, menús, mensajes).
    esESLocale(),
    // La herramienta "Vision" es solo para desarrolladores: no se muestra al cliente.
    ...(process.env.NODE_ENV === 'development' ? [visionTool()] : []),
  ],

  schema: {
    types: schemaTypes,
    // Los documentos únicos (inicio y datos del sitio) no se pueden crear de nuevo ni duplicar.
    templates: (templates) => templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },

  document: {
    actions: (prev, { schemaType }) =>
      singletonTypes.has(schemaType)
        ? prev.filter(({ action }) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : prev,
  },
})
