// Modo de vista: claro (por defecto), oscuro, automático (claro de 7:00 a 19:00, oscuro de noche) o sistema.
// El primer cálculo se hace en <head> (Base.astro) para que no parpadee; aquí se maneja el selector y los cambios.
type Mode = 'light' | 'dark' | 'auto' | 'system'
const KEY = 'sosimo-theme'
const root = document.documentElement
const sysDark = matchMedia('(prefers-color-scheme: dark)')

const read = (): Mode => {
  let m: string | null = null
  try { m = localStorage.getItem(KEY) } catch {}
  return m === 'dark' || m === 'auto' || m === 'system' ? m : 'light'
}
const resolve = (m: Mode): 'light' | 'dark' => {
  if (m === 'dark') return 'dark'
  if (m === 'system') return sysDark.matches ? 'dark' : 'light'
  if (m === 'auto') {
    const h = new Date().getHours()
    return h >= 7 && h < 19 ? 'light' : 'dark'
  }
  return 'light'
}

function apply(m: Mode, animate = false) {
  const t = resolve(m)
  const changed = root.dataset.theme !== t
  if (animate && changed) {
    // Transición suave de colores solo al cambiar a mano (no al cargar)
    root.classList.add('theme-anim')
    setTimeout(() => root.classList.remove('theme-anim'), 500)
  }
  root.dataset.theme = t
  root.dataset.mode = m
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#060a13' : '#f4f8fc')
  document.querySelectorAll<HTMLButtonElement>('[data-theme-switch] [data-mode]').forEach((b) => {
    const on = b.dataset.mode === m
    b.setAttribute('aria-checked', String(on))
    b.tabIndex = on ? 0 : -1
  })
  if (changed) window.dispatchEvent(new CustomEvent('sosimo:theme', {detail: {theme: t, mode: m}}))
}

let mode = read()
apply(mode)

document.querySelectorAll<HTMLElement>('[data-theme-switch]').forEach((group) => {
  const btns = Array.from(group.querySelectorAll<HTMLButtonElement>('[data-mode]'))
  const choose = (m: Mode) => {
    mode = m
    try { localStorage.setItem(KEY, m) } catch {}
    apply(m, true)
  }
  btns.forEach((b, i) => {
    b.addEventListener('click', () => choose(b.dataset.mode as Mode))
    // Flechas del teclado entre opciones (patrón de grupo de radio)
    b.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
      e.preventDefault()
      const n = btns[(i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + btns.length) % btns.length]
      n.focus()
      choose(n.dataset.mode as Mode)
    })
  })
})

// Sistema: sigue al equipo en vivo. Automático: revisa cada minuto si ya amaneció o anocheció.
sysDark.addEventListener('change', () => mode === 'system' && apply(mode, true))
setInterval(() => mode === 'auto' && apply(mode, true), 60_000)
// Otra pestaña cambió el modo
addEventListener('storage', (e) => {
  if (e.key === KEY) { mode = read(); apply(mode) }
})
