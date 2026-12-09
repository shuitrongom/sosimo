// Formas 3D de muestra de cada tipo de producto (se usan mientras no se suba el .glb real).
// El visor interactivo está en ./stage.ts y las miniaturas en ./thumbs.ts.
import * as THREE from 'three'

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

