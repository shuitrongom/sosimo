// Animaciones de la tanda v4: flujo "Funcionamiento", lecturas de ejemplo de industrias.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

// ── Funcionamiento: el paso activo avanza solo mientras se ve; al pasar el mouse se fija
document.querySelectorAll<HTMLElement>('[data-fx]').forEach((root) => {
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-fx-step]'))
  if (!steps.length) return
  let cur = 0
  let hold = false
  let visible = false
  const set = (n: number) => {
    cur = n
    steps.forEach((s, k) => s.classList.toggle('act', k === n))
    root.style.setProperty('--act', String(n))
  }
  steps.forEach((s, n) => {
    s.addEventListener('pointerenter', () => { hold = true; set(n) })
    s.addEventListener('pointerleave', () => { hold = false })
    s.addEventListener('focusin', () => set(n))
  })
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; root.classList.toggle('fx-on', visible) }, {threshold: 0.25}).observe(root)
  if (!still) setInterval(() => { if (visible && !hold && !document.hidden) set((cur + 1) % steps.length) }, 2600)
})

// ── Industrias: números de ejemplo que se mueven solos (solo el panel visible)
document.querySelectorAll<HTMLElement>('.tp-vis').forEach((fig) => {
  const nums = Array.from(fig.querySelectorAll<HTMLElement>('[data-hud-num]'))
  if (!nums.length || still) return
  const cfg = nums.map((el) => {
    let c: [number, number, number, string] = [0, 0, 0, '']
    try { c = JSON.parse(el.dataset.hudNum || '') } catch {}
    return {el, min: c[0], max: c[1], dec: c[2], suf: c[3], v: (c[0] + c[1]) / 2}
  })
  let on = false
  new IntersectionObserver((es) => (on = es[0].isIntersecting)).observe(fig)
  setInterval(() => {
    if (!on || document.hidden) return
    cfg.forEach((o) => {
      const step = (o.max - o.min) * 0.18
      o.v = Math.min(o.max, Math.max(o.min, o.v + (Math.random() - 0.5) * 2 * step))
      o.el.textContent = o.v.toFixed(o.dec) + o.suf
    })
  }, 1400)
})
