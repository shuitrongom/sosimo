// Chatbot de preguntas y respuestas. Funciona sin servidor y sin costo por uso:
// busca la pregunta más parecida entre las que el cliente cargó en el panel.
type Faq = { q: string; a: string; k: string[] }
type Data = { name: string; welcome: string; fallback: string; wa: string; avatar: string; faqs: Faq[] }

const raw = document.getElementById('chat-data')?.textContent
const panel = document.querySelector<HTMLElement>('[data-chat]')

if (raw && panel) {
  const data: Data = JSON.parse(raw)
  const fab = document.querySelector<HTMLButtonElement>('[data-chat-open]')!
  const box = panel.querySelector<HTMLElement>('[data-chat-msgs]')!
  const quick = panel.querySelector<HTMLElement>('[data-chat-quick]')!
  const form = panel.querySelector<HTMLFormElement>('[data-chat-form]')!
  const input = form.querySelector<HTMLInputElement>('input')!
  let started = false

  // ── Búsqueda de la mejor respuesta ──────────────────────────────
  const STOP = new Set('de la el los las un una unos unas y o a en con por para que es son se su sus al del lo le les mi me tu te como cual cuales cuanto cuanta hay tiene tienen puede pueden ser esta este esto estos estas muy mas ya si no hola buenas buenos dias tardes noches quiero quisiera necesito saber sobre donde cuando quien'.split(' '))
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
  const stem = (w: string) => (w.length > 4 && w.endsWith('es') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w)
  const tokens = (s: string) => norm(s).split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem)

  const index = data.faqs.map((f) => ({
    f,
    q: new Set(tokens(f.q)),
    k: new Set(f.k.flatMap((x) => tokens(x))),
    a: new Set(tokens(f.a)),
  }))

  function search(text: string) {
    const t = tokens(text)
    if (!t.length) return []
    return index
      .map((e) => {
        let s = 0
        for (const w of t) {
          if (e.k.has(w)) s += 3
          if (e.q.has(w)) s += 2.5
          if (e.a.has(w)) s += 0.6
        }
        return { f: e.f, score: s / Math.sqrt(t.length) }
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
  }

  // ── Interfaz ────────────────────────────────────────────────────
  const add = (text: string, who: 'bot' | 'me', cls = '') => {
    const d = document.createElement('div')
    d.className = `msg ${who} ${cls}`.trim()
    d.textContent = text // textContent: nunca interpreta HTML
    let node: HTMLElement = d
    if (who === 'bot' && data.avatar) {
      // La mascota aparece junto a cada respuesta del asistente
      node = document.createElement('div')
      node.className = 'msg-row'
      const a = document.createElement('img')
      a.src = data.avatar
      a.alt = ''
      a.onerror = () => a.remove()
      node.append(a, d)
    }
    box.appendChild(node)
    box.scrollTop = box.scrollHeight
    return node
  }
  const action = (label: string, href: string, extra = '') => {
    const a = document.createElement('a')
    a.className = 'chat-act ' + extra
    a.textContent = label
    a.href = href
    a.target = '_blank'
    a.rel = 'noopener'
    a.style.alignSelf = 'flex-start'
    box.appendChild(a)
    box.scrollTop = box.scrollHeight
  }
  const waHref = (q: string) => (data.wa ? data.wa + (data.wa.includes('?') ? '&' : '?') + 'text=' + encodeURIComponent('Hola, tengo una pregunta: ' + q) : '')

  function setQuick(items: Faq[]) {
    quick.replaceChildren()
    items.forEach((f) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = f.q
      b.addEventListener('click', () => ask(f.q, f))
      quick.appendChild(b)
    })
  }

  function ask(text: string, direct?: Faq) {
    add(text, 'me')
    const typing = add('Escribiendo…', 'bot', 'typing')
    setTimeout(() => {
      typing.remove()
      const res = direct ? [{ f: direct, score: 99 }] : search(text)
      if (res.length && res[0].score >= 2) {
        add(res[0].f.a, 'bot')
        const rel = res.slice(1, 4).map((r) => r.f).filter((f) => f !== res[0].f)
        setQuick(rel.length ? rel : data.faqs.slice(0, 4))
      } else {
        add(data.fallback, 'bot')
        const w = waHref(text)
        if (w) action('Hablar con un asesor por WhatsApp', w, 'wa')
        action('Ir al formulario de contacto', '/#contacto')
        setQuick(res.slice(0, 3).map((r) => r.f).concat(res.length ? [] : data.faqs.slice(0, 4)).slice(0, 4))
      }
    }, 450)
  }

  // Saludo animado de la mascota: brinca, saluda y escribe su mensaje letra por letra.
  // Aparece a los 2.5 s, una vez por visita, y se va solo a los 14 s.
  const hi = document.querySelector<HTMLElement>('[data-chat-hi]')
  const typeEl = hi?.querySelector<HTMLElement>('[data-chat-type]')
  const fullText = hi?.querySelector<HTMLElement>('[data-chat-open-text]')?.textContent || ''
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const hideHi = () => { if (hi) { hi.classList.remove('in'); setTimeout(() => (hi.hidden = true), 350) } }
  const typeOut = () => {
    if (!typeEl) return
    if (reduce) { typeEl.textContent = fullText; return }
    let i = 0
    typeEl.textContent = ''
    const step = () => {
      typeEl.textContent = fullText.slice(0, ++i)
      if (i < fullText.length) setTimeout(step, fullText[i - 1] === ',' ? 220 : 38)
      else hi?.classList.add('done')
    }
    step()
  }
  const greet = () => {
    if (started || !hi) return
    fab.classList.add('hello')
    setTimeout(() => fab.classList.remove('hello'), 2600)
    hi.hidden = false
    requestAnimationFrame(() => hi.classList.add('in'))
    setTimeout(typeOut, 450)
    setTimeout(hideHi, 14000)
  }
  if (hi) {
    if (!sessionStorage.getItem('sosimo-hi')) {
      sessionStorage.setItem('sosimo-hi', '1')
      setTimeout(greet, 2500)
    }
    hi.addEventListener('click', (e) => {
      hideHi()
      if (!(e.target as HTMLElement).closest('[data-chat-hi-close]')) open()
    })
  }
  // De vez en cuando la mascota da un saltito para recordar que está ahí
  if (!reduce) setInterval(() => {
    if (panel!.classList.contains('open') || document.hidden) return
    fab.classList.add('hop')
    setTimeout(() => fab.classList.remove('hop'), 1200)
  }, 9000)
  // Cualquier botón con data-chat-launch (por ejemplo en el pie de página) abre el asistente
  document.querySelectorAll('[data-chat-launch]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); open() }))

  function open() {
    hideHi()
    panel!.classList.add('open')
    fab.setAttribute('aria-expanded', 'true')
    fab.querySelector('.badge')?.remove()
    if (!started) {
      started = true
      add(data.welcome, 'bot')
      setQuick(data.faqs.slice(0, 5))
    }
    input.focus()
  }
  const close = () => {
    panel!.classList.remove('open')
    fab.setAttribute('aria-expanded', 'false')
  }

  fab.addEventListener('click', () => (panel!.classList.contains('open') ? close() : open()))
  panel.querySelector('[data-chat-close]')?.addEventListener('click', close)
  addEventListener('keydown', (e) => e.key === 'Escape' && close())
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const v = input.value.trim()
    if (!v) return
    input.value = ''
    ask(v)
  })
}
