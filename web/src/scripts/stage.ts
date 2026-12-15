// Escenario 3D de productos: giro libre, flotación, encuadre automático para cualquier
// tamaño de producto y selector para cambiar entre TODOS los productos en la misma pantalla.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { PRESETS } from './viewer'

export type Item = {
  name: string
  slug: string
  tagline?: string
  model?: string
  preset?: string
  rotx?: number
  roty?: number
  hotspots?: { label: string; detail?: string; x: number; y: number; side?: string }[]
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const PMAX = Math.PI / 2
const TARGET = 2 // todo producto se normaliza a este tamaño máximo
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2)

function dispose(o: THREE.Object3D) {
  o.traverse((n: any) => {
    n.geometry?.dispose?.()
      ; (Array.isArray(n.material) ? n.material : [n.material]).forEach((m: any) => { m?.map?.dispose?.(); m?.dispose?.() })
  })
}

let loader: GLTFLoader | null = null
async function loadModel(url: string) {
  if (!loader) {
    loader = new GLTFLoader()
    const draco = new DRACOLoader()
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/')
    loader.setDRACOLoader(draco)
  }
  return (await loader.loadAsync(url)).scene
}

export async function initStage(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!
  const items: Item[] = JSON.parse(root.dataset.items || '[]')
  if (!items.length) return
  let index = clamp(Number(root.dataset.start || 0), 0, items.length - 1)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15

  let visible = true
  new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(root)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  const key = new THREE.SpotLight(0xffffff, 120, 30, 0.5, 0.6, 1.6)
  key.position.set(3, 5, 6)
  scene.add(key, key.target)
  // Luces de contorno de color: separan el producto del fondo y le dan relieve
  const rim = new THREE.PointLight(0x22d3ee, 150, 22); rim.position.set(-4, 1.2, -2.5); scene.add(rim)
  const rim2 = new THREE.PointLight(0xa78bfa, 120, 22); rim2.position.set(4, -0.5, -2.5); scene.add(rim2)
  const under = new THREE.PointLight(0x38bdf8, 40, 12); under.position.set(0, -2.5, 2); scene.add(under)

  // Sombra luminosa bajo el producto (sin disco ni caja: el producto flota libre)
  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 256
  const gk = glowC.getContext('2d')!
  const grd = gk.createRadialGradient(128, 128, 0, 128, 128, 128)
  grd.addColorStop(0, 'rgba(56,189,248,.9)'); grd.addColorStop(0.4, 'rgba(14,165,233,.3)'); grd.addColorStop(1, 'rgba(14,165,233,0)')
  gk.fillStyle = grd; gk.fillRect(0, 0, 256, 256)
  const glowT = new THREE.CanvasTexture(glowC)
  const glowM = new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), glowM)
  glow.rotation.x = -Math.PI / 2
  scene.add(glow)
  const rings = [1.15, 1.5].map((r, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.005, 8, 160), new THREE.MeshBasicMaterial({ color: i ? 0x8b5cf6 : 0x38bdf8, transparent: true, opacity: i ? 0.35 : 0.7 }))
    m.rotation.x = Math.PI / 2
    scene.add(m)
    return m
  })
  // Partículas suaves alrededor
  const pts = new Float32Array(240 * 3)
  for (let i = 0; i < 240; i++) {
    const r = 1.6 + Math.random() * 1.6, a = Math.random() * Math.PI * 2
    pts.set([Math.cos(a) * r, (Math.random() - 0.5) * 3, Math.sin(a) * r], i * 3)
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pts, 3))
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.018, transparent: true, opacity: 0.55, depthWrite: false }))
  scene.add(dust)

  const device = new THREE.Group() // giro del usuario
  const holder = new THREE.Group() // flotación y animación de cambio
  holder.add(device)
  scene.add(holder)

  // Elementos de la interfaz
  const nameEl = root.querySelector<HTMLElement>('[data-vname]')
  const tagEl = root.querySelector<HTMLElement>('[data-vtag]')
  const linkEl = root.querySelector<HTMLAnchorElement>('[data-vlink]')
  const capEl = root.querySelector<HTMLElement>('[data-vcap]')
  const loadEl = root.querySelector<HTMLElement>('[data-vload]')
  const layer = root.querySelector<HTMLElement>('[data-hslayer]')!
  const hint = root.querySelector<HTMLElement>('[data-hint]')
  const degEl = root.querySelector<HTMLElement>('[data-deg]')
  const sensBtn = root.querySelector<HTMLButtonElement>('[data-sensors]')
  const btns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-v]'))
  const railBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-pick]'))

  let yaw = 0, pitch = 0, basePitch = 0, vel = 0, vp = 0
  let goalYaw: number | null = null, goalPitch: number | null = null
  let dragging = false, lastX = 0, lastY = 0, lastT = 0
  let auto = !reduce, sensors = false
  let led: THREE.MeshStandardMaterial | undefined
  let floorY = -1.2
  let radius = 1.2
  type HS = { el: HTMLElement; pill: HTMLElement; local: THREE.Vector3; nz: number; left: boolean; sx: number; sy: number; op: number }
  let hs: HS[] = []
  // Animación de cambio de producto: 0 → sale, 1 → entra
  let swapT = 1, swapping = false

  const refresh = () => btns.forEach((b) => {
    const v = b.dataset.v
    b.classList.toggle('on', (v === 'a' && auto) || (v === 's' && sensors))
    b.setAttribute('aria-pressed', String((v === 'a' && auto) || (v === 's' && sensors)))
  })
  const hideHint = () => hint && hint.classList.add('gone')
  const go = (deg: number) => {
    const a = (deg * Math.PI) / 180
    goalYaw = a + Math.round((yaw - a) / (Math.PI * 2)) * Math.PI * 2
    goalPitch = basePitch
    vel = vp = 0
  }

  async function build(it: Item) {
    let content: THREE.Object3D | null = null
    const preset = PRESETS[it.preset || 'tracker'] || PRESETS.tracker
    basePitch = preset.pitch
    let note = it.model ? '' : 'Modelo ilustrativo · se reemplaza al subir el archivo 3D real.'
    if (it.model) {
      loadEl?.classList.add('on')
      try {
        const m = await loadModel(it.model)
        const pivot = new THREE.Group()
        pivot.add(m)
        pivot.rotation.set(((it.rotx || 0) * Math.PI) / 180, ((it.roty || 0) * Math.PI) / 180, 0)
        content = pivot
        basePitch = 0
      } catch (err) {
        console.warn('No se pudo cargar el modelo 3D; se usa la forma de muestra.', err)
        note = 'No se pudo cargar el modelo 3D. Mostrando modelo ilustrativo.'
      }
      loadEl?.classList.remove('on')
    }
    if (!content) {
      content = preset.build()
      // Giro al blanco: las formas de muestra pasan de blanco puro a plata/titanio frío (más relieve y contraste).
      // Los modelos .glb reales no se tocan.
      const steel = new THREE.Color(0xc3cfdd)
      const seen = new Set<THREE.Material>()
      content.traverse((n: any) => {
        for (const m of Array.isArray(n.material) ? n.material : [n.material]) {
          if (!m || seen.has(m) || !m.color || !('roughness' in m)) continue
          seen.add(m)
          const c = m.color as THREE.Color
          if (c.r > 0.78 && c.g > 0.78 && c.b > 0.78) {
            c.lerp(steel, 0.75)
            m.roughness = Math.min(m.roughness ?? 0.4, 0.36)
            m.metalness = Math.max(m.metalness ?? 0, 0.28)
            m.envMapIntensity = 1.25
          }
        }
      })
    }

    // Normaliza tamaño y centra: así cualquier producto (o .glb) queda bien encuadrado
    const wrap = new THREE.Group()
    wrap.add(content)
    wrap.updateMatrixWorld(true)
    const b0 = new THREE.Box3().setFromObject(wrap)
    const s0 = b0.getSize(new THREE.Vector3())
    const k = TARGET / Math.max(s0.x, s0.y, s0.z, 1e-3)
    content.scale.multiplyScalar(k)
    wrap.updateMatrixWorld(true)
    const b1 = new THREE.Box3().setFromObject(wrap)
    content.position.sub(b1.getCenter(new THREE.Vector3()))
    wrap.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(wrap)
    const size = box.getSize(new THREE.Vector3())
    radius = box.getBoundingSphere(new THREE.Sphere()).radius

    dispose(device)
    device.clear()
    device.add(wrap)
    led = (content.userData?.led as THREE.Mesh | undefined)?.material as THREE.MeshStandardMaterial | undefined

    // El piso de luz se coloca según la altura real del producto
    floorY = -Math.max(size.y / 2, radius * 0.6) - 0.3
    glow.position.y = floorY
    rings.forEach((r) => (r.position.y = floorY + 0.004))
    fit()

    // Sensores
    layer.replaceChildren()
    hs = (it.hotspots || []).map((h) => {
      const el = document.createElement('div')
      const left = h.x < 0
      el.className = 'hs' + (left ? ' l' : '')
      const dot = document.createElement('span'); dot.className = 'dot'
      const pill = document.createElement('span'); pill.className = 'pill'
      pill.textContent = h.label // textContent: nunca interpreta HTML
      if (h.detail) { const sm = document.createElement('small'); sm.textContent = h.detail; pill.appendChild(sm) }
      el.append(dot, pill)
      layer.appendChild(el)
      const back = h.side === 'back'
      return {
        el, pill, left, sx: 0, sy: 0, op: 0,
        local: new THREE.Vector3((h.x * size.x) / 2, (h.y * size.y) / 2, back ? box.min.z - 0.01 : box.max.z + 0.01),
        nz: back ? -1 : 1,
      }
    })
    if (sensBtn) sensBtn.hidden = hs.length === 0
    if (!hs.length) sensors = false

    if (nameEl) nameEl.textContent = it.name
    if (tagEl) tagEl.textContent = it.tagline || ''
    if (linkEl) { linkEl.href = `/productos/${it.slug}`; linkEl.querySelector('b')!.textContent = it.name }
    if (capEl) { capEl.textContent = note; capEl.hidden = !note }
    railBtns.forEach((b, i) => { b.classList.toggle('on', i === index); b.setAttribute('aria-selected', String(i === index)) })
    // Avisa a la página qué producto se muestra (el panel de información cambia con él)
    root.dispatchEvent(new CustomEvent('v3:product', { detail: { slug: it.slug, index }, bubbles: true }))
    pitch = basePitch
    refresh()
  }

  async function pick(i: number) {
    if (i === index || swapping) return
    index = i
    swapping = true
    railBtns.forEach((b, n) => b.classList.toggle('on', n === i))
    // sale girando y encogiéndose, entra con rebote
    const t0 = performance.now()
    await new Promise<void>((res) => {
      const step = () => {
        const p = clamp((performance.now() - t0) / 260)
        swapT = 1 - p
        p < 1 ? requestAnimationFrame(step) : res()
      }
      step()
    })
    sensors = false
    yaw = -0.9; vel = 0.06; goalYaw = goalPitch = null
    await build(items[i])
    const t1 = performance.now()
    const step2 = () => {
      const p = clamp((performance.now() - t1) / 650)
      swapT = p
      if (p < 1) requestAnimationFrame(step2)
      else swapping = false
    }
    step2()
  }

  // Interacción
  // En celular: el dedo gira solo de lado (lo vertical es para bajar la página),
  // y al soltar el producto se endereza y retoma el giro automático.
  let touch = false, wasAuto = auto, idle = 0
  canvas.addEventListener('pointerdown', (e) => {
    clearTimeout(idle)
    touch = e.pointerType !== 'mouse'
    if (!dragging) wasAuto = auto || wasAuto
    dragging = true; goalYaw = goalPitch = null; auto = false
    lastX = e.clientX; lastY = e.clientY; lastT = performance.now()
    canvas.setPointerCapture(e.pointerId)
    hideHint(); refresh()
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return
    const dx = e.clientX - lastX, dy = e.clientY - lastY, now = performance.now(), f = 16 / Math.max(1, now - lastT)
    lastX = e.clientX; lastY = e.clientY; lastT = now
    yaw += dx * 0.011; vel = dx * 0.011 * f
    if (!touch) { pitch = clamp(pitch + dy * 0.011, -PMAX, PMAX); vp = dy * 0.011 * f }
  })
  const end = () => {
    if (!dragging) return
    dragging = false
    if (touch) { vp = 0; goalPitch = basePitch }
    clearTimeout(idle)
    if (wasAuto) idle = window.setTimeout(() => { if (!dragging && !sensors) { auto = true; wasAuto = false; goalPitch = basePitch; refresh() } }, 2500)
  }
  canvas.addEventListener('pointerup', end)
  canvas.addEventListener('pointercancel', end)
  canvas.addEventListener('keydown', (e) => {
    const m: Record<string, [number, number]> = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.25], ArrowDown: [0, 0.25] }
    const k = m[e.key]
    if (!k) return
    e.preventDefault()
    yaw += k[0]; pitch = clamp(pitch + k[1], -PMAX, PMAX); auto = false; goalYaw = goalPitch = null
    hideHint(); refresh()
  })
  btns.forEach((b) => b.addEventListener('click', () => {
    const v = b.dataset.v
    hideHint(); clearTimeout(idle); wasAuto = false
    if (v === 'a') { auto = !auto; sensors = false; goalYaw = goalPitch = null }
    else if (v === 's') { sensors = !sensors; if (sensors) { auto = false; go(0) } }
    else { auto = false; sensors = false; go(Number(v)) }
    refresh()
  }))
  railBtns.forEach((b, i) => b.addEventListener('click', () => pick(i)))

  // Encuadre: la cámara se aleja lo justo para que el producto quepa girado en cualquier ángulo
  let w = 1, h = 1
  function fit() {
    const aspect = w / h
    camera.aspect = aspect
    camera.fov = 30
    const vf = (camera.fov * Math.PI) / 360
    const hf = Math.atan(Math.tan(vf) * aspect)
    const span = (radius + Math.abs(floorY)) / 2 + 0.25 // de la parte alta al piso de luz
    const need = Math.max(span / Math.tan(vf), (radius + 0.2) / Math.tan(Math.min(vf, hf)))
    const cy = (radius - Math.abs(floorY)) / 2
    camera.position.set(0, cy + 0.3, need * 1.12)
    camera.lookAt(0, cy, 0)
    camera.updateProjectionMatrix()
  }
  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight
    renderer.setSize(w, h, false)
    fit()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()

  await build(items[index])
  root.classList.add('ready')

  // Rótulos de sensores sin encimarse: se separan verticalmente por lado
  const GAP = 40
  const layout = () => {
    for (const side of [true, false]) {
      const list = hs.filter((x) => x.left === side && x.op > 0.05).sort((a, b) => a.sy - b.sy)
      let last = -Infinity
      for (const x of list) {
        const y = Math.max(x.sy, last + GAP)
        // En pantallas angostas el rótulo se recorre para no salirse del visor
        const pw = x.pill.offsetWidth
        const x0 = x.left ? x.sx - 20 - pw : x.sx + 20
        const dx = x0 < 4 ? 4 - x0 : x0 + pw > w - 4 ? w - 4 - (x0 + pw) : 0
        x.pill.style.transform = `translate(${dx}px,${y - x.sy}px)`
        last = y
      }
    }
  }

  const v3 = new THREE.Vector3(), nrm = new THREE.Vector3()
  const loop = (ms: number) => {
    requestAnimationFrame(loop)
    if (!visible || document.hidden) return
    const t = ms / 1000
    if (goalYaw !== null) { yaw += (goalYaw - yaw) * 0.09; if (Math.abs(goalYaw - yaw) < 0.002) { yaw = goalYaw; goalYaw = null } }
    else if (!dragging) { if (Math.abs(vel) > 0.0004) { yaw += vel; vel *= 0.94 } else if (auto) yaw += 0.006 }
    if (goalPitch !== null) { pitch += (goalPitch - pitch) * 0.09; if (Math.abs(goalPitch - pitch) < 0.002) { pitch = goalPitch; goalPitch = null } }
    else if (!dragging) { if (Math.abs(vp) > 0.0004) { pitch = clamp(pitch + vp, -PMAX, PMAX); vp *= 0.94 } else if (auto) pitch += (basePitch - pitch) * 0.04 }

    device.rotation.set(pitch, yaw, 0, 'XYZ')
    // Flotación visible en todos los productos + leve balanceo
    const fy = reduce ? 0 : Math.sin(t * 1.25) * 0.11
    const sc = swapping ? (swapT < 1 && swapT > 0 ? easeOutBack(swapT) : swapT) : 1
    holder.position.y = fy
    holder.rotation.z = reduce ? 0 : Math.sin(t * 0.8) * 0.035
    holder.scale.setScalar(Math.max(0.001, sc))
    const lift = (fy + 0.11) / 0.22 // 0 abajo, 1 arriba
    glow.scale.setScalar((0.75 + radius * 0.25) * (1.05 - lift * 0.18) * Math.max(0.2, sc))
    glowM.opacity = 0.95 - lift * 0.3
    rings[0].rotation.z = t * 0.2; rings[1].rotation.z = -t * 0.12
    dust.rotation.y = t * 0.03
    if (led) led.emissiveIntensity = 1.2 + Math.sin(t * 4) * 0.9

    holder.updateMatrixWorld(true)
    for (const x of hs) {
      nrm.set(0, 0, x.nz).applyQuaternion(device.quaternion)
      x.op = sensors && !swapping ? clamp((nrm.z - 0.78) / 0.18) : 0
      v3.copy(x.local); device.localToWorld(v3); v3.project(camera)
      x.sx = (v3.x * 0.5 + 0.5) * w; x.sy = (-v3.y * 0.5 + 0.5) * h
      x.el.style.transform = `translate(${x.sx}px,${x.sy}px)`
      x.el.style.opacity = String(x.op)
    }
    if (sensors) layout()
    if (degEl) degEl.textContent = String(Math.round((((yaw * 180) / Math.PI) % 360 + 360) % 360)).padStart(3, '0')
    renderer.render(scene, camera)
  }
  requestAnimationFrame(loop)

  // Miniaturas 3D del selector
  const thumbs = Array.from(root.querySelectorAll<HTMLImageElement>('img[data-rail-thumb]'))
  if (thumbs.length) {
    try { (await import('./thumbs')).renderThumbs(thumbs) } catch (e) { console.warn(e) }
  }
}
