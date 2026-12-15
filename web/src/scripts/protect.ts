// Protección del contenido: impide seleccionar, copiar, cortar, arrastrar imágenes, el menú del clic derecho,
// imprimir y los atajos de "ver código" / herramientas de desarrollo.
// Los campos del formulario siguen funcionando normal (escribir, pegar, seleccionar).
// Nota: ninguna protección en un navegador es absoluta; esto frena la copia casual y la mayoría de los intentos.
const editable = (t: EventTarget | null) =>
  t instanceof Element && !!t.closest('input, textarea, select, [contenteditable="true"], [data-allow-copy]')

const block = (e: Event) => {
  if (editable(e.target)) return
  e.preventDefault()
}

for (const ev of ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart']) document.addEventListener(ev, block, {capture: true})

// Si algo quedó seleccionado (por ejemplo con el teclado), se limpia
document.addEventListener('selectionchange', () => {
  const a = document.activeElement
  if (editable(a)) return
  const sel = document.getSelection()
  if (sel && !sel.isCollapsed) sel.removeAllRanges()
})

document.addEventListener(
  'keydown',
  (e) => {
    const k = e.key.toLowerCase()
    const mod = e.ctrlKey || e.metaKey
    const devtools = k === 'f12' || (mod && e.shiftKey && ['i', 'j', 'c', 'k'].includes(k)) || (e.metaKey && e.altKey && ['i', 'j', 'c', 'u'].includes(k))
    const viewSource = mod && k === 'u'
    const saveOrPrint = mod && (k === 's' || k === 'p')
    const copyKeys = mod && ['c', 'x', 'a'].includes(k) && !editable(e.target)
    if (devtools || viewSource || saveOrPrint || copyKeys) {
      e.preventDefault()
      e.stopPropagation()
    }
  },
  {capture: true},
)
