// Portada: centro de mando holográfico. Un terreno digital de puntos, una ruta desde CDMX,
// un contenedor que avanza con radar, puntos de control (geocercas) y un satélite que recibe
// los datos del envío en tiempo real. Todo es ilustrativo: no representa envíos reales.
import * as THREE from 'three'

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const height = (x: number, z: number) =>
  0.55 * Math.sin(x * 0.33) * Math.cos(z * 0.29) + 0.32 * Math.sin(x * 0.77 + z * 0.52) + 0.18 * Math.cos(z * 1.07 - x * 0.41)

function label(text: string, color = '#ffffff', sub = '') {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 160
  const g = c.getContext('2d')!
  g.font = '800 64px Inter, Arial, sans-serif'
  const w = Math.max(g.measureText(text).width, sub ? 220 : 0) + 64
  g.fillStyle = 'rgba(8,14,26,.82)'
  g.strokeStyle = 'rgba(56,189,248,.7)'
  g.lineWidth = 3
  g.beginPath()
  g.roundRect((512 - w) / 2, 10, w, sub ? 140 : 96, 28)
  g.fill()
  g.stroke()
  g.fillStyle = color
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, 256, 58)
  if (sub) {
    g.font = '600 30px Inter, Arial, sans-serif'
    g.fillStyle = '#94a3bb'
    g.fillText(sub, 256, 112)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false }))
  s.scale.set(1.5, 0.47, 1)
  s.renderOrder = 10
  return s
}

export function initGlobe(canvas: HTMLCanvasElement, section: HTMLElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  const PR = Math.min(devicePixelRatio, 2)
  renderer.setPixelRatio(PR)
  renderer.outputColorSpace = THREE.SRGBColorSpace

  let visible = true
  new IntersectionObserver((es) => (visible = es[0].isIntersecting)).observe(section)

  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x060a13, 0.035)
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120)
  const rig = new THREE.Group()
  scene.add(rig)
  const time = { value: 0 }

  // ── Terreno digital (puntos con onda de radar que sale desde CDMX) ──
  const NX = 150, NZ = 90, SX = 34, SZ = 22, OX = 1.5, OZ = -4
  const ORIGIN = new THREE.Vector3(-5.2, 0, 3.2)
  const tp: number[] = []
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x = OX + (i / (NX - 1) - 0.5) * SX, z = OZ + (j / (NZ - 1) - 0.5) * SZ
    tp.push(x, height(x, z), z)
  }
  const tg = new THREE.BufferGeometry()
  tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3))
  const terrain = new THREE.Points(tg, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: time, uOrigin: { value: ORIGIN }, uPR: { value: PR } },
    vertexShader: `
      uniform float uTime; uniform vec3 uOrigin; uniform float uPR;
      varying float vA; varying float vW;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.);
        float d = distance(position.xz, uOrigin.xz);
        float r = mod(uTime*3.2, 26.);
        float w = smoothstep(1.1, 0., abs(d - r)) * (1. - r/26.);
        vW = w;
        float h = position.y * .5 + .5;
        float fog = clamp(1. - (-mv.z - 8.) / 30., 0., 1.);
        vA = (.3 + h*.5 + w*1.2) * fog;
        gl_PointSize = (1.6 + w*2.6 + h*.7) * uPR * (13. / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vA; varying float vW;
      void main(){
        vec2 c = gl_PointCoord - .5; if(dot(c,c) > .25) discard;
        vec3 col = mix(vec3(.05,.55,.95), vec3(.75,.95,1.), vW);
        gl_FragColor = vec4(col, vA);
      }`,
  }))
  rig.add(terrain)

  // Líneas del terreno (malla tenue, se pierde en la niebla)
  const lp: number[] = []
  const P = (i: number, j: number) => tp.slice((j * NX + i) * 3, (j * NX + i) * 3 + 3)
  for (let j = 0; j < NZ; j += 5) for (let i = 0; i < NX - 1; i++) lp.push(...P(i, j), ...P(i + 1, j))
  for (let i = 0; i < NX; i += 6) for (let j = 0; j < NZ - 1; j++) lp.push(...P(i, j), ...P(i, j + 1))
  const lg = new THREE.BufferGeometry()
  lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3))
  rig.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x1e6fb0, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })))

  // ── Ruta ──
  const stops = [[-5.2, 3.2], [-2.6, 1.8], [0.2, 1.6], [2.4, -0.6], [4.2, -2.4], [6.6, -3.4], [9.4, -6.6]]
  const curve = new THREE.CatmullRomCurve3(stops.map(([x, z]) => new THREE.Vector3(x, height(x, z) + 0.12, z)), false, 'catmullrom', 0.4)
  // La ruta sigue el relieve del terreno
  const pts = curve.getSpacedPoints(300).map((p) => new THREE.Vector3(p.x, height(p.x, p.z) + 0.14, p.z))
  const route = new THREE.CatmullRomCurve3(pts)
  const prog = { value: 0 }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(route, 400, 0.045, 8, false), new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: time, uProg: prog },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `
      uniform float uTime; uniform float uProg; varying vec2 vUv;
      void main(){
        float done = step(vUv.x, uProg);
        float dash = step(.55, fract(vUv.x*70. - uTime*1.6));
        vec3 a = mix(vec3(.05,.65,1.), vec3(.55,.36,.96), vUv.x);
        vec3 col = mix(vec3(.3,.75,1.), a, done);
        float alpha = mix(.18 + dash*.55, .95, done);
        float head = smoothstep(.04, 0., abs(vUv.x - uProg));
        gl_FragColor = vec4(col + head*.8, alpha + head);
      }`,
  }))
  rig.add(tube)
  // Sombra luminosa de la ruta sobre el terreno
  const glowPts = route.getSpacedPoints(160)
  const gg = new THREE.BufferGeometry().setFromPoints(glowPts)
  rig.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.35, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })))

  // ── Origen y destino ──
  const pinAt = (p: THREE.Vector3, color: number) => {
    const g = new THREE.Group()
    g.position.copy(p)
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color, wireframe: true }))
    core.position.y = 0.45
    g.add(core)
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 6), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 }))
    stem.position.y = 0.2
    g.add(stem)
    rig.add(g)
    return core
  }
  const A = route.getPoint(0), B = route.getPoint(1)
  const pinA = pinAt(A, 0xffffff), pinB = pinAt(B, 0xa78bfa)
  const la = label('CDMX', '#ffffff', 'Origen')
  la.position.copy(A).add(new THREE.Vector3(0, 1.25, 0))
  rig.add(la)
  const lb = label('Destino', '#c4b5fd')
  lb.position.copy(B).add(new THREE.Vector3(0, 1.1, 0))
  lb.scale.multiplyScalar(1.5)
  rig.add(lb)

  // ── Geocercas / puntos de control ──
  const beamMat = () => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uI: { value: 0.35 }, uC: { value: new THREE.Color(0x38bdf8) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform float uI; uniform vec3 uC; varying vec2 vUv; void main(){ gl_FragColor = vec4(uC, pow(1. - vUv.y, 2.) * uI); }',
  })
  const checkpoints = [0.24, 0.48, 0.72].map((k) => {
    const p = route.getPoint(k)
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 2.2, 32, 1, true), beamMat())
    beam.position.copy(p).add(new THREE.Vector3(0, 1.1, 0))
    rig.add(beam)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.36, 48), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }))
    ring.rotation.x = -Math.PI / 2
    ring.position.copy(p).add(new THREE.Vector3(0, 0.02, 0))
    rig.add(ring)
    return { k, beam, ring, flash: 0 }
  })

  // ── Contenedor holográfico que viaja por la ruta ──
  const cargo = new THREE.Group()
  const box = new THREE.BoxGeometry(0.8, 0.36, 0.36)
  cargo.add(new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false })))
  cargo.add(new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: 0x7dd3fc })))
  // costillas del contenedor
  for (let i = -3; i <= 3; i++) {
    const r = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.36, 0.36)), new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 }))
    r.rotation.y = Math.PI / 2
    r.position.x = i * 0.11
    cargo.add(r)
  }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshBasicMaterial({ color: 0x22c55e }))
  beacon.position.set(0.3, 0.22, 0)
  cargo.add(beacon)
  cargo.scale.setScalar(1.35)
  rig.add(cargo)
  // radar bajo el contenedor
  const radars = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.33, 64), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }))
    m.rotation.x = -Math.PI / 2
    rig.add(m)
    return { m, ph: i / 3 }
  })
  const sweep = new THREE.Mesh(new THREE.CircleGeometry(1.1, 48, 0, Math.PI / 3), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }))
  sweep.rotation.x = -Math.PI / 2
  const sweepHolder = new THREE.Group()
  sweepHolder.add(sweep)
  rig.add(sweepHolder)

  // ── Satélite y enlace de datos ──
  const sat = new THREE.Group()
  sat.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true })))
  const panel = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.5, 0.02, 0.22)), new THREE.LineBasicMaterial({ color: 0xa78bfa }))
  const p1 = panel.clone(); p1.position.x = 0.42
  const p2 = panel.clone(); p2.position.x = -0.42
  sat.add(p1, p2)
  rig.add(sat)
  const linkGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()])
  const link = new THREE.Line(linkGeo, new THREE.LineDashedMaterial({ color: 0x8b5cf6, dashSize: 0.14, gapSize: 0.1, transparent: true, opacity: 0.8 }))
  rig.add(link)
  const packets = [0, 1, 2, 3].map((i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x7dd3fc : 0xffffff }))
    rig.add(m)
    return { m, ph: i / 4 }
  })

  // ── Partículas de datos que suben ──
  const NP = 260
  const dp = new Float32Array(NP * 3)
  const sp = new Float32Array(NP)
  for (let i = 0; i < NP; i++) {
    dp.set([OX + (Math.random() - 0.5) * SX * 0.8, Math.random() * 5, OZ + (Math.random() - 0.5) * SZ * 0.8], i * 3)
    sp[i] = 0.2 + Math.random() * 0.5
  }
  const dgeo = new THREE.BufferGeometry()
  dgeo.setAttribute('position', new THREE.BufferAttribute(dp, 3))
  rig.add(new THREE.Points(dgeo, new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.04, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })))

  // ── Interacción: arrastrar gira la escena; el mouse da profundidad ──
  let dragging = false, lx = 0, yaw = 0, vy = 0, mx = 0, my = 0
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; canvas.setPointerCapture(e.pointerId) })
  canvas.addEventListener('pointermove', (e) => {
    mx = e.clientX / innerWidth - 0.5
    my = e.clientY / innerHeight - 0.5
    if (!dragging) return
    vy = (e.clientX - lx) * 0.004
    yaw = clamp(yaw + vy, -0.7, 0.7)
    lx = e.clientX
  })
  const up = () => (dragging = false)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  // Encuadre según pantalla: en escritorio la escena vive a la derecha del texto
  const camBase = new THREE.Vector3(), look = new THREE.Vector3()
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, a = w / h
    renderer.setSize(w, h, false)
    camera.aspect = a
    // en escritorio la ruta queda en la mitad derecha: CDMX abajo al centro, destino arriba a la derecha
    // La ruta se gira para que corra hacia el fondo: CDMX cerca, el destino lejos en el horizonte
    if (a > 1.1) { camera.fov = 36; camBase.set(-0.5, 6, 12.5); look.set(1.6, 0.2, -3.5); rig.position.set(4.6, 0, -2.2) }
    // en celular la escena ocupa la parte baja de la portada, debajo de los botones
    else { camera.fov = 55; camBase.set(2.5, 7.5, 15); look.set(4.2, 4.2, -3.5); rig.position.set(4.6, 0, -2.2) }
    camera.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()

  const tmp = new THREE.Vector3(), tan = new THREE.Vector3(), satPos = new THREE.Vector3()
  const CYCLE = 26 // segundos que tarda el envío en llegar
  const loop = (ms: number) => {
    requestAnimationFrame(loop)
    if (!visible || document.hidden) return
    const t = ms / 1000
    time.value = reduce ? 4 : t
    if (!dragging) { vy *= 0.94; yaw = clamp(yaw + vy, -0.7, 0.7); yaw *= 0.995 }
    rig.rotation.y = 0.36 + yaw + (reduce ? 0 : Math.sin(t * 0.08) * 0.08)

    camera.position.set(camBase.x + mx * 0.9, camBase.y - my * 0.6, camBase.z)
    camera.lookAt(look)

    // avance del envío
    const k = reduce ? 0.55 : (t % CYCLE) / CYCLE
    const pk = clamp(k * 1.08)
    prog.value = pk
    route.getPoint(pk, tmp)
    route.getTangent(pk, tan)
    cargo.position.copy(tmp).add(new THREE.Vector3(0, 0.26 + Math.sin(t * 3) * 0.03, 0))
    cargo.rotation.y = Math.atan2(-tan.z, tan.x)
      ; (beacon.material as THREE.MeshBasicMaterial).color.setHex(Math.sin(t * 6) > 0 ? 0x22c55e : 0x0b3d1f)
    radars.forEach((r) => {
      const q = (t * 0.6 + r.ph) % 1
      r.m.position.set(tmp.x, tmp.y + 0.02, tmp.z)
      r.m.scale.setScalar(1 + q * 4)
        ; (r.m.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - q)
    })
    sweepHolder.position.set(tmp.x, tmp.y + 0.03, tmp.z)
    sweepHolder.rotation.y = -t * 2

    // geocercas: se encienden cuando el contenedor pasa
    checkpoints.forEach((c) => {
      if (Math.abs(pk - c.k) < 0.012) c.flash = 1
      c.flash *= 0.965
        ; (c.beam.material as THREE.ShaderMaterial).uniforms.uI.value = 0.14 + c.flash * 0.9
      c.ring.scale.setScalar(1 + c.flash * 1.6 + Math.sin(t * 2 + c.k * 9) * 0.05)
        ; (c.ring.material as THREE.MeshBasicMaterial).opacity = 0.5 + c.flash * 0.5
    })

    // satélite en órbita alta y enlace de datos con el contenedor
    satPos.set(3 + Math.cos(t * 0.15) * 3.5, 3.4 + Math.sin(t * 0.3) * 0.25, -4.5 + Math.sin(t * 0.15) * 2)
    sat.position.copy(satPos)
    sat.rotation.y = t * 0.5
    const lpos = linkGeo.attributes.position as THREE.BufferAttribute
    lpos.setXYZ(0, cargo.position.x, cargo.position.y + 0.2, cargo.position.z)
    lpos.setXYZ(1, satPos.x, satPos.y, satPos.z)
    lpos.needsUpdate = true
    link.computeLineDistances()
    packets.forEach((p) => {
      const q = (t * 0.55 + p.ph) % 1
      p.m.position.lerpVectors(cargo.position, satPos, q)
    })

    pinA.rotation.y = t
    pinB.rotation.y = -t
    // partículas suben y reaparecen abajo
    if (!reduce) {
      const a = dgeo.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < NP; i++) {
        let y = a.getY(i) + sp[i] * 0.01
        if (y > 5) y = 0
        a.setY(i, y)
      }
      a.needsUpdate = true
    }
    renderer.render(scene, camera)
  }
  requestAnimationFrame(loop)
}
