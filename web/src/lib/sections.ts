// Orden de las secciones del inicio. El cliente lo cambia en el panel («Página de inicio» → «0 · Orden de secciones»).
// Debe coincidir con homeSections en studio/schemaTypes/homePage.ts.
export const HOME_SECTIONS = ['producto', 'productos', 'videos', 'conoce', 'funciona', 'portafolio', 'plataforma', 'industrias', 'impacto', 'contacto'] as const
export type HomeSection = (typeof HOME_SECTIONS)[number]

/** Nombre de cada sección: el mismo en el panel (homeSections), en los puntos laterales y en el resto del sitio. */
export const HOME_SECTION_TITLES: Record<string, string> = {
  inicio: 'Inicio',
  producto: 'Productos en 3D',
  productos: 'Catálogo de productos',
  videos: 'Videos',
  conoce: 'Conoce SOSIMO',
  funciona: 'Funcionamiento y operación',
  portafolio: 'Portafolio integral',
  plataforma: 'Plataforma web y app',
  industrias: 'Sectores e industrias',
  impacto: 'Impacto estimado',
  contacto: 'Contacto',
}

/**
 * Devuelve las secciones en el orden elegido en el panel.
 * Las que el panel no menciona se agregan al final en el orden de fábrica (nunca se pierde una sección por olvido);
 * las marcadas como «Ocultar» no se muestran. Valores desconocidos o repetidos se ignoran.
 */
export function homeOrder(list?: { section?: string; hidden?: boolean }[]): HomeSection[] {
  const valid = new Set<string>(HOME_SECTIONS)
  const seen = new Set<string>()
  const out: HomeSection[] = []
  for (const it of list || []) {
    const k = it?.section
    if (!k || !valid.has(k) || seen.has(k)) continue
    seen.add(k)
    if (!it.hidden) out.push(k as HomeSection)
  }
  for (const k of HOME_SECTIONS) if (!seen.has(k)) out.push(k)
  return out
}
