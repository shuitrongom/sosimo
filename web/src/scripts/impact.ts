// Gráfica 3D de "Impacto estimado" (componente ImpactChart.astro).
// Cambia de cifra al pasar el mouse, al tocar o con el teclado; si nadie la toca, rota sola mientras se ve.
type Item = { value: number; suffix: string; label: string; how: string; dir: 'up' | 'down'; months: number }

document.querySelectorAll<HTMLElement>('[data-impact]').forEach((root) => {
  let items: Item[] = []
  try { items = JSON.parse(root.dataset.impact || '[]') } catch { }
  if (!items.length) return
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!
  const keys = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-imp-i]'))
  const bars = Array.from(root.querySelectorAll<HTMLElement>('.ib'))
  const stage = $('[data-imp-3d]')
  const tag = $('[data-imp-tag]')
  const big = $('[data-imp-big]')
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const N = bars.length
  let cur = -1
  let counter = 0

  // Serie de la tendencia. Baja: 2 periodos sin monitoreo y luego desciende hasta (100 − cifra).
  // Sube: crece desde 0 hasta la cifra. Ambas terminan exactamente en el valor del panel.
  const series = (it: Item) => {
    if (it.dir === 'down') {
      const end = Math.max(0, 100 - Math.min(it.value, 100))
      return bars.map((_, i) => (i < 2 ? 100 : 100 - (100 - end) * (1 - Math.pow(1 - (i - 1) / (N - 2), 2.2))))
    }
    return bars.map((_, i) => it.value * Math.pow(i / (N - 1), 1.55))
  }

  // Línea de tendencia sobre la punta de las barras (se redibuja al cambiar de cifra o de tamaño)
  const svg = root.querySelector<SVGSVGElement>('[data-imp-line]')
  const linePath = root.querySelector<SVGPathElement>('[data-imp-path]')
  const area = root.querySelector<SVGPathElement>('[data-imp-area]')
  const dot = root.querySelector<SVGCircleElement>('[data-imp-dot]')
  let last: number[] = []
  function drawLine(animate = false) {
    if (!svg || !linePath || !area || !dot || !last.length) return
    const W = svg.clientWidth
    const H = svg.clientHeight
    if (!W || !H) return
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
    const g = W * 0.016
    const w = (W - g * (N - 1)) / N
    const pts = last.map((v, n) => [n * (w + g) + w / 2, H - v * (H - 30)])
    // Curva suave (Catmull-Rom → Bézier)
    let d = `M${pts[0][0]} ${pts[0][1]}`
    for (let n = 0; n < pts.length - 1; n++) {
      const p0 = pts[Math.max(0, n - 1)], p1 = pts[n], p2 = pts[n + 1], p3 = pts[Math.min(pts.length - 1, n + 2)]
      d += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`
    }
    linePath.setAttribute('d', d)
    area.setAttribute('d', `${d} L${pts[pts.length - 1][0]} ${H} L${pts[0][0]} ${H} Z`)
    const end = pts[pts.length - 1]
    dot.setAttribute('cx', String(end[0]))
    dot.setAttribute('cy', String(end[1]))
    if (animate && !still) {
      svg.classList.remove('draw')
      void svg.getBoundingClientRect()
      svg.classList.add('draw')
    }
  }
  if (svg) new ResizeObserver(() => drawLine()).observe(svg)

  const fmt = (it: Item, v: number) => `${it.dir === 'down' ? '−' : '+'}${Math.round(v)}${it.suffix}`

  function show(i: number) {
    if (i === cur) return
    cur = i
    const it = items[i]
    keys.forEach((k, n) => {
      k.classList.toggle('on', n === i)
      k.setAttribute('aria-selected', String(n === i))
    })
    root.dataset.dir = it.dir
    $('[data-imp-kind]').textContent = it.dir === 'down' ? 'Tendencia a la baja' : 'Tendencia al alza'
    $('[data-imp-title]').textContent = it.label
    const how = $('[data-imp-how]')
    how.textContent = it.how
    how.hidden = !it.how
    $('[data-imp-a]').textContent = it.dir === 'down' ? 'Sin monitoreo' : 'Inversión inicial'
    $('[data-imp-from]').textContent = it.dir === 'down' ? 'Antes' : 'Mes 0'
    $('[data-imp-mid]').textContent = it.dir === 'down' ? 'Se activa SOSIMO®' : ''
    $('[data-imp-to]').textContent = it.months ? `Mes ${it.months}` : it.dir === 'down' ? 'Después' : 'Final'

    const vals = series(it)
    const max = Math.max(...vals, 1)
    bars.forEach((b, n) => {
      b.style.setProperty('--v', String(vals[n] / max))
      b.classList.toggle('pre', it.dir === 'down' && n < 2)
    })
    tag.textContent = fmt(it, it.value)
    last = vals.map((v) => v / max)
    drawLine(true)
    root.classList.remove('bump')
    void root.offsetWidth
    root.classList.add('bump')

    // Número grande: cuenta hasta la cifra
    const id = ++counter
    const t0 = performance.now()
    const dur = still ? 0 : 900
    const step = (t: number) => {
      if (id !== counter) return
      const p = dur ? Math.min(1, (t - t0) / dur) : 1
      big.textContent = fmt(it, it.value * (1 - Math.pow(1 - p, 3)))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  // Interacción: mouse encima, toque, clic o teclado
  let touched = false
  keys.forEach((k, n) => {
    k.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { touched = true; show(n) } })
    k.addEventListener('click', () => { touched = true; show(n) })
    k.addEventListener('focus', () => show(n))
    k.addEventListener('keydown', (e) => {
      if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
      e.preventDefault()
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1
      keys[(n + d + keys.length) % keys.length].focus()
    })
  })

  // Inclinación 3D siguiendo el mouse (solo con mouse fino)
  if (matchMedia('(pointer: fine)').matches && !still) {
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect()
      stage.style.setProperty('--tx', String(((e.clientX - r.left) / r.width - 0.5) * 2))
      stage.style.setProperty('--ty', String(((e.clientY - r.top) / r.height - 0.5) * 2))
    })
    stage.addEventListener('pointerleave', () => { stage.style.setProperty('--tx', '0'); stage.style.setProperty('--ty', '0') })
  }

  // Arranca al aparecer en pantalla; luego rota sola cada 6 s hasta que el usuario la toque
  let visible = false
  let started = false
  new IntersectionObserver(
    (es) => {
      visible = es[0].isIntersecting
      if (visible && !started) {
        started = true
        root.classList.add('imp-on')
        cur = -1
        show(0)
      }
    },
    { threshold: 0.3 },
  ).observe(root)
  if (!still && items.length > 1)
    setInterval(() => { if (visible && !touched && !document.hidden) show((cur + 1) % items.length) }, 6000)
})
