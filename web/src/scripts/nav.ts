// Navegación fluida: menú con la sección activa, puntos de sección en la portada,
// botón "Volver"/"Inicio"/"Subir" flotante y efecto de luz que sigue al cursor en tarjetas.
const NAMES: Record<string, string> = {
  inicio: 'Inicio',
  videos: 'Video',
  conoce: 'Quiénes somos',
  producto: 'Productos en 3D',
  funciona: 'Cómo funciona',
  portafolio: 'Servicios',
  plataforma: 'Plataforma',
  productos: 'Catálogo',
  industrias: 'Industrias',
  'mas-videos': 'Más videos',
  impacto: 'Impacto',
  contacto: 'Contacto',
}
// Qué enlace del menú se ilumina en cada sección de la portada
const MENU: Record<string, string> = { inicio: 'inicio', videos: 'videos', 'mas-videos': 'videos', producto: 'productos', productos: 'productos', plataforma: 'plataforma', funciona: 'funciona', industrias: 'industrias' }

const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav]'))
const setMenu = (k: string) => navLinks.forEach((a) => a.classList.toggle('active', a.dataset.nav === k))

const path = location.pathname.replace(/\/+$/, '') || '/'
if (path !== '/') {
  const first = path.split('/')[1]
  setMenu(first === 'industrias' ? 'industrias' : first)
}

// ── Portada: puntos de sección + menú activo ─────────────────────
const dots = document.querySelector<HTMLElement>('[data-sdots]')
if (path === '/') {
  const secs = Object.keys(NAMES)
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => !!el)
  const btns = new Map<string, HTMLAnchorElement>()
  if (dots) {
    secs.forEach((s) => {
      const a = document.createElement('a')
      a.href = '#' + s.id
      a.setAttribute('aria-label', NAMES[s.id])
      const lb = document.createElement('span')
      lb.textContent = NAMES[s.id]
      a.appendChild(lb)
      dots.appendChild(a)
      btns.set(s.id, a)
    })
  }
  let current = ''
  const onScroll = () => {
    const mid = innerHeight * 0.4
    let id = secs[0]?.id || ''
    for (const s of secs) if (s.getBoundingClientRect().top <= mid) id = s.id
    if (id === current) return
    current = id
    btns.forEach((a, k) => a.classList.toggle('on', k === id))
    setMenu(MENU[id] || '')
    dots?.classList.toggle('show', id !== 'inicio')
  }
  addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}

// ── Dock flotante ────────────────────────────────────────────────
const dock = document.querySelector<HTMLElement>('[data-dock]')
if (dock) {
  const tick = () => dock.classList.toggle('show', scrollY > innerHeight * 0.6 || dock.classList.contains('inner'))
  addEventListener('scroll', tick, { passive: true })
  tick()
  dock.querySelector('[data-top]')?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }))
  dock.querySelector('[data-dock-home]')?.addEventListener('click', (e) => {
    if (path === '/') { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }
  })
  // "Volver" regresa a donde estaba la persona si venía de este mismo sitio
  const back = dock.querySelector<HTMLAnchorElement>('[data-back]')
  back?.addEventListener('click', (e) => {
    try {
      const ref = document.referrer ? new URL(document.referrer) : null
      if (ref && ref.origin === location.origin && history.length > 1) { e.preventDefault(); history.back() }
    } catch { /* se usa el enlace normal */ }
  })
}

// ── Luz que sigue al cursor en tarjetas ──────────────────────────
if (matchMedia('(pointer: fine)').matches) {
  document.addEventListener('pointermove', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('.card, .stp, .pc, .si, .dcard, .vcard, .ct')
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }, { passive: true })
}
