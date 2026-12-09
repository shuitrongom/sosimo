// Miniaturas 3D de producto para las tarjetas: un solo motor 3D dibuja cada producto
// en ángulo de tres cuartos y lo convierte en imagen (ligero: no deja animaciones corriendo).
import * as THREE from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {PRESETS} from './viewer'

export function renderThumbs(imgs: HTMLImageElement[]) {
  const W = 640, H = 480
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true})
  renderer.setPixelRatio(1)
  renderer.setSize(W, H, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1

  const scene = new THREE.Scene()
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 4, 6); scene.add(key)
  const rim = new THREE.PointLight(0x38bdf8, 50, 20); rim.position.set(-4, 1, -2); scene.add(rim)
  const rim2 = new THREE.PointLight(0x8b5cf6, 35, 20); rim2.position.set(4, -1, -2); scene.add(rim2)
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100)
  camera.position.set(0, 0.35, 6.2)
  camera.lookAt(0, 0, 0)

  for (const im of imgs) {
    const preset = PRESETS[im.dataset.preset || 'tracker'] || PRESETS.tracker
    const obj = preset.build()
    const box = new THREE.Box3().setFromObject(obj)
    const size = box.getSize(new THREE.Vector3())
    obj.position.sub(box.getCenter(new THREE.Vector3()))
    const g = new THREE.Group()
    g.add(obj)
    g.scale.setScalar(2.2 / Math.max(size.x, size.y, size.z))
    g.rotation.set(preset.pitch || -0.12, -0.55, 0.03)
    scene.add(g)
    renderer.render(scene, camera)
    im.src = renderer.domElement.toDataURL('image/png')
    im.hidden = false
    im.parentElement?.querySelector('.ph')?.remove()
    scene.remove(g)
    g.traverse((o: any) => { o.geometry?.dispose?.(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: any) => { m?.map?.dispose?.(); m?.dispose?.() }) })
  }
  renderer.dispose()
}
