// Interacciones generales del sitio (sin dependencias).
const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s))
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))

/* Encabezado: se oscurece al bajar */
const header = $('#siteHeader')
const onScroll = () => header?.classList.toggle('solid', scrollY > 24)
onScroll()
addEventListener('scroll', onScroll, {passive: true})

/* Menú móvil */
const burger = $('[data-menu]')
const nav = $('#nav')
burger?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open')
  burger.setAttribute('aria-expanded', String(!!open))
  header?.classList.add('solid')
})
nav?.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a')) nav.classList.remove('open')
})

/* Aparición al hacer scroll */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in')
        io.unobserve(e.target)
      }
    }),
  {threshold: 0.12},
)
$$('.rv').forEach((el) => io.observe(el))

/* Cifras animadas */
const cio = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return
      cio.unobserve(e.target)
      const el = e.target as HTMLElement
      const t = Number(el.dataset.count || 0)
      const s = el.dataset.suffix || ''
      const t0 = performance.now()
      const step = (n: number) => {
        const k = clamp((n - t0) / 1700)
        el.textContent = Math.round(t * (1 - Math.pow(1 - k, 3))) + s
        if (k < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }),
  {threshold: 0.6},
)
$$('[data-count]').forEach((el) => cio.observe(el))

/* Efecto de luz que sigue al mouse en tarjetas */
document.addEventListener('pointermove', (e) => {
  const c = (e.target as HTMLElement).closest?.('.card') as HTMLElement | null
  if (!c) return
  const r = c.getBoundingClientRect()
  c.style.setProperty('--mx', e.clientX - r.left + 'px')
  c.style.setProperty('--my', e.clientY - r.top + 'px')
})

/* Pestañas (industrias) */
$$('[data-tabs]').forEach((box) => {
  const btns = $$('[data-tab]', box)
  const panels = $$('[data-panel]', box)
  btns.forEach((b) =>
    b.addEventListener('click', () => {
      btns.forEach((x) => {
        const on = x === b
        x.classList.toggle('on', on)
        x.setAttribute('aria-selected', String(on))
      })
      panels.forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.tab))
    }),
  )
})

/* Filtros de productos */
$$('[data-filters]').forEach((box) => {
  const grid = $('[data-pgrid]')
  $$('button', box).forEach((b) =>
    b.addEventListener('click', () => {
      $$('button', box).forEach((x) => x.classList.toggle('on', x === b))
      const c = b.dataset.cat
      $$('[data-cat]', grid || document).forEach((card) => (card.hidden = c !== 'all' && card.dataset.cat !== c))
    }),
  )
})

/* Galería de fotos de producto */
$$('[data-gallery]').forEach((g) => {
  const main = $<HTMLImageElement>('[data-main]', g)
  $$('[data-thumb]', g).forEach((t) =>
    t.addEventListener('click', () => {
      if (main) {
        main.src = t.dataset.full || main.src
        main.alt = t.dataset.alt || ''
      }
      $$('[data-thumb]', g).forEach((x) => x.classList.toggle('on', x === t))
    }),
  )
})

/* Reproductor de video en ventana */
const modal = $('#modal')
const mv = $('#mv')
const mt = $('#mt')
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]!)

function embed(src: string): string {
  let m: RegExpMatchArray | null
  if ((m = src.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/)))
    return `<iframe src="https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Video"></iframe>`
  if ((m = src.match(/vimeo\.com\/(?:video\/)?(\d+)/)))
    return `<iframe src="https://player.vimeo.com/video/${m[1]}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen title="Video"></iframe>`
  if (/^https:\/\//i.test(src)) return `<video src="${esc(src)}" controls autoplay playsinline></video>`
  return ''
}

function openVideo(src: string, title: string) {
  if (!modal || !mv || !mt) return
  mt.textContent = title
  const html = src ? embed(src) : ''
  mv.innerHTML = html || '<div class="soon"><b>Video próximamente</b>Este video todavía no se ha cargado.</div>'
  modal.classList.add('open')
  $<HTMLButtonElement>('.mx', modal)?.focus()
}
function closeVideo() {
  modal?.classList.remove('open')
  if (mv) mv.innerHTML = ''
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-video-src]')
  if (b) openVideo(b.dataset.videoSrc || '', b.dataset.videoTitle || 'Video')
})
$('.mx', modal || document)?.addEventListener('click', closeVideo)
modal?.addEventListener('click', (e) => {
  if (e.target === modal) closeVideo()
})
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeVideo()
})

/* Video de fondo en portada (se carga cuando el navegador está libre) */
const bg = $<HTMLVideoElement>('#bgvid')
if (bg?.dataset.src && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const go = () => {
    bg.src = bg.dataset.src!
    bg.play().catch(() => {})
  }
  ;('requestIdleCallback' in window ? (window as any).requestIdleCallback(go) : setTimeout(go, 800))
}
