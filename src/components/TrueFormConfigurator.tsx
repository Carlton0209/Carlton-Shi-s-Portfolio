import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { finishes, tfDraco, tfModel, type FinishId } from '../data/trueForm'

// Physical values mirror the Blender paint presets (linear base color, metalness, roughness, coat).
const PAINT: Record<FinishId, { color: [number, number, number]; metalness: number; roughness: number; clearcoat: number }> = {
  'ember-red': { color: [.19, .006, .006], metalness: .5, roughness: .34, clearcoat: 1 },
  'liquid-silver': { color: [.56, .57, .58], metalness: .95, roughness: .24, clearcoat: 1 },
  'glacier-white': { color: [.74, .74, .72], metalness: 0, roughness: .3, clearcoat: 1 },
  'abyss-blue': { color: [.008, .024, .08], metalness: .7, roughness: .34, clearcoat: 1 },
  'satin-graphite': { color: [.032, .034, .037], metalness: .35, roughness: .5, clearcoat: 0 },
  obsidian: { color: [.007, .007, .008], metalness: .3, roughness: .3, clearcoat: 1 },
}

const WHEELS = {
  machined: { label: 'Machined', color: [.62, .63, .64] as [number, number, number], roughness: .18 },
  dark: { label: 'Gloss dark', color: [.03, .032, .036] as [number, number, number], roughness: .25 },
}
type WheelId = keyof typeof WHEELS

// Presets are a viewing direction and a target; the distance is fitted to the car and the canvas.
// glTF axes: +Y up, the car's nose points to +Z, its left side to +X.
const VIEWS = {
  front: { label: 'Front ¾', dir: [.62, .13, .77], target: [0, .55, .25] },
  side: { label: 'Profile', dir: [1, .08, 0], target: [0, .55, .24] },
  rear: { label: 'Rear ¾', dir: [-.6, .2, -.77], target: [0, .6, .2] },
} as const
type ViewId = keyof typeof VIEWS

// Approximate car bounds until the model has loaded.
const DEFAULT_BOX = new THREE.Box3(new THREE.Vector3(-1.15, 0, -1.94), new THREE.Vector3(1.15, 1.31, 2.42))

type Stage = { paint?: THREE.MeshPhysicalMaterial; rim?: THREE.MeshPhysicalMaterial; fly: (to: ViewId) => void }
type Status = 'loading' | 'ready' | 'error' | 'nogl'
// Preset moves orbit around the target (radius, polar and azimuth angles), so they never cut through the car.
type Flight = { from: THREE.Spherical; to: THREE.Spherical; tFrom: THREE.Vector3; tTo: THREE.Vector3; start: number }

function applyPaint(paint: THREE.MeshPhysicalMaterial | undefined, id: FinishId) {
  if (!paint) return
  const p = PAINT[id]
  paint.color.setRGB(...p.color, THREE.LinearSRGBColorSpace)
  paint.metalness = p.metalness
  paint.roughness = p.roughness
  paint.clearcoat = p.clearcoat
  paint.clearcoatRoughness = .03
}

function applyWheel(rim: THREE.MeshPhysicalMaterial | undefined, id: WheelId) {
  if (!rim) return
  rim.color.setRGB(...WHEELS[id].color, THREE.LinearSRGBColorSpace)
  rim.roughness = WHEELS[id].roughness
  rim.metalness = 1
}

function disposeTree(root: THREE.Object3D) {
  root.traverse(obj => {
    const mesh = obj as THREE.Mesh
    if (!mesh.isMesh) return
    mesh.geometry.dispose()
    ;(Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach(m => m.dispose())
  })
}

/** Smallest camera distance along `dir` at which every corner of `box` sits inside the frame. */
function fitDistance(camera: THREE.PerspectiveCamera, box: THREE.Box3, dir: THREE.Vector3, target: THREE.Vector3, margin = .84) {
  const probe = camera.clone()
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(i => new THREE.Vector3(
    i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z))
  const fits = (d: number) => {
    probe.position.copy(target).addScaledVector(dir, d)
    probe.lookAt(target)
    probe.updateMatrixWorld()
    return corners.every(c => {
      const p = c.clone().project(probe)
      return p.z < 1 && Math.abs(p.x) <= margin && Math.abs(p.y) <= margin
    })
  }
  let lo = 2, hi = 30
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2
    if (fits(mid)) hi = mid
    else lo = mid
  }
  return hi
}

export default function TrueFormConfigurator() {
  const host = useRef<HTMLDivElement | null>(null)
  const stage = useRef<Stage | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [progress, setProgress] = useState(0)
  const [finish, setFinish] = useState<FinishId>('ember-red')
  const [wheel, setWheel] = useState<WheelId>('machined')
  const [view, setView] = useState<ViewId>('front')
  // Latest choices, read when the model finishes loading so a remount never shows stale paint.
  const choice = useRef({ finish, wheel })
  choice.current = { finish, wheel }

  useEffect(() => {
    const el = host.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    } catch {
      setStatus('nogl')
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.AgXToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    el.appendChild(renderer.domElement)
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D vehicle. Drag to orbit, scroll or pinch to zoom.')
    renderer.domElement.setAttribute('role', 'img')

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#0d0e10')
    scene.fog = new THREE.Fog('#0d0e10', 14, 30)
    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const envTarget = pmrem.fromScene(room, .04)
    scene.environment = envTarget.texture
    scene.environmentIntensity = .9

    const camera = new THREE.PerspectiveCamera(32, 1, .1, 200)
    let flight: Flight | null = null
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.minDistance = 4.2
    controls.maxDistance = 18
    controls.maxPolarAngle = Math.PI * .49
    controls.enablePan = false
    controls.autoRotate = !reduced
    controls.autoRotateSpeed = .45
    let userMoved = false
    controls.addEventListener('start', () => { controls.autoRotate = false; userMoved = true; flight = null })

    const key = new THREE.DirectionalLight('#fff4e8', 2.2)
    key.position.set(3, 7, 4)
    key.castShadow = true
    key.shadow.mapSize.set(2048, 2048)
    key.shadow.camera.left = -4; key.shadow.camera.right = 4; key.shadow.camera.top = 4; key.shadow.camera.bottom = -4
    key.shadow.bias = -.0004
    scene.add(key)

    // Shadow-only floor: the dark background shows through, so there is no grey Fresnel horizon.
    const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 96), new THREE.ShadowMaterial({ opacity: .6 }))
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    let box = DEFAULT_BOX.clone()
    let currentView: ViewId = 'front'
    const placement = (id: ViewId) => {
      const v = VIEWS[id]
      const dir = new THREE.Vector3(...v.dir).normalize()
      const target = new THREE.Vector3(...v.target)
      const position = target.clone().addScaledVector(dir, fitDistance(camera, box, dir, target))
      return { position, target }
    }
    const jumpTo = (id: ViewId) => {
      const { position, target } = placement(id)
      camera.position.copy(position)
      controls.target.copy(target)
    }
    // Refit the distance along the current viewing direction (keeps an auto-rotated angle).
    const refit = () => {
      const target = controls.target.clone()
      const dir = camera.position.clone().sub(target).normalize()
      camera.position.copy(target).addScaledVector(dir, fitDistance(camera, box, dir, target))
    }
    jumpTo(currentView)

    const fly = (id: ViewId) => {
      controls.autoRotate = false
      currentView = id
      userMoved = false
      const { position, target } = placement(id)
      if (reduced) { camera.position.copy(position); controls.target.copy(target); flight = null; return }
      const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
      const to = new THREE.Spherical().setFromVector3(position.clone().sub(target))
      const turn = to.theta - from.theta
      to.theta = from.theta + (((turn + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI // shortest way round
      flight = { from, to, tFrom: controls.target.clone(), tTo: target, start: performance.now() }
    }
    stage.current = { fly }

    const draco = new DRACOLoader().setDecoderPath(tfDraco).setDecoderConfig({ type: 'wasm' })
    const loader = new GLTFLoader().setDRACOLoader(draco)
    let disposed = false
    loader.load(tfModel, gltf => {
      draco.dispose() // one model only: release the decoder workers as soon as it is parsed
      if (disposed) { disposeTree(gltf.scene); return }
      const car = gltf.scene
      car.traverse(obj => {
        const mesh = obj as THREE.Mesh
        if (!mesh.isMesh) return
        mesh.castShadow = true
        mesh.receiveShadow = true
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
        mats.forEach(m => {
          const mat = m as THREE.MeshPhysicalMaterial
          if (mat.name === 'paint') stage.current!.paint = mat
          if (mat.name === 'rim') stage.current!.rim = mat
          if (mat.name === 'glass') { mat.transparent = true; mat.opacity = .35; mat.roughness = .02; mat.metalness = 0; mat.transmission = 0; mat.depthWrite = false }
          if (mat.name === 'headlight') { mat.emissive = new THREE.Color('#dfe9ff'); mat.emissiveIntensity = .6 }
          if (mat.name === 'brakelight') { mat.emissive = new THREE.Color('#ff1a0d'); mat.emissiveIntensity = .5 }
        })
      })
      applyPaint(stage.current!.paint, choice.current.finish)
      applyWheel(stage.current!.rim, choice.current.wheel)
      scene.add(car)
      box = new THREE.Box3().setFromObject(car)
      if (!userMoved && !flight) refit()
      setStatus('ready')
    }, event => {
      // GitHub Pages serves the .glb gzipped. event.total is then the compressed Content-Length while event.loaded
      // counts decompressed bytes, so the raw ratio overshoots (it showed 106%). Cap it at 100.
      if (event.total) setProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)))
    }, () => {
      draco.dispose()
      if (!disposed) setStatus('error')
    })

    const resize = () => {
      const { width, height } = el.getBoundingClientRect()
      renderer.setSize(width, height, false)
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
      if (!userMoved && !flight) refit() // keep the car framed when the canvas changes shape
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(el)
    resize()

    // Skip rendering while the viewer is scrolled out of view.
    let visible = true
    const visibility = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    visibility.observe(el)

    let frame = 0
    const ease = (t: number) => 1 - Math.pow(1 - t, 3)
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (!visible) return
      if (flight) {
        const t = Math.min((now - flight.start) / 900, 1)
        const k = ease(t)
        controls.target.lerpVectors(flight.tFrom, flight.tTo, k)
        const lerp = THREE.MathUtils.lerp
        camera.position.setFromSpherical(new THREE.Spherical(
          lerp(flight.from.radius, flight.to.radius, k), lerp(flight.from.phi, flight.to.phi, k), lerp(flight.from.theta, flight.to.theta, k),
        )).add(controls.target)
        if (t === 1) flight = null
      }
      controls.update()
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibility.disconnect()
      controls.dispose()
      draco.dispose()
      disposeTree(scene)
      disposeTree(room)
      envTarget.dispose()
      pmrem.dispose()
      key.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
      stage.current = null
    }
  }, [])

  useEffect(() => { applyPaint(stage.current?.paint, finish) }, [finish])
  useEffect(() => { applyWheel(stage.current?.rim, wheel) }, [wheel])

  const pickView = (id: ViewId) => { setView(id); stage.current?.fly(id) }
  const current = finishes.find(f => f.id === finish)!
  const message = status === 'nogl'
    ? 'This browser could not start WebGL, so the 3D viewer is off. The still renders above show every finish.'
    : status === 'error'
      ? 'The 3D model could not be loaded. The still renders above show every finish.'
      : `Loading model… ${progress}%`

  return (
    <div className="tf-config">
      <div ref={host} className="tf-config-canvas">
        {status !== 'ready' && <p className="tf-config-status" role="status">{message}</p>}
      </div>
      <div className="tf-config-panel">
        <fieldset disabled={status === 'nogl' || status === 'error'}>
          <legend>Paint <span>{current.label}</span></legend>
          <div className="tf-swatches">
            {finishes.map(f => (
              <button key={f.id} type="button" aria-pressed={finish === f.id} aria-label={f.label} title={f.label} onClick={() => setFinish(f.id)}
                style={{ background: f.hex }} />
            ))}
          </div>
        </fieldset>
        <fieldset disabled={status === 'nogl' || status === 'error'}>
          <legend>Wheels</legend>
          <div className="tf-segment">
            {(Object.keys(WHEELS) as WheelId[]).map(id => (
              <button key={id} type="button" aria-pressed={wheel === id} onClick={() => setWheel(id)}>{WHEELS[id].label}</button>
            ))}
          </div>
        </fieldset>
        <fieldset disabled={status === 'nogl' || status === 'error'}>
          <legend>Camera</legend>
          <div className="tf-segment">
            {(Object.keys(VIEWS) as ViewId[]).map(id => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => pickView(id)}>{VIEWS[id].label}</button>
            ))}
          </div>
        </fieldset>
        <p className="tf-config-note">Real-time WebGL preview: three.js, physical materials, a procedural studio environment. Drag to orbit.</p>
      </div>
    </div>
  )
}
