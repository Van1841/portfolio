import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { createSmokeSystem } from '../scene/smokeSystem'
import { createProceduralTextures } from '../scene/textures'
import { createScenicTrack } from '../scene/trackModel'
import { createExpressTrain } from '../scene/trainModel'

const _chimneyWorld = new THREE.Vector3()
const _anchorWorld = new THREE.Vector3()
const _projVec = new THREE.Vector3()
const _camPos = new THREE.Vector3()
const _camTarget = new THREE.Vector3()

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * Scroll-driven 3D Express Train rolling LEFT -> RIGHT (+X) along a straight scenic track.
 * Adapts lighting, sky backdrop, horizon fog, and smoke tint dynamically to `isDark` (Winter / Spring).
 */
export function TrainCanvas({
  scrollProgress,
  carriageCount = 3,
  isDark = true,
  onChimneyProject,
  onCarriagesProject,
}) {
  const mountRef = useRef(null)
  const [contextLost, setContextLost] = useState(false)

  const stateRef = useRef({ scrollProgress, isDark, onChimneyProject, onCarriagesProject })
  stateRef.current = { scrollProgress, isDark, onChimneyProject, onCarriagesProject }

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2')
      if (!gl) return true
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER
      const gpu = String(gl.getParameter(param))
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu)
    })()

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      setContextLost(true)
      return
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = !isSoftwareGl
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight)

    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const onLost = (e) => {
      e.preventDefault()
      setContextLost(true)
    }
    const onRestored = () => setContextLost(false)
    renderer.domElement.addEventListener('webglcontextlost', onLost)
    renderer.domElement.addEventListener('webglcontextrestored', onRestored)

    const scene = new THREE.Scene()
    const winterBg = new THREE.Color(0x140e24)
    const springBg = new THREE.Color(0xf8ebe6)
    scene.background = (stateRef.current.isDark ? winterBg : springBg).clone()
    scene.fog = new THREE.Fog(scene.background.getHex(), 30, 88)

    const w0 = container.clientWidth || window.innerWidth
    const h0 = container.clientHeight || window.innerHeight
    const camera = new THREE.PerspectiveCamera(31, w0 / h0, 0.1, 180)

    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTexture
    pmremGenerator.dispose()

    // Balanced 3-point warm/cool studio rig
    const hemiLight = new THREE.HemisphereLight(0xcabbf2, 0x261d34, 1.0)
    scene.add(hemiLight)

    const keyLight = new THREE.DirectionalLight(0xffead8, 2.3)
    keyLight.position.set(10, 14, 14)
    keyLight.castShadow = !isSoftwareGl
    keyLight.shadow.mapSize.width = 2048
    keyLight.shadow.mapSize.height = 2048
    keyLight.shadow.camera.near = 2
    keyLight.shadow.camera.far = 65
    keyLight.shadow.camera.left = -28
    keyLight.shadow.camera.right = 28
    keyLight.shadow.camera.top = 12
    keyLight.shadow.camera.bottom = -8
    keyLight.shadow.bias = -0.0005
    keyLight.shadow.normalBias = 0.02
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0x9fb8f5, 1.05)
    rimLight.position.set(-14, 9, -12)
    scene.add(rimLight)

    const maxAniso = renderer.capabilities.getMaxAnisotropy()
    const textures = createProceduralTextures(maxAniso)
    const track = createScenicTrack(textures)
    const train = createExpressTrain(textures, carriageCount)
    const smoke = createSmokeSystem(textures)

    scene.add(track.root)
    scene.add(train.root)
    scene.add(smoke.group)

    let appliedDark = null
    const syncTheme = (dark) => {
      appliedDark = dark
      track.applyTheme(dark)
      train.applyTheme(dark)
      smoke.applyTheme(dark)
      if (dark) {
        scene.background.copy(winterBg)
        scene.fog.color.copy(winterBg)
        hemiLight.color.setHex(0xcabbf2)
        hemiLight.groundColor.setHex(0x21192f)
        hemiLight.intensity = 0.95
        keyLight.color.setHex(0xffe5cc)
        keyLight.intensity = 2.35
        rimLight.color.setHex(0xa8b4f8)
        rimLight.intensity = 1.15
      } else {
        scene.background.copy(springBg)
        scene.fog.color.copy(springBg)
        hemiLight.color.setHex(0xfff5f8)
        hemiLight.groundColor.setHex(0xccb8c8)
        hemiLight.intensity = 1.35
        keyLight.color.setHex(0xfff6ea)
        keyLight.intensity = 2.5
        rimLight.color.setHex(0xd4c2f2)
        rimLight.intensity = 0.9
      }
    }
    syncTheme(stateRef.current.isDark)

    if (!isSoftwareGl) renderer.compile(scene, camera)

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2))
    }
    window.addEventListener('resize', onResize)

    let frameId = 0
    let disposed = false
    let lastTime = performance.now()
    let elapsed = 0
    let dampedP = stateRef.current.scrollProgress
    let lastPx = -1
    let lastPy = -1

    function afterDraw(cb) {
      const gl = renderer.getContext()
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      gl.flush()
      const poll = () => {
        if (disposed) return
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS)
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5)
        } else {
          if (sync) gl.deleteSync(sync)
          frameId = window.setTimeout(cb, 80)
        }
      }
      frameId = window.setTimeout(poll, 5)
    }

    const tick = () => {
      if (disposed) return
      const now = performance.now()
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now

      const { scrollProgress: targetP, isDark: wantDark, onChimneyProject: reportChimney, onCarriagesProject: reportCarriages } = stateRef.current

      if (wantDark !== appliedDark) syncTheme(wantDark)

      dampedP = THREE.MathUtils.damp(dampedP, targetP, 6.2, dt)
      elapsed += dt

      // Sleek left -> right travel (+X) across a spacious middle band
      const trainX = THREE.MathUtils.lerp(-5.5, 36.0, clamp(dampedP / 0.84, 0, 1))
      const isMoving = Math.abs(targetP - dampedP) > 0.0005 || !reducedMotion
      const eruptionFactor = smoothstep(0.68, 0.96, dampedP)

      train.updateMotion(trainX, elapsed, isMoving && !reducedMotion)
      // departure signal: red while the train waits at the platform, green as soon as it starts rolling
      track.setSignal(smoothstep(0.012, 0.05, dampedP))
      track.shadowStrip.position.x = trainX - 10.0

      // Slight responsive framing for narrow screens
      const aspect = camera.aspect || 1.6
      const distScale = aspect < 1.15 ? Math.min(1.65, 1.32 / Math.max(0.55, aspect)) : 1.0

      // Pull back & look slightly lower so the train glides cleanly BELOW the heading
      // and ABOVE the bottom boarding-pass ticket deck (zero overlap anywhere!)
      const camX = THREE.MathUtils.lerp(-0.8, 1.8, smoothstep(0, 0.72, dampedP))
      const smokeZoom = smoothstep(0.68, 0.98, dampedP)
      _camTarget.set(
        camX,
        THREE.MathUtils.lerp(0.95, 2.15, smokeZoom),
        0,
      )
      _camPos.set(
        camX - THREE.MathUtils.lerp(3.6, 1.0, smokeZoom),
        THREE.MathUtils.lerp(4.25, 5.1, smokeZoom) * (0.94 + distScale * 0.06),
        THREE.MathUtils.lerp(22.2, 15.5, smokeZoom) * distScale,
      )
      camera.position.copy(_camPos)
      camera.lookAt(_camTarget)

      // Keep shadow light tracking near the visible track center
      keyLight.position.set(camX + 10, 15, 14)
      keyLight.target.position.set(camX, 0.8, 0)
      keyLight.target.updateMatrixWorld()

      // Update smoke from the moving locomotive stack
      train.loco.updateMatrixWorld(true)
      _chimneyWorld.copy(train.chimneyMouthLocal).applyMatrix4(train.loco.matrixWorld)
      smoke.update(dt, _chimneyWorld, !reducedMotion, eruptionFactor, reducedMotion)

      if (reportChimney) {
        _projVec.copy(_chimneyWorld).project(camera)
        const sx = clamp((_projVec.x + 1) * 0.5, 0.12, 0.88)
        const sy = clamp((1 - _projVec.y) * 0.5, 0.12, 0.85)
        if (Math.abs(sx - lastPx) > 0.004 || Math.abs(sy - lastPy) > 0.004) {
          lastPx = sx
          lastPy = sy
          reportChimney(sx, sy)
        }
      }

      if (reportCarriages) {
        const pts = train.carriages.map((c) => {
          c.updateMatrixWorld(true)
          _anchorWorld.copy(c.userData.anchorLocal).applyMatrix4(c.matrixWorld)
          _projVec.copy(_anchorWorld).project(camera)
          return {
            x: (_projVec.x + 1) * 0.5,
            y: (1 - _projVec.y) * 0.5,
            worldX: _anchorWorld.x,
            visible: _projVec.z < 1 && _projVec.x > -1.35 && _projVec.x < 1.35,
          }
        })
        reportCarriages(pts)
      }

      renderer.render(scene, camera)

      if (isSoftwareGl) afterDraw(tick)
      else frameId = requestAnimationFrame(tick)
    }

    tick()

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      clearTimeout(frameId)
      window.removeEventListener('resize', onResize)
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored)
      train.dispose()
      track.dispose()
      smoke.dispose()
      textures.dispose()
      envTexture.dispose()
      renderer.dispose()
    }
  }, [carriageCount])

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--bg)] px-6 text-center text-[var(--fg-muted)]">
        <p className="font-display text-xl font-medium text-[var(--fg)]">Interactive train preview unavailable</p>
        <p className="mt-2 max-w-md text-sm">Keep scrolling to explore every role and project.</p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full" aria-label="Realistic 3D express train journey" />
}
