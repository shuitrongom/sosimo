// Convierte el contenido de los artículos (Portable Text de Sanity) a HTML seguro.
const esc = (s: string) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]!)

const safeHref = (h: string) => (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(h || '') ? h : '#')

function spans(block: any): string {
  const defs: Record<string, any> = {}
  ;(block.markDefs || []).forEach((d: any) => (defs[d._key] = d))
  return (block.children || [])
    .map((c: any) => {
      let t = esc(c.text).replace(/\n/g, '<br>')
      ;(c.marks || []).forEach((m: string) => {
        if (m === 'strong') t = `<strong>${t}</strong>`
        else if (m === 'em') t = `<em>${t}</em>`
        else if (m === 'code') t = `<code>${t}</code>`
        else if (defs[m]?._type === 'link') t = `<a href="${esc(safeHref(defs[m].href))}" rel="noopener">${t}</a>`
      })
      return t
    })
    .join('')
}

export function portableToHtml(blocks: any[] = [], imageUrl: (src: any) => string): string {
  let html = ''
  let list: 'ul' | 'ol' | null = null
  const close = () => {
    if (list) html += `</${list}>`
    list = null
  }
  for (const b of blocks || []) {
    if (b._type === 'image') {
      close()
      const u = imageUrl(b)
      if (u) html += `<figure><img src="${esc(u)}" alt="${esc(b.alt || '')}" loading="lazy" decoding="async"></figure>`
      continue
    }
    if (b._type !== 'block') continue
    if (b.listItem) {
      const want = b.listItem === 'number' ? 'ol' : 'ul'
      if (list !== want) {
        close()
        html += `<${want}>`
        list = want
      }
      html += `<li>${spans(b)}</li>`
      continue
    }
    close()
    const tag = ({h2: 'h2', h3: 'h3', h4: 'h4', blockquote: 'blockquote'} as any)[b.style] || 'p'
    html += `<${tag}>${spans(b)}</${tag}>`
  }
  close()
  return html
}
