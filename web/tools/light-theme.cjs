// Genera src/styles/light.css: la versión clara de todos los colores fijos de las hojas de estilo.
// Uso (en sitio/web):  npm run theme:light   → vuelve a generarlo después de cambiar colores en el CSS.
// Los ajustes finos hechos a mano van en src/styles/light-base.css (ese archivo no se toca aquí).
//
// Cómo funciona: lee global.css, wow.css, v2.css y v3.css; por cada declaración con colores fijos
// crea la misma regla bajo :root[data-theme='light'] con el color convertido a su equivalente claro.
// Las zonas marcadas con la clase .dk (pantallas: portada 3D, tablero, videos, gráficas) se quedan oscuras.
const fs = require('fs')
const path = require('path')
const DIR = path.join(__dirname, '..', 'src', 'styles')
const FILES = ['global.css', 'wow.css', 'v2.css', 'v3.css']
const OUT = path.join(DIR, 'light.css')

// ── Colores ──
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
function parseColor(t) {
  let m
  if ((m = t.match(/^#([0-9a-f]{3,8})$/i))) {
    let h = m[1]
    if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('')
    const n = parseInt(h.slice(0, 6), 16)
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 }
  }
  if ((m = t.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i))) {
    let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])
    return { r: +m[1], g: +m[2], b: +m[3], a }
  }
  return null
}
function toHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
    h /= 6
  }
  return { h, s, l }
}
function fromHsl({ h, s, l }) {
  const f = (p, q, t) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  if (!s) return { r: l * 255, g: l * 255, b: l * 255 }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q
  return { r: f(p, q, h + 1 / 3) * 255, g: f(p, q, h) * 255, b: f(p, q, h - 1 / 3) * 255 }
}
const fmt = ({ r, g, b }, a) => {
  const R = Math.round(r), G = Math.round(g), B = Math.round(b)
  if (a >= 0.999) return '#' + [R, G, B].map((x) => clamp(x, 0, 255).toString(16).padStart(2, '0')).join('')
  return `rgba(${R}, ${G}, ${B}, ${+a.toFixed(3)})`
}

/** Convierte un color al modo claro según para qué se usa (texto, fondo, borde o sombra). */
function lighten(c, role, ctx) {
  const hsl = toHsl(c)
  const { h, s, l } = hsl
  const a = c.a
  const neutral = s < 0.3 || l < 0.12
  if (role === 'shadow') {
    if (l < 0.2) return fmt({ r: 15, g: 23, b: 42 }, clamp(a * 0.35, 0, 0.18)) // sombras negras → suaves
    if (l > 0.85 && neutral) return fmt({ r: 255, g: 255, b: 255 }, a) // brillos blancos se quedan
    return null // brillos de color de marca se quedan
  }
  if (role === 'text') {
    if (ctx.keepWhite && l > 0.85) return null // texto blanco sobre botón de color
    if (l > 0.85 && neutral) return fmt({ r: 11, g: 19, b: 36 }, a) // blanco → tinta
    if (neutral) return fmt(fromHsl({ h, s: Math.min(s, 0.25), l: clamp(1 - l, 0.28, 0.5) }), a) // grises
    if (l > 0.5) return fmt(fromHsl({ h, s, l: 0.4 }), a) // azules claros → más profundos para leerse
    return null
  }
  // fondos y bordes
  if (l > 0.85 && neutral) {
    // velos blancos translúcidos → velos de tinta
    if (a < 1) return fmt({ r: 15, g: 23, b: 42 }, clamp(a * (role === 'border' ? 1.3 : 1.1), 0, 0.5))
    return null // blanco sólido se queda (tarjetas blancas, etc.)
  }
  if (l < 0.3 && (neutral || s < 0.75)) {
    // superficies oscuras → superficies claras con el mismo tono
    const nl = clamp(1 - l * 0.55, 0.9, 0.985)
    return fmt(fromHsl({ h, s: Math.min(s, 0.45), l: nl }), a)
  }
  if (neutral && l >= 0.3 && l <= 0.85) return fmt(fromHsl({ h, s: Math.min(s, 0.3), l: clamp(l + 0.25, 0.6, 0.85) }), a)
  return null // colores de marca se quedan
}

const COLOR_RE = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi
const roleOf = (prop) => {
  if (/^(color|fill|stroke|caret-color|-webkit-text-fill-color|text-decoration-color|outline-color)$/.test(prop)) return 'text'
  if (/shadow/.test(prop)) return 'shadow'
  if (/border|outline/.test(prop)) return 'border'
  if (/^(background|background-color|background-image|--)/.test(prop)) return 'bg'
  return null
}

function convertValue(prop, value, ctx) {
  const role = roleOf(prop)
  if (!role) return null
  if (/-webkit-text-fill-color/.test(prop) && /transparent/.test(value)) return null
  let changed = false
  const out = value.replace(COLOR_RE, (tok) => {
    const c = parseColor(tok)
    if (!c) return tok
    const n = lighten(c, role, ctx)
    if (n && n.toLowerCase() !== tok.toLowerCase()) { changed = true; return n }
    return tok
  })
  return changed ? out : null
}

// ── Lector de CSS sencillo (reglas, @media, @supports; omite @keyframes, @property, @font-face) ──
function stripComments(s) { return s.replace(/\/\*[\s\S]*?\*\//g, '') }
function parseBlocks(s) {
  const items = []
  let i = 0
  while (i < s.length) {
    const open = s.indexOf('{', i)
    if (open < 0) break
    const prelude = s.slice(i, open).trim()
    let depth = 1, j = open + 1
    while (j < s.length && depth) { if (s[j] === '{') depth++; else if (s[j] === '}') depth--; j++ }
    const body = s.slice(open + 1, j - 1)
    items.push({ prelude, body })
    i = j
  }
  return items
}
const isDark = (sel) => /(^|[\s>+~,(])\.dk\b/.test(sel)
// Selector claro: antepone el modo y excluye lo que esté dentro de una zona .dk
function lightSel(sel) {
  return sel
    .split(/,(?![^(]*\))/)
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      if (/^(html|:root)\b/.test(x)) return null // variables se definen a mano en light-base.css
      if (/^body\b/.test(x) && !/^body\s/.test(x)) return `:root[data-theme='light'] ${x}`
      const [base, ...pseudo] = x.split(/(?=::)/)
      return `:root[data-theme='light'] ${base}:not(.dk, .dk *)${pseudo.join('')}`
    })
    .filter(Boolean)
    .join(',\n')
}
function processRules(css, depthIndent = '') {
  let out = ''
  for (const { prelude, body } of parseBlocks(css)) {
    if (/^@(keyframes|-webkit-keyframes|property|font-face|import|charset)/i.test(prelude)) continue
    if (/^@(media|supports|layer|container)/i.test(prelude)) {
      const inner = processRules(body, depthIndent + '  ')
      if (inner.trim()) out += `${depthIndent}${prelude} {\n${inner}${depthIndent}}\n`
      continue
    }
    if (prelude.startsWith('@')) continue
    if (isDark(prelude)) continue
    const decls = body.split(/;(?![^(]*\))/).map((d) => d.trim()).filter(Boolean)
    const map = decls.map((d) => { const k = d.indexOf(':'); return [d.slice(0, k).trim().toLowerCase(), d.slice(k + 1).trim()] })
    // Texto blanco que va sobre un fondo de color de marca (botones, chips) se queda blanco
    const bg = map.filter(([p]) => /^background/.test(p)).map(([, v]) => v).join(' ')
    // (los fondos de marca translúcidos, rgba(...), no cuentan: sobre claro el texto debe ser oscuro)
    const keepWhite = /var\(--(blue|violet|green|red)\)|#0ea5e9|#8b5cf6|#2563eb|#22c55e|#25d366|#f87171|#ef4444|#7c3aed|#6366f1|#1d4ed8|#0284c7/i.test(bg)
    const conv = []
    for (const [p, v] of map) {
      if (!p || p.startsWith('--')) continue
      const n = convertValue(p, v, { keepWhite })
      if (n) conv.push(`${p}: ${n.replace(/\s*!important/, '')}${/!important/.test(v) ? ' !important' : ''}`)
    }
    const sel = lightSel(prelude)
    if (conv.length && sel) out += `${depthIndent}${sel.split('\n').join('\n' + depthIndent)} {\n${conv.map((c) => `${depthIndent}  ${c};`).join('\n')}\n${depthIndent}}\n`
  }
  return out
}

let out = `/* ───────── GENERADO por tools/light-theme.cjs: no editar a mano ─────────\n   Ajustes manuales del modo claro: src/styles/light-base.css */\n\n`
for (const f of FILES) {
  const css = stripComments(fs.readFileSync(path.join(DIR, f), 'utf8'))
  out += `/* ── ${f} ── */\n` + processRules(css) + '\n'
}
fs.writeFileSync(OUT, out)
console.log('light.css generado:', (out.match(/\{/g) || []).length, 'reglas')
