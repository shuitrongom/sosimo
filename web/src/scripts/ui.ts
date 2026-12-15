// Interacciones generales del sitio (sin dependencias).
const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s))
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))

/* Encabezado: se oscurece al bajar */
const header = $('#siteHeader')
const onScroll = () => header?.classList.toggle('solid', scrollY > 24)
onScroll()
addEventListener('scroll', onScroll, { passive: true })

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
  { threshold: 0.12 },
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
  { threshold: 0.6 },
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
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function embed(src: string): string {
  let m: RegExpMatchArray | null
  if ((m = src.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/)))
    return `<iframe src="https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen title="Video"></iframe>`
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
  modal.classList.toggle('vert', /shorts\//.test(src)) // YouTube Shorts: ventana vertical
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
    bg.play().catch(() => { })
  }
    ; ('requestIdleCallback' in window ? (window as any).requestIdleCallback(go) : setTimeout(go, 800))
}

/* Videos: banner que arranca solo y en silencio; el carrusel cambia el video en el mismo banner
   y «Ver con sonido» activa el audio ahí mismo, sin abrir ventana. */
$$('[data-cinema]').forEach((sec) => {
  const frame = $('[data-autoplay]', sec)
  if (!frame) return
  const soundBtn = $<HTMLButtonElement>('[data-cinema-sound]', sec)
  const soundLbl = $('[data-sound-label]', sec)
  const titleEl = $('[data-cinema-title]', sec)
  const descEl = $('[data-cinema-desc]', sec)
  let info = JSON.parse(frame.dataset.autoplay || '{}')
  let media: HTMLIFrameElement | HTMLVideoElement | null = null
  let sound = false

  // Órdenes al reproductor (API de YouTube / Vimeo por postMessage, o <video> directo)
  const post = (msg: object) => {
    if (media instanceof HTMLIFrameElement) media.contentWindow?.postMessage(JSON.stringify(msg), '*')
  }
  const yt = (func: string, args: unknown[] = []) => post({ event: 'command', func, args })
  const vm = (method: string, value?: unknown) => post({ method, value })
  const applySound = () => {
    if (media instanceof HTMLVideoElement) {
      media.muted = !sound
      if (sound) media.volume = 1
      media.play().catch(() => { })
    } else if (info.kind === 'youtube') {
      if (sound) { yt('unMute'); yt('setVolume', [100]); yt('playVideo') } else yt('mute')
    } else if (info.kind === 'vimeo') {
      if (sound) { vm('setVolume', 1); vm('setMuted', false); vm('play') } else vm('setMuted', true)
    }
    frame.classList.toggle('sound', sound)
    soundBtn?.setAttribute('aria-pressed', String(sound))
    if (soundLbl) soundLbl.textContent = sound ? 'Silenciar' : 'Ver con sonido'
  }

  const mount = () => {
    media?.remove()
    let el: HTMLIFrameElement | HTMLVideoElement
    if (info.kind === 'youtube') {
      const f = document.createElement('iframe')
      // youtube.com + referrer: YouTube bloquea los Shorts embebidos sin ellos; enablejsapi para el sonido
      f.src = `https://www.youtube.com/embed/${info.id}?autoplay=1&mute=1&loop=1&playlist=${info.id}&controls=0&rel=0&playsinline=1&cc_load_policy=0&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`
      f.allow = 'autoplay; encrypted-media; picture-in-picture'
      f.referrerPolicy = 'strict-origin-when-cross-origin'
      el = f
    } else if (info.kind === 'vimeo') {
      const f = document.createElement('iframe')
      f.src = `https://player.vimeo.com/video/${info.id}?autoplay=1&muted=1&loop=1&controls=0&title=0&byline=0&portrait=0`
      f.allow = 'autoplay; fullscreen'
      el = f
    } else {
      const v = document.createElement('video')
      Object.assign(v, { src: info.src, muted: true, loop: true, autoplay: true, playsInline: true })
      v.play().catch(() => { })
      el = v
    }
    el.title = 'Video'
    el.className = 'cinema-media'
    // Si el usuario ya activó el sonido, el video nuevo también suena cuando termina de cargar
    el.addEventListener('load', () => { if (sound) setTimeout(applySound, 400) })
    media = el
    frame.classList.remove('on')
    frame.classList.toggle('vert', !!info.vertical)
    frame.prepend(el)
    setTimeout(() => frame.classList.add('on'), 700)
  }

  const io2 = new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return
    o.disconnect()
    mount()
  }, { rootMargin: '200px' })
  io2.observe(frame)

  soundBtn?.addEventListener('click', () => {
    if (!media) mount()
    sound = !sound
    applySound()
  })

  // Carrusel 3D (coverflow): el video del centro es el que se reproduce en la pantalla de arriba
  const items = $$<HTMLElement>('[data-cinema-pick]', sec)
  const dots = $$('.vflow-dots i', sec)
  const n = items.length
  let active = 0
  // off = desplazamiento mientras se arrastra (en tarjetas, puede ser decimal)
  const layout = (off = 0) => {
    const half = n / 2
    items.forEach((it, i) => {
      // Posición relativa al centro, en círculo: con 3 videos quedan izquierda, centro y derecha
      let d: number
      if (n === 2) d = (i - active) + off
      else {
        d = (((i - active + off) % n) + n) % n
        if (d > half) d -= n
      }
      const ad = Math.abs(d)
      it.style.setProperty('--d', d.toFixed(3))
      it.style.setProperty('--ad', ad.toFixed(3))
      it.style.zIndex = String(Math.round(100 - ad * 10))
      // las tarjetas que dan la vuelta por atrás se desvanecen
      it.style.opacity = n > 2 ? String(Math.max(0, Math.min(1, (half + 0.05 - ad) * 2.2))) : ''
      const on = Math.round(ad * 100) === 0
      it.classList.toggle('on', on)
      it.classList.toggle('far', ad > 2.4)
      it.setAttribute('aria-current', String(on))
      it.tabIndex = ad > 2 ? -1 : 0
    })
    dots.forEach((x, i) => x.classList.toggle('on', i === active))
  }
  const pick = (i: number) => {
    active = (i + n) % n
    const t = items[active]
    const d = JSON.parse(t?.dataset.cinemaPick || '{}')
    layout()
    if (!d.info) return
    info = d.info
    if (titleEl) titleEl.textContent = d.title || ''
    if (descEl) { descEl.textContent = d.desc || ''; descEl.hidden = !d.desc }
    $$<HTMLImageElement>('.cinema-bg, .cinema-poster', frame).forEach((im) => {
      if (d.info.thumb) { im.src = d.info.thumb; im.hidden = false } else im.hidden = true
    })
    mount()
  }
  let swiped = false
  items.forEach((it, i) => it.addEventListener('click', () => {
    if (swiped) return
    if (i === active) frame.scrollIntoView({ behavior: reduceMotionPref() ? 'auto' : 'smooth', block: 'center' })
    else pick(i)
  }))
  $('[data-vflow-prev]', sec)?.addEventListener('click', () => pick(active - 1))
  $('[data-vflow-next]', sec)?.addEventListener('click', () => pick(active + 1))

  // Arrastrar con el mouse o el dedo: las tarjetas siguen al cursor y al soltar se acomoda la más cercana
  const track = $('.vflow-track', sec)
  $$<HTMLImageElement>('img', track || sec).forEach((im) => { im.draggable = false })
  let sx = 0, sy = 0, dx = 0, down = false, moving = false, pid = -1
  const cardW = () => (items[0]?.offsetWidth || 300) * 0.75
  const endDrag = () => {
    if (!down) return
    down = false
    track?.classList.remove('drag')
    if (pid >= 0 && track?.hasPointerCapture(pid)) track.releasePointerCapture(pid)
    if (!moving) return
    moving = false
    const off = dx / cardW()
    let steps = Math.round(-off)
    if (steps === 0 && Math.abs(dx) > 40) steps = dx < 0 ? 1 : -1 // un jalón rápido también cambia
    swiped = true // el arrastre no cuenta como clic
    setTimeout(() => { swiped = false }, 120)
    if (steps) pick(active + steps)
    else layout()
  }
  track?.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    // sin esto el navegador enfoca la tarjeta y desplaza la página para "mostrarla" (el carrusel brinca)
    if (e.pointerType === 'mouse') e.preventDefault()
    down = true; moving = false; dx = 0; sx = e.clientX; sy = e.clientY; pid = e.pointerId
  })
  track?.addEventListener('pointermove', (e) => {
    if (!down) return
    dx = e.clientX - sx
    if (!moving) {
      if (Math.abs(dx) < 6) return
      // en el celular, si el gesto es vertical se deja hacer scroll de la página
      if (Math.abs(e.clientY - sy) > Math.abs(dx)) { down = false; return }
      moving = true
      track.classList.add('drag')
      track.setPointerCapture(e.pointerId)
    }
    layout(dx / cardW())
  })
  track?.addEventListener('pointerup', endDrag)
  track?.addEventListener('pointercancel', endDrag)
  track?.addEventListener('lostpointercapture', endDrag)

  // Rueda / trackpad horizontal
  let wheelLock = 0
  track?.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 20) return
    e.preventDefault()
    const now = Date.now()
    if (now < wheelLock) return
    wheelLock = now + 450
    pick(active + (e.deltaX > 0 ? 1 : -1))
  }, { passive: false })
  track?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); pick(active + 1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); pick(active - 1) }
  })

  // Inclinación 3D de la pantalla siguiendo el cursor (solo mouse)
  const stage = $('.cinema-stage', sec)
  if (stage && matchMedia('(pointer: fine)').matches && !reduceMotionPref()) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      frame.style.setProperty('--rx', `${(-y * 3).toFixed(2)}deg`)
      frame.style.setProperty('--ry', `${(x * 4).toFixed(2)}deg`)
    })
    stage.addEventListener('pointerleave', () => { frame.style.setProperty('--rx', '0deg'); frame.style.setProperty('--ry', '0deg') })
  }
  layout()
})
function reduceMotionPref() { return matchMedia('(prefers-reduced-motion: reduce)').matches }

/* ═════════ Capa "wow" ═════════ */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const finePointer = matchMedia('(pointer: fine)').matches

/* Barra de progreso de lectura */
const prog = $('#prog')
if (prog) {
  const upd = () => {
    const h = document.documentElement.scrollHeight - innerHeight
    prog.style.transform = `scaleX(${h > 0 ? clamp(scrollY / h) : 0})`
  }
  upd()
  addEventListener('scroll', upd, { passive: true })
  addEventListener('resize', upd)
}

/* Luz que sigue al cursor */
const glow = $('#glow')
if (glow && finePointer && !reduceMotion) {
  let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, on = false
  addEventListener('pointermove', (e) => {
    tx = e.clientX
    ty = e.clientY
    if (!on) { on = true; document.body.classList.add('glow-on') }
  }, { passive: true })
  const tick = () => {
    gx += (tx - gx) * 0.12
    gy += (ty - gy) * 0.12
    glow.style.transform = `translate(${gx}px,${gy}px)`
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

/* Botones magnéticos */
if (finePointer && !reduceMotion) {
  $$('.btn.p, .btn.s, .nav-cta').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect()
      const x = (e.clientX - r.left - r.width / 2) * 0.22
      const y = (e.clientY - r.top - r.height / 2) * 0.3
      b.style.transform = `translate(${x}px,${y}px)`
    })
    b.addEventListener('pointerleave', () => (b.style.transform = ''))
  })

  /* Inclinación 3D de tarjetas */
  $$('.card, .stp, .pc').forEach((c) => {
    c.classList.add('tilt')
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      c.style.transform = `perspective(900px) rotateY(${px * 7}deg) rotateX(${-py * 7}deg) translateY(-6px)`
    })
    c.addEventListener('pointerleave', () => (c.style.transform = ''))
  })
}

/* Tarjeta de envío de la portada: lecturas que cambian */
const shipT = $$('[data-ship-temp]')
const shipH = $('[data-ship-hum]')
const shipE = $('[data-ship-eta]')
if (shipT.length && !reduceMotion) {
  let eta = 312
  setInterval(() => {
    const t = (4 + Math.random() * 0.6).toFixed(1) + ' °C'
    shipT.forEach((el) => (el.textContent = t))
    if (shipH) shipH.textContent = Math.round(63 + Math.random() * 4) + ' %'
    if (shipE) { eta = eta > 20 ? eta - 3 : 312; shipE.textContent = `${Math.floor(eta / 60)} h ${String(eta % 60).padStart(2, '0')} m` }
  }, 2400)
}

/* Tablero de la plataforma: aparece en 3D y sus datos se mueven */
$$('[data-dash-wrap]').forEach((wrap) => {
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { wrap.classList.add('in'); o.disconnect() } }), { threshold: 0.2 }).observe(wrap)
  if (reduceMotion) return

  // Lecturas: varían ±1.5 % alrededor del valor que puso el cliente
  const metrics = $$('[data-metric]', wrap).map((el) => {
    const m = (el.textContent || '').match(/-?\d+(?:\.\d+)?/)
    return m ? { el, base: parseFloat(m[0]), dec: (m[0].split('.')[1] || '').length, pre: el.textContent!.slice(0, m.index), suf: el.textContent!.slice(m.index! + m[0].length) } : null
  }).filter(Boolean) as { el: HTMLElement; base: number; dec: number; pre: string; suf: string }[]

  // Gráfica de temperatura en vivo
  const line = wrap.querySelector<SVGPolylineElement>('[data-chart-line]')
  const area = wrap.querySelector<SVGPolygonElement>('[data-chart-area]')
  const pts: number[] = Array.from({ length: 24 }, (_, i) => 50 + Math.sin(i / 2.4) * 16 + Math.random() * 8)
  const draw = () => {
    const s = pts.map((v, i) => `${(i / (pts.length - 1)) * 300},${100 - v}`).join(' ')
    line?.setAttribute('points', s)
    area?.setAttribute('points', `0,100 ${s} 300,100`)
  }
  draw()

  // Alertas que van llegando
  const feed = $('[data-alerts]', wrap)
  const ALERTS: [string, string, string, boolean][] = [
    // Tipos de alerta descritos en la presentación de SOSIMO® (sin datos de clientes reales)
    ['💡', 'Apertura no autorizada', 'Puerta o contenedor', true],
    ['📍', 'Geocerca', 'Entrada o salida de zona', false],
    ['🌡️', 'Temperatura fuera de umbral', 'Cadena de frío', true],
    ['🛡️', 'Jammer detectado', 'Inhibidor de señal activo', true],
    ['🧭', 'Desvío de ruta', 'Seguimiento en tiempo real', false],
    ['📈', 'Movimiento brusco', 'Acelerómetro de 3 ejes', true],
  ]
  let ai = 0
  const pushAlert = () => {
    if (!feed) return
    const [ic, t, sub, red] = ALERTS[ai++ % ALERTS.length]
    const d = document.createElement('div')
    d.className = 'alert' + (red ? ' r' : '')
    const i = document.createElement('i'); i.textContent = ic
    const tx = document.createElement('div'); tx.textContent = t
    const sm = document.createElement('small'); sm.textContent = `${sub} · ahora`
    tx.appendChild(sm); d.append(i, tx)
    feed.prepend(d)
    while (feed.children.length > 4) feed.lastElementChild?.remove()
  }
  for (let k = 0; k < 3; k++) pushAlert()

  let visible = false
  new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(wrap)
  setInterval(() => {
    if (!visible || document.hidden) return
    metrics.forEach((m) => {
      const v = m.base * (1 + (Math.random() - 0.5) * 0.03)
      const nv = m.pre + v.toFixed(m.dec) + m.suf
      m.el.classList.toggle('up', nv !== m.el.textContent)
      m.el.textContent = nv
    })
    pts.shift()
    pts.push(Math.max(15, Math.min(85, pts[pts.length - 1] + (Math.random() - 0.5) * 14)))
    draw()
  }, 1400)
  setInterval(() => visible && !document.hidden && pushAlert(), 3600)
})

// ───────── Inicio: el panel de información sigue al producto elegido en el visor 3D
document.addEventListener('v3:product', (e) => {
  const slug = (e as CustomEvent).detail?.slug
  const box = (e.target as HTMLElement).closest('.pv')?.querySelector('[data-pinfo]')
  if (!box || !slug) return
  box.querySelectorAll<HTMLElement>('[data-pinfo-item]').forEach((el) => (el.hidden = el.dataset.pinfoItem !== slug))
})

// ───────── Animaciones SVG de industrias: se pausan fuera de pantalla y con "reducir movimiento"
{
  const scenes = Array.from(document.querySelectorAll<SVGSVGElement>('svg.isc'))
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (scenes.length) {
    const io = new IntersectionObserver((es) =>
      es.forEach((x) => {
        const svg = x.target as SVGSVGElement
        if (x.isIntersecting && !still) svg.unpauseAnimations()
        else svg.pauseAnimations()
      }),
    )
    scenes.forEach((s) => { s.pauseAnimations(); io.observe(s) })
  }
}
