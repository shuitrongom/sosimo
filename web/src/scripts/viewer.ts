// Visor 3D de producto: giro libre (izquierda/derecha y arriba/abajo), puntos de sensores,
// modelo .glb real o forma de muestra según el tipo de producto.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const PMAX = Math.PI / 2 // límite vertical: de -90° a +90°
const TARGET = 2 // tamaño normalizado (alto/ancho máximo) de cualquier producto

function roundedShape(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
  return s
}
const slab = (w: number, h: number, d: number, r: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(roundedShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 6, curveSegments: 28 })
  g.center()
  return g
}
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/* ───────────── Formas de muestra ───────────── */
export function buildTracker() {
  const g = new THREE.Group()
  const W = 1, H = 1.95, D = 0.2, B = 0.025
  g.add(new THREE.Mesh(slab(W, H, D, 0.16, B), new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.48, metalness: 0.45 })))
  const F = D / 2 + B
  const lt = canvasTex(256, 640, (k) => {
    k.fillStyle = '#23272e'; k.fillRect(0, 0, 256, 640)
    k.translate(128, 320); k.rotate(-Math.PI / 2)
    k.font = '900 96px Arial, sans-serif'; k.textBaseline = 'middle'
    const w1 = k.measureText('CARGO').width, w2 = k.measureText('VIU').width, x0 = -(w1 + w2) / 2
    k.fillStyle = '#2f8cff'; k.fillText('CARGO', x0, -14)
    k.fillStyle = '#c9ced6'; k.fillText('VIU', x0 + w1, -14)
    k.font = '600 26px Arial, sans-serif'; k.fillStyle = '#2f8cff'; k.fillText('WWW.CARGOVIU.COM', x0 + 6, 58)
  })
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.9), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.35, metalness: 0.2 }))
  label.position.set(-0.13, 0.22, F + 0.002); g.add(label)
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.34), new THREE.MeshStandardMaterial({ color: 0x0d1015, roughness: 0.8 }))
  win.position.set(0.2, 0.5, F + 0.002); g.add(win)
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.02), new THREE.MeshStandardMaterial({ color: 0xc3c9d2, metalness: 0.85, roughness: 0.3 }))
  strip.position.set(-0.04, H / 2 - 0.02, F + 0.004); g.add(strip)
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 2 }))
  led.position.set(0.3, H / 2 - 0.16, F + 0.004); g.add(led)
  g.userData.led = led
  const bt = canvasTex(256, 512, (k) => {
    k.fillStyle = '#efecc4'; k.fillRect(0, 0, 256, 512)
    k.fillStyle = '#1b2a9a'; k.font = '800 34px Arial'; k.textAlign = 'center'
    for (let r = 0; r < 12; r++) for (let q = 0; q < 4; q++) { k.save(); k.translate(30 + q * 66 + (r % 2) * 30, 24 + r * 42); k.rotate(-0.35); k.fillText('3M', 0, 0); k.restore() }
  })
  const back = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.66), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.9 }))
  back.position.z = -(F + 0.002); back.rotation.y = Math.PI; g.add(back)
  const port = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.05), new THREE.MeshStandardMaterial({ color: 0x030405, roughness: 0.6 }))
  port.position.set(W / 2 + B, 0.62, 0); g.add(port)
  return g
}

function buildSticker() {
  const g = new THREE.Group()
  const W = 1.9, H = 1.3
  g.add(new THREE.Mesh(slab(W, H, 0.05, 0.16, 0.014), new THREE.MeshStandardMaterial({ color: 0xf3f5f8, roughness: 0.55, metalness: 0.05 })))
  const ic = canvasTex(128, 128, (k) => {
    k.clearRect(0, 0, 128, 128); k.strokeStyle = '#9aa4b2'; k.lineWidth = 7; k.lineCap = 'round'
    k.beginPath(); k.arc(64, 70, 34, -Math.PI * 0.32, Math.PI * 1.32, false); k.stroke()
    k.beginPath(); k.moveTo(64, 22); k.lineTo(64, 66); k.stroke()
  })
  const icon = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: ic, transparent: true }))
  icon.position.set(0.55, 0.28, 0.052); g.add(icon)
  const fcc = canvasTex(256, 64, (k) => {
    k.clearRect(0, 0, 256, 64); k.fillStyle = '#6b7280'; k.font = '800 30px Arial'; k.fillText('FC  CE', 20, 44)
  })
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.125), new THREE.MeshBasicMaterial({ map: fcc, transparent: true }))
  mark.position.set(0.55, -0.5, 0.052); g.add(mark)
  return g
}

function buildMagnet() {
  const g = new THREE.Group()
  const dark = new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.5, metalness: 0.55 })
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.98, 0.55, 80), dark))
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.82, 0.04, 80), new THREE.MeshStandardMaterial({ color: 0x1d2128, roughness: 0.4, metalness: 0.6 }))
  top.position.y = 0.29; g.add(top)
  const rib = new THREE.MeshStandardMaterial({ color: 0x07090c, roughness: 0.8 })
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.06), rib)
    m.position.set(Math.cos(a) * 0.97, 0, Math.sin(a) * 0.97)
    m.rotation.y = -a + Math.PI / 2
    g.add(m)
  }
  return g
}

function buildKeyring() {
  const g = new THREE.Group()
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.2, 72), new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.45, metalness: 0.3 }))
  body.rotation.x = Math.PI / 2; body.position.y = -0.4; g.add(body)
  const dimple = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 48), new THREE.MeshStandardMaterial({ color: 0x0a0b0e, roughness: 0.3, metalness: 0.5 }))
  dimple.rotation.x = Math.PI / 2; dimple.position.set(0, -0.4, 0.105); g.add(dimple)
  const strap = new THREE.Mesh(slab(0.42, 0.62, 0.14, 0.16, 0.01), new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.55 }))
  strap.position.set(0, 0.12, 0); g.add(strap)
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 24), new THREE.MeshBasicMaterial({ color: 0x050608 }))
  hole.rotation.x = Math.PI / 2; hole.position.set(0, 0.28, 0); g.add(hole)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 20, 80), new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.95, roughness: 0.22 }))
  ring.position.set(0, 0.62, 0); g.add(ring)
  return g
}

// SOSIMO Sticker (ultra flexible): 65 × 56 mm, código QR y línea punteada para encender
function buildStickerFlex() {
  const g = new THREE.Group()
  const W = 1.55, H = 1.34
  const face = canvasTex(512, 444, (k) => {
    k.fillStyle = '#f5f7fa'; k.fillRect(0, 0, 512, 444)
    // patrón tipo QR decorativo (no codifica nada)
    const qx = 400, qy = 250, s = 7
    k.fillStyle = '#111'
    for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) if ((i * 7 + j * 13 + i * j) % 3 === 0 || (i < 3 && j < 3) || (i > 9 && j < 3) || (i < 3 && j > 9)) k.fillRect(qx - 45 + i * s, qy - 45 + j * s, s, s)
    k.strokeStyle = '#111'; k.lineWidth = 3; k.setLineDash([8, 6])
    k.beginPath(); k.moveTo(330, 210); k.lineTo(330, 300); k.stroke(); k.setLineDash([])
    k.fillStyle = '#555'; k.font = '600 17px Arial'; k.fillText('Please cut along the dotted line to power on', 30, 270)
    k.font = '800 30px Arial'; k.fillText('FC  CE', 260, 400)
    k.strokeStyle = '#9aa4b2'; k.lineWidth = 4; k.strokeRect(420, 30, 30, 40)
  })
  const body = new THREE.Mesh(slab(W, H, 0.02, 0.08, 0.008), new THREE.MeshStandardMaterial({ color: 0xeef1f5, roughness: 0.6 }))
  g.add(body)
  const top = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, H - 0.04), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 }))
  top.position.z = 0.02
  g.add(top)
  return g
}

export const PRESETS: Record<string, { build: () => THREE.Group; pitch: number }> = {
  tracker: { build: buildTracker, pitch: 0 },
  sticker: { build: buildSticker, pitch: 0 },
  stickerflex: { build: buildStickerFlex, pitch: 0 },
  magnet: { build: buildMagnet, pitch: 0.5 },
  keyring: { build: buildKeyring, pitch: 0 },
}

/* ───────────── Visor ───────────── */
export async function initViewer(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!
  const modelUrl = root.dataset.model || ''
  const presetKey = root.dataset.preset || 'tracker'
  const rotX = (Number(root.dataset.rotx || 0) * Math.PI) / 180
  const rotY = (Number(root.dataset.roty || 0) * Math.PI) / 180
  const hotspots: { label: string; detail?: string; x: number; y: number; side?: string }[] = JSON.parse(root.dataset.hotspots || '[]')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1

  let visible = true
  new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(root)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, 0, 6.6)
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  const key = new THREE.SpotLight(0xffffff, 120, 30, 0.5, 0.6, 1.6)
  key.position.set(3, 5, 6)
  scene.add(key, key.target)
  const rim = new THREE.PointLight(0x0ea5e9, 55, 20); rim.position.set(-4, 1, -3); scene.add(rim)
  const rim2 = new THREE.PointLight(0x8b5cf6, 40, 20); rim2.position.set(4, -1, -3); scene.add(rim2)

  // Mensaje de carga / aviso
  let note = root.querySelector<HTMLElement>('.vcap')
  const say = (t: string) => {
    if (!note) {
      note = document.createElement('div')
      note.className = 'vcap'
      root.appendChild(note)
    }
    note.textContent = t
  }

  // Contenido: modelo real o forma de muestra
  const device = new THREE.Group()
  scene.add(device)
  let preset = PRESETS[presetKey] || PRESETS.tracker
  let content: THREE.Object3D | null = null

  if (modelUrl) {
    say('Cargando modelo 3D…')
    try {
      const loader = new GLTFLoader()
      const draco = new DRACOLoader()
      draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/')
      loader.setDRACOLoader(draco)
      const gltf = await loader.loadAsync(modelUrl)
      const pivot = new THREE.Group()
      pivot.add(gltf.scene)
      pivot.rotation.set(rotX, rotY, 0)
      pivot.updateMatrixWorld(true)
      const b0 = new THREE.Box3().setFromObject(pivot)
      const size0 = b0.getSize(new THREE.Vector3())
      pivot.scale.setScalar(TARGET / Math.max(size0.x, size0.y, size0.z))
      pivot.updateMatrixWorld(true)
      pivot.position.sub(new THREE.Box3().setFromObject(pivot).getCenter(new THREE.Vector3()))
      content = pivot
      preset = { build: () => new THREE.Group(), pitch: 0 }
      note?.remove()
      note = null
    } catch (err) {
      console.warn('No se pudo cargar el modelo 3D; se usa la forma de muestra.', err)
      say('No se pudo cargar el modelo 3D. Mostrando modelo ilustrativo.')
    }
  } else {
    note?.classList.add('keep')
  }
  if (!content) content = preset.build()
  device.add(content)
  const led = (content.userData?.led as THREE.Mesh | undefined)?.material as THREE.MeshStandardMaterial | undefined

  device.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(device)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())

  // Plataforma con halo
  const glowT = canvasTex(256, 256, (k) => {
    const g = k.createRadialGradient(128, 128, 0, 128, 128, 128)
    g.addColorStop(0, 'rgba(56,189,248,.85)'); g.addColorStop(0.45, 'rgba(14,165,233,.28)'); g.addColorStop(1, 'rgba(14,165,233,0)')
    k.fillStyle = g; k.fillRect(0, 0, 256, 256)
  })
  const floorY = box.min.y - 0.34
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))
  glow.rotation.x = -Math.PI / 2; glow.position.y = floorY; scene.add(glow)
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.36, 0.06, 96), new THREE.MeshStandardMaterial({ color: 0x0a101c, roughness: 0.35, metalness: 0.8 }))
  disc.position.y = floorY - 0.03; scene.add(disc)
    ;[1.3, 1.68].forEach((r, i) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 8, 160), new THREE.MeshBasicMaterial({ color: i ? 0x8b5cf6 : 0x38bdf8, transparent: true, opacity: i ? 0.45 : 0.9 }))
      m.rotation.x = Math.PI / 2; m.position.y = floorY + 0.004; scene.add(m)
    })

  // Puntos de sensores (se crean con textContent: nunca interpretan HTML)
  const layer = root.querySelector<HTMLElement>('[data-hslayer]')!
  const hsEls = hotspots.map((h) => {
    const el = document.createElement('div')
    el.className = 'hs' + (h.x < 0 ? ' l' : '')
    const dot = document.createElement('span'); dot.className = 'dot'
    const pill = document.createElement('span'); pill.className = 'pill'
    pill.textContent = h.label
    if (h.detail) { const s = document.createElement('small'); s.textContent = h.detail; pill.appendChild(s) }
    el.append(dot, pill)
    layer.appendChild(el)
    const back = h.side === 'back'
    return {
      el,
      local: new THREE.Vector3(center.x + (h.x * size.x) / 2, center.y + (h.y * size.y) / 2, back ? box.min.z - 0.01 : box.max.z + 0.01),
      nz: back ? -1 : 1,
    }
  })

  // Estado de giro libre
  let yaw = 0, pitch = preset.pitch, vel = 0, vp = 0
  let goalYaw: number | null = null, goalPitch: number | null = null
  let dragging = false, lastX = 0, lastY = 0, lastT = 0
  let auto = !reduce, sensors = false

  const hint = root.querySelector<HTMLElement>('[data-hint]')
  const degEl = root.querySelector<HTMLElement>('[data-deg]')
  const btns = Array.from(root.querySelectorAll<HTMLButtonElement>('.vbar button'))
  const refresh = () => btns.forEach((b) => {
    if (b.hasAttribute('data-auto')) b.classList.toggle('on', auto)
    else if (b.hasAttribute('data-sensors')) b.classList.toggle('on', sensors)
    else b.classList.remove('on')
  })
  const hideHint = () => hint && (hint.style.opacity = '0')
  const go = (deg: number) => {
    const a = (deg * Math.PI) / 180
    goalYaw = a + Math.round((yaw - a) / (Math.PI * 2)) * Math.PI * 2
    goalPitch = preset.pitch
    vel = vp = 0
  }
  refresh()

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; goalYaw = goalPitch = null; auto = false
    lastX = e.clientX; lastY = e.clientY; lastT = performance.now()
    canvas.setPointerCapture(e.pointerId)
    hideHint(); refresh()
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return
    const dx = e.clientX - lastX, dy = e.clientY - lastY, now = performance.now(), f = 16 / Math.max(1, now - lastT)
    lastX = e.clientX; lastY = e.clientY; lastT = now
    yaw += dx * 0.011; vel = dx * 0.011 * f // izquierda / derecha
    pitch = clamp(pitch + dy * 0.011, -PMAX, PMAX); vp = dy * 0.011 * f // arriba / abajo
  })
  const end = () => (dragging = false)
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
  root.querySelector('.vbar')?.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!b) return
    const v = b.dataset.v
    hideHint()
    if (v === 'a') { auto = !auto; sensors = false; goalYaw = goalPitch = null }
    else if (v === 's') { sensors = !sensors; if (sensors) { auto = false; go(0) } }
    else { auto = false; sensors = false; go(Number(v)) }
    refresh()
  })

  // Tamaño
  let w = 1, h = 1
  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w / h < 0.85 ? 40 : 30
    camera.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(root)
  resize()

  const v3 = new THREE.Vector3(), nrm = new THREE.Vector3()
  const loop = (ms: number) => {
    requestAnimationFrame(loop)
    if (!visible || document.hidden) return
    const t = ms / 1000
    if (goalYaw !== null) { yaw += (goalYaw - yaw) * 0.09; if (Math.abs(goalYaw - yaw) < 0.002) { yaw = goalYaw; goalYaw = null } }
    else if (!dragging) { if (Math.abs(vel) > 0.0004) { yaw += vel; vel *= 0.94 } else if (auto) yaw += 0.006 }
    if (goalPitch !== null) { pitch += (goalPitch - pitch) * 0.09; if (Math.abs(goalPitch - pitch) < 0.002) { pitch = goalPitch; goalPitch = null } }
    else if (!dragging) { if (Math.abs(vp) > 0.0004) { pitch = clamp(pitch + vp, -PMAX, PMAX); vp *= 0.94 } else if (auto) pitch += (preset.pitch - pitch) * 0.04 }

    device.rotation.set(pitch, yaw, 0, 'XYZ')
    device.position.y = Math.sin(t * 1.1) * 0.035
    if (led) led.emissiveIntensity = 1.2 + Math.sin(t * 4) * 0.9

    hsEls.forEach((hs) => {
      nrm.set(0, 0, hs.nz).applyQuaternion(device.quaternion)
      const face = clamp((nrm.z - 0.78) / 0.18)
      v3.copy(hs.local); device.localToWorld(v3); v3.project(camera)
      hs.el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * w}px,${(-v3.y * 0.5 + 0.5) * h}px)`
      hs.el.style.opacity = sensors ? String(face) : '0'
    })
    if (degEl) degEl.textContent = String(Math.round((((yaw * 180) / Math.PI) % 360 + 360) % 360)).padStart(3, '0')
    renderer.render(scene, camera)
  }
  requestAnimationFrame(loop)
}
