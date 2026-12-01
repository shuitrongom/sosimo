// Globo terráqueo interactivo de la portada: continentes en puntos, rutas desde Toluca y paquetes en movimiento.
import * as THREE from 'three'
import {feature} from 'topojson-client'
import land from 'world-atlas/land-110m.json'

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const R = 2

/** Dibuja los continentes en un lienzo 2D y devuelve sus píxeles (máscara tierra/mar). */
function landMask(W = 1024, H = 512): Uint8ClampedArray {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d', {willReadFrequently: true})!
  g.fillStyle = '#000'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#fff'
  const fc: any = feature(land as any, (land as any).objects.land)
  const geoms: any[] = fc.type === 'FeatureCollection' ? fc.features.map((f: any) => f.geometry) : [fc.geometry]
  for (const geom of geoms) {
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates
    for (const poly of polys) {
      g.beginPath()
      for (const ring of poly) {
        ring.forEach(([lon, lat]: number[], i: number) => {
          const x = ((lon + 180) / 360) * W
          const y = ((90 - lat) / 180) * H
          i ? g.lineTo(x, y) : g.moveTo(x, y)
        })
        g.closePath()
      }
      g.fill('evenodd')
    }
  }
  return g.getImageData(0, 0, W, H).data
}

const ORIGIN: [number, number] = [19.29, -99.65] // Toluca
const DESTINATIONS: [number, number][] = [
  [19.43, -99.13], [25.67, -100.31], [20.66, -103.35], [27.5, -99.5], [41.88, -87.63],
  [34.05, -118.24], [29.76, -95.37], [4.71, -74.07], [-23.55, -46.63], [40.7, -74.0], [-34.6, -58.38], [43.65, -79.38],
]

export function initGlobe(canvas: HTMLCanvasElement, section: HTMLElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true})
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace

  let visible = true
  new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(section)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
  camera.position.set(0, 0, 9)

  const ll = (lat: number, lon: number, r = R) => {
    const p = ((90 - lat) * Math.PI) / 180
    const t = ((lon + 180) * Math.PI) / 180
    return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t))
  }

  const rig = new THREE.Group()
  const globe = new THREE.Group()
  rig.add(globe)
  scene.add(rig)

  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 64, 64), new THREE.MeshBasicMaterial({color: 0x050c1a})))
  rig.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.14, 64, 64),
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexShader: 'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 n;void main(){float i=pow(max(0.,.74-dot(n,vec3(0.,0.,1.))),3.);gl_FragColor=vec4(.18,.62,1.,1.)*i*1.5;}',
      }),
    ),
  )

  // Continentes hechos de puntos (puntos de una esfera uniforme filtrados por la máscara de tierra).
  const mask = landMask()
  const N = 28000
  const GA = Math.PI * (3 - Math.sqrt(5))
  const pos: number[] = []
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * i) / (N - 1)
    const lat = (Math.asin(y) * 180) / Math.PI
    let lon = ((i * GA * 180) / Math.PI) % 360
    if (lon > 180) lon -= 360
    const u = Math.min(1023, Math.floor(((lon + 180) / 360) * 1024))
    const v = Math.min(511, Math.floor(((90 - lat) / 180) * 512))
    if (mask[(v * 1024 + u) * 4] < 128) continue
    const p = ll(lat, lon, R * 1.002)
    pos.push(p.x, p.y, p.z)
  }
  const dg = new THREE.BufferGeometry()
  dg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  globe.add(new THREE.Points(dg, new THREE.PointsMaterial({color: 0x38bdf8, size: 0.024, transparent: true, opacity: 0.9, depthWrite: false})))

  // Ciudades y rutas
  const pulses: {ring: THREE.Mesh; ph: number}[] = []
  const packets: {s: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; sp: number; ph: number}[] = []
  const pin = (lat: number, lon: number, big: boolean) => {
    const p = ll(lat, lon, R * 1.01)
    const m = new THREE.Mesh(new THREE.SphereGeometry(big ? 0.055 : 0.032, 16, 16), new THREE.MeshBasicMaterial({color: big ? 0xffffff : 0x7dd3fc}))
    m.position.copy(p)
    globe.add(m)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.062, 32), new THREE.MeshBasicMaterial({color: 0x38bdf8, transparent: true, side: THREE.DoubleSide, depthWrite: false}))
    ring.position.copy(p)
    ring.lookAt(p.clone().multiplyScalar(2))
    globe.add(ring)
    pulses.push({ring, ph: Math.random() * 3})
  }
  pin(ORIGIN[0], ORIGIN[1], true)
  DESTINATIONS.forEach((c, i) => {
    pin(c[0], c[1], false)
    const a = ll(ORIGIN[0], ORIGIN[1], R * 1.01)
    const b = ll(c[0], c[1], R * 1.01)
    const mid = a.clone().add(b).normalize().multiplyScalar(R * (1.04 + a.angleTo(b) * 0.32))
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(64)), new THREE.LineBasicMaterial({color: 0x38bdf8, transparent: true, opacity: 0.45})))
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), new THREE.MeshBasicMaterial({color: 0xffffff}))
    globe.add(s)
    packets.push({s, curve, sp: 0.1 + Math.random() * 0.08, ph: i * 0.37})
  })

  // Empieza mostrando México al frente
  const pa = ll(ORIGIN[0], ORIGIN[1], 1)
  const baseY = -Math.atan2(pa.x, pa.z)

  // Interacción
  let dragging = false, lx = 0, ly = 0, vy = 0, uy = 0, ux = 0.18, mx = 0, my = 0
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true
    lx = e.clientX
    ly = e.clientY
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', (e) => {
    mx = e.clientX / innerWidth - 0.5
    my = e.clientY / innerHeight - 0.5
    if (dragging) {
      vy = (e.clientX - lx) * 0.006
      uy += vy
      ux = clamp(ux + (e.clientY - ly) * 0.004, -0.6, 0.8)
      lx = e.clientX
      ly = e.clientY
    }
  })
  const up = () => (dragging = false)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  let ox = 0, oy = 0, sc = 1
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, a = w / h
    renderer.setSize(w, h, false)
    camera.aspect = a
    camera.fov = a < 0.8 ? 44 : 34
    camera.updateProjectionMatrix()
    if (a > 1.1) { ox = 2.45; oy = 0; sc = 1 } else { ox = 0; oy = -1.5; sc = 0.82 }
  }
  new ResizeObserver(resize).observe(canvas)
  resize()

  const tmp = new THREE.Vector3()
  const loop = (ms: number) => {
    requestAnimationFrame(loop)
    if (!visible || document.hidden) return
    const t = ms / 1000
    if (!dragging) {
      vy *= 0.95
      uy += vy
      if (!reduce) uy += 0.0016
    }
    globe.rotation.y = baseY + uy
    globe.rotation.x = ux + my * 0.12
    rig.rotation.y = mx * 0.18
    rig.position.set(ox, oy, 0)
    rig.scale.setScalar(sc)
    pulses.forEach((p) => {
      const k = ((t * 0.8 + p.ph) % 2) / 2
      p.ring.scale.setScalar(1 + k * 3.2)
      ;(p.ring.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - k)
    })
    packets.forEach((p) => {
      p.curve.getPoint((t * p.sp + p.ph) % 1, tmp)
      p.s.position.copy(tmp)
    })
    renderer.render(scene, camera)
  }
  requestAnimationFrame(loop)
}
