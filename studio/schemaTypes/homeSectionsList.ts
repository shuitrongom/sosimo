// Secciones del inicio que se pueden acomodar desde el panel (la portada siempre va primero).
// El sitio usa la misma lista en web/src/lib/sections.ts: si agregas una aquí, agrégala allá.
export const homeSections = [
  { title: 'Productos en 3D (visor)', value: 'producto' },
  { title: 'Catálogo de productos', value: 'productos' },
  { title: 'Videos', value: 'videos' },
  { title: 'Conoce SOSIMO (presentación)', value: 'conoce' },
  { title: 'Funcionamiento y operación', value: 'funciona' },
  { title: 'Portafolio integral', value: 'portafolio' },
  { title: 'Plataforma web y app', value: 'plataforma' },
  { title: 'Sectores e industrias', value: 'industrias' },
  { title: 'Impacto estimado (cifras)', value: 'impacto' },
  { title: 'Contacto', value: 'contacto' },
]

// Cómo se llama cada sección en el menú de arriba del sitio (para reconocerla)
export const menuName: Record<string, string> = {
  producto: 'Productos',
  productos: 'Productos',
  videos: 'Videos',
  funciona: 'Cómo funciona',
  plataforma: 'Plataforma',
  industrias: 'Industrias',
  contacto: 'Agenda una sesión',
}

export const sectionIcon: Record<string, string> = {
  producto: '🧊', productos: '📦', videos: '🎬', conoce: '👋', funciona: '⚙️',
  portafolio: '🗂️', plataforma: '🖥️', industrias: '🏭', impacto: '📈', contacto: '✉️',
}

/** Orden de fábrica (el mismo de homeSections). */
export const defaultOrder = homeSections.map((s) => s.value)
