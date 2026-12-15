// Modal de producto (ProductModal.astro): pestañas "Vista 3D" y "Fotos" (carrusel 3D con zoom).
type Photo = {full: string; th: string; alt: string}
type P = {slug: string; name: string; tagline: string; photos: Photo[]}

const pm = document.getElementById('pm') as HTMLElement | null
if (pm) {
  let data: P[] = []
  try { data = JSON.parse(pm.dataset.pm || '[]') } catch {}
  const q = <T extends Element = HTMLElement>(s: string) => pm.querySelector<T>(s)!
  const viewer = q('[data-viewer]')
  const ring = q('[data-pm-ring]')
  const stage = q('[data-pm-stage]')
  const thumbs = q('[data-pm-thumbs]')
  const tabs = Array.from(pm.querySelectorAll<HTMLButtonElement>('[data-pm-tab]'))
  const panes = Array.from(pm.querySelectorAll<HTMLElement>('[data-pm-pane]'))
  let cur: P | undefined
  let idx = 0
  let lastFocus: HTMLElement | null = null

  const setProduct = (slug: string) => {
    cur = data.find((p) => p.slug === slug) || data[0]
    if (!cur) return
    q('[data-pm-name]').textContent = cur.name
    q('[data-pm-tag]').textContent = cur.tagline
    const fotos = tabs.find((t) => t.dataset.pmTab === 'fotos')!
    fotos.hidden = !cur.photos.length
    buildPhotos()
  }

  function buildPhotos() {
    ring.innerHTML = ''
    thumbs.innerHTML = ''
    if (!cur) return
    cur.photos.forEach((ph, n) => {
      const f = document.createElement('figure')
      f.className = 'pm-f'
      f.innerHTML = `<img src="${ph.full}" alt="" draggable="false" />`
      f.querySelector('img')!.alt = ph.alt
      f.addEventListener('click', () => (n === idx ? f.classList.toggle('zoom') : go(n)))
      f.addEventListener('pointermove', (e) => {
        if (!f.classList.contains('zoom')) return
        const r = f.getBoundingClientRect()
        f.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`)
        f.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`)
      })
      ring.appendChild(f)
      const b = document.createElement('button')
      b.type = 'button'
      b.setAttribute('aria-label', `Foto ${n + 1}`)
      b.innerHTML = `<img src="${ph.th}" alt="" />`
      b.addEventListener('click', () => go(n))
      thumbs.appendChild(b)
    })
    go(Math.min(idx, Math.max(0, cur.photos.length - 1)), true)
  }

  function go(n: number, instant = false) {
    if (!cur || !cur.photos.length) return
    const L = cur.photos.length
    idx = (n + L) % L
    const figs = Array.from(ring.children) as HTMLElement[]
    figs.forEach((f, k) => {
      let o = k - idx
      if (o > L / 2) o -= L
      if (o < -L / 2) o += L
      const a = Math.abs(o)
      f.classList.toggle('on', o === 0)
      if (o !== 0) f.classList.remove('zoom')
      f.style.transition = instant ? 'none' : ''
      f.style.zIndex = String(10 - a)
      f.style.opacity = a > 2 ? '0' : String(1 - a * 0.28)
      f.style.transform = `translateX(${o * 58}%) translateZ(${-a * 180}px) rotateY(${o * -38}deg) scale(${o === 0 ? 1 : 0.86})`
    })
    Array.from(thumbs.children).forEach((b, k) => b.classList.toggle('on', k === idx))
    q('[data-pm-alt]').textContent = cur.photos[idx].alt !== cur.name ? cur.photos[idx].alt : ''
    const multi = L > 1
    q('[data-pm-prev]').hidden = !multi
    q('[data-pm-next]').hidden = !multi
  }

  const showTab = (t: string) => {
    if (t === 'fotos' && !cur?.photos.length) t = '3d'
    tabs.forEach((b) => {
      b.classList.toggle('on', b.dataset.pmTab === t)
      b.setAttribute('aria-selected', String(b.dataset.pmTab === t))
    })
    panes.forEach((p) => (p.hidden = p.dataset.pmPane !== t))
    if (t === 'fotos') stage.focus({preventScroll: true})
  }

  const open = (o: {slug?: string; tab?: string; i?: number}) => {
    lastFocus = document.activeElement as HTMLElement
    const slug = o.slug || data[0]?.slug || ''
    const n = Math.max(0, data.findIndex((p) => p.slug === slug))
    idx = o.i || 0
    setProduct(slug)
    // El visor 3D del modal: si ya arrancó se cambia con su selector; si no, arranca en ese producto
    if (viewer.dataset.ready) (viewer.querySelectorAll<HTMLButtonElement>('[data-pick]')[n])?.click()
    else viewer.dataset.start = String(n)
    pm.hidden = false
    document.documentElement.classList.add('pm-lock')
    requestAnimationFrame(() => pm.classList.add('open'))
    showTab(o.tab || '3d')
    q<HTMLButtonElement>('.pm-x').focus({preventScroll: true})
  }

  const close = () => {
    pm.classList.remove('open')
    document.documentElement.classList.remove('pm-lock')
    setTimeout(() => { if (!pm.classList.contains('open')) pm.hidden = true }, 350)
    lastFocus?.focus?.({preventScroll: true})
  }

  // Abrir desde cualquier botón con data-pm-open
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-pm-open]')
    if (!b) return
    e.preventDefault()
    let o = {}
    try { o = JSON.parse(b.dataset.pmOpen || '{}') } catch {}
    open(o)
  })
  pm.querySelectorAll('[data-pm-close]').forEach((b) => b.addEventListener('click', close))
  tabs.forEach((b) => b.addEventListener('click', () => showTab(b.dataset.pmTab || '3d')))
  q('[data-pm-prev]').addEventListener('click', () => go(idx - 1))
  q('[data-pm-next]').addEventListener('click', () => go(idx + 1))
  pm.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close()
    if (!q('[data-pm-pane="fotos"]').hidden) {
      if (e.key === 'ArrowLeft') go(idx - 1)
      if (e.key === 'ArrowRight') go(idx + 1)
    }
  })
  // Deslizar para cambiar de foto
  let sx = 0
  let moved = false
  stage.addEventListener('pointerdown', (e) => { sx = e.clientX; moved = false })
  stage.addEventListener('pointerup', (e) => {
    const dx = e.clientX - sx
    if (Math.abs(dx) > 40) { moved = true; go(idx + (dx < 0 ? 1 : -1)) }
  })
  stage.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); moved = false } }, true)

  // Si se elige otro producto dentro del visor del modal, se actualizan nombre y fotos
  viewer.addEventListener('v3:product', (e) => {
    viewer.dataset.ready = '1'
    const slug = (e as CustomEvent).detail?.slug
    if (slug && slug !== cur?.slug) { idx = 0; setProduct(slug) }
  })
}
