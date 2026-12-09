import { createClient } from '@sanity/client'
import imageUrlBuilder from '@sanity/image-url'

// El Project ID no es secreto (se ve en el navegador). Se puede cambiar con la variable PUBLIC_SANITY_PROJECT_ID.
const envId = import.meta.env.PUBLIC_SANITY_PROJECT_ID
const projectId = envId && !envId.startsWith('REEMPLAZA') ? envId : '1iy9lon0'
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production'

export const client = createClient({
  projectId,
  dataset,
  apiVersion: '2025-01-01',
  useCdn: false,
  perspective: 'published',
})

const builder = imageUrlBuilder({ projectId, dataset })

/** URL optimizada de una imagen de Sanity (formato moderno, calidad 80). */
export function img(source: any, w = 1200, h?: number): string {
  if (!source?.asset) return ''
  let b = builder.image(source).width(w).auto('format').quality(80)
  if (h) b = b.height(h).fit('crop')
  return b.url()
}

// Cada consulta se hace una sola vez por compilación aunque varias páginas la pidan.
const memo = <T>(fn: () => Promise<T>) => {
  let p: Promise<T> | undefined
  return () => (p ??= fn())
}

const mediaSrc = (field: string) => `select(${field}.sourceType == "file" => ${field}.file.asset->url, ${field}.url)`

export const getSettings = memo<any>(() => client.fetch(`*[_id == "siteSettings"][0]`))

export const getHome = memo<any>(() =>
  client.fetch(`*[_id == "homePage"][0]{
    ...,
    "heroBgVideo": heroBackgroundVideo.asset->url,
    "heroVideoSrc": ${mediaSrc('heroVideo')},
    "featuredId": featuredProduct._ref
  }`),
)

export const getProducts = memo<any[]>(() =>
  client.fetch(`*[_type == "product" && defined(slug.current)] | order(order asc, name asc){
    ...,
    "slug": slug.current,
    "modelUrl": model3d.asset->url,
    "datasheetUrl": datasheet.asset->url
  }`),
)

export const getIndustries = memo<any[]>(() =>
  client.fetch(`*[_type == "industry" && defined(slug.current)] | order(order asc, name asc){ ..., "slug": slug.current }`),
)

export const getVideos = memo<any[]>(() =>
  client.fetch(`*[_type == "video"] | order(order asc){ ..., "src": ${mediaSrc('source')} }`),
)

export const getFaqs = memo<any[]>(() =>
  client.fetch(`*[_type == "faq" && active != false] | order(order asc){ _id, question, answer, keywords }`),
)

export const getPosts = memo<any[]>(() =>
  client.fetch(`*[_type == "post" && defined(slug.current)] | order(publishedAt desc){ ..., "slug": slug.current }`),
)

/** Enlace de WhatsApp con mensaje prellenado. */
export const waLink = (number: string | undefined, text = '') =>
  number ? `https://wa.me/${String(number).replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}` : ''

/** Texto plano a párrafos seguros. */
export const paragraphs = (t?: string) => (t || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
