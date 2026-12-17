import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { createSmokeSystem } from '../scene/smokeSystem'
import { createProceduralTextures } from '../scene/textures'
import { createToyTrack } from '../scene/trackModel'
import { createToyTrain } from '../scene/trainModel'

const CIRCLE_RADIUS = 5.8

const _locoPos = new THREE.Vector3()
const _locoFwd = new THREE.Vector3()
const _locoNorm = new THREE.Vector3()
const _negFwd = new THREE.Vector3()
const _chimneyWorld = new THREE.Vector3()
const _projVec = new THREE.Vector3()
const _wagonWorld = new THREE.Vector3()

const _sideTarget = new THREE.Vector3(0, 0.35, 0)
const _sideCamPos = new THREE.Vector3()
const _topTarget = new THREE.Vector3()
const _topCamPos = new THREE.Vector3()
const _worldUp = new THREE.Vector3(0, 1, 0)

const _camMatrix = new THREE.Matrix4()
const _qStart = new THREE.Quaternion()
const _qEnd = new THREE.Quaternion()

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * Ported from the "Timberline Express" reference project — same scroll choreography
 * (diagonal 3/4 view sweeping into a vertical top-down view as the chimney erupts in smoke),
 * same procedural toy-train build, recolored to the portfolio's bright accent palette and a
 * dark stage instead of the original cream studio background.
 */
export const TrainCanvas = forwardRef(function TrainCanvas({ scrollProgress, isPlaying, onChimneyProject, onWagonsProject }, ref) {
  const mountRef = useRef(null)
  const [contextLost, setContextLost] = useState(false)

  const stateRef = useRef({ scrollProgress, isPlaying, onChimneyProject, onWagonsProject })
  stateRef.current = { scrollProgress, isPlaying, onChimneyProject, onWagonsProject }

  const handleRef = useRef(null)

  useImperativeHandle(ref, () => ({
    triggerSteamBurst: () => handleRef.current?.triggerBurst(),
  }))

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
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, alpha: true, powerPreference: 'high-performance' })
    } catch {
      setContextLost(true)
      return
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = !isSoftwareGl
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight)

    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const handleContextLost = (e) => {
      e.preventDefault()
      setContextLost(true)
    }
    const handleContextRestored = () => setContextLost(false)
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost)
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored)

    const scene = new THREE.Scene()
    const sideBgColor = new THREE.Color(0x140b2e)
    const topBgColor = new THREE.Color(0x1b1038)
    scene.background = sideBgColor.clone()
    scene.fog = new THREE.Fog(0x140b2e, 32, 78)

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 160)

    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTexture
    pmremGenerator.dispose()

    const hemiLight = new THREE.HemisphereLight(0xcab6ff, 0x1a1030, 0.95)
    scene.add(hemiLight)

    const keyLight = new THREE.DirectionalLight(0xfff0e0, 2.0)
    keyLight.position.set(8, 16, 12)
    keyLight.castShadow = !isSoftwareGl
    keyLight.shadow.mapSize.width = 2048
    keyLight.shadow.mapSize.height = 2048
    keyLight.shadow.camera.near = 2
    keyLight.shadow.camera.far = 48
    const d = 14
    keyLight.shadow.camera.left = -d
    keyLight.shadow.camera.right = d
    keyLight.shadow.camera.top = d
    keyLight.shadow.camera.bottom = -d
    keyLight.shadow.bias = -0.0005
    keyLight.shadow.normalBias = 0.02
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xb79aff, 0.9)
    rimLight.position.set(-9, 8, -10)
    scene.add(rimLight)

    const maxAniso = renderer.capabilities.getMaxAnisotropy()
    const textures = createProceduralTextures(maxAniso)
    const track = createToyTrack(textures)
    const train = createToyTrain()
    const smoke = createSmokeSystem(textures)

    scene.add(track.root)
    scene.add(train.root)
    scene.add(smoke.group)

    if (!isSoftwareGl) renderer.compile(scene, camera)

    handleRef.current = {
      triggerBurst: () => {
        train.locomotive.updateMatrixWorld(true)
        _chimneyWorld.copy(train.chimneyMouthLocal).applyMatrix4(train.locomotive.matrixWorld)
        smoke.burst(_chimneyWorld, _locoFwd, 16)
      },
    }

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
    let distanceTraveled = CIRCLE_RADIUS * 2.15
    let dampedProgress = stateRef.current.scrollProgress
    let lastProjX = -1
    let lastProjY = -1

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

      const { scrollProgress: targetP, isPlaying: playing, onChimneyProject: reportProj, onWagonsProject: reportWagons } = stateRef.current

      dampedProgress = THREE.MathUtils.damp(dampedProgress, targetP, 7.5, dt)

      const topViewFactor = smoothstep(0.18, 0.6, dampedProgress)
      const unbendFactor = smoothstep(0.32, 0.88, topViewFactor)
      const eruptionFactor = smoothstep(0.6, 0.94, dampedProgress)

      const speedMultiplier = THREE.MathUtils.lerp(1.0, 0.72, topViewFactor)
      const activelyMoving = playing && !reducedMotion
      if (activelyMoving) {
        elapsed += dt
        distanceTraveled += dt * 3.1 * speedMultiplier
      }

      const theta = distanceTraveled / CIRCLE_RADIUS
      _locoPos.set(Math.cos(theta) * CIRCLE_RADIUS, 0, Math.sin(theta) * CIRCLE_RADIUS)
      _locoFwd.set(-Math.sin(theta), 0, Math.cos(theta)).normalize()
      _locoNorm.set(-Math.cos(theta), 0, -Math.sin(theta)).normalize()

      const kappa = (1 - unbendFactor) / CIRCLE_RADIUS

      train.updateAlongCurve(_locoPos, _locoFwd, _locoNorm, kappa, distanceTraveled, elapsed, activelyMoving)
      track.updateTrackAlongCurve(_locoPos, _locoFwd, _locoNorm, kappa, distanceTraveled, CIRCLE_RADIUS, topViewFactor)

      keyLight.position.set(_locoPos.x + 8, 16, _locoPos.z + 12)
      keyLight.target.position.copy(_locoPos)
      keyLight.target.updateMatrixWorld()

      const aspect = camera.aspect || 1.5
      const diagScale = aspect < 1.15 ? Math.min(1.8, 1.25 / Math.max(0.45, aspect)) : 1.0

      const targetFov = THREE.MathUtils.lerp(38, 24, topViewFactor)
      if (Math.abs(camera.fov - targetFov) > 0.01) {
        camera.fov = targetFov
        camera.updateProjectionMatrix()
      }

      _sideCamPos.set(9.2 * diagScale, 8.2 * diagScale, 12.6 * diagScale)
      _camMatrix.lookAt(_sideCamPos, _sideTarget, _worldUp)
      _qStart.setFromRotationMatrix(_camMatrix)

      _topTarget.copy(_locoPos).addScaledVector(_locoFwd, -0.7).setY(1.35)
      const topHeight = aspect < 0.7 ? 28 : 24.5
      _topCamPos.set(_topTarget.x, _topTarget.y + topHeight, _topTarget.z)

      _negFwd.copy(_locoFwd).negate()
      _camMatrix.lookAt(_topCamPos, _topTarget, _negFwd)
      _qEnd.setFromRotationMatrix(_camMatrix)

      camera.position.lerpVectors(_sideCamPos, _topCamPos, topViewFactor)
      camera.quaternion.slerpQuaternions(_qStart, _qEnd, topViewFactor)

      if (scene.background instanceof THREE.Color) {
        scene.background.lerpColors(sideBgColor, topBgColor, topViewFactor)
        if (scene.fog instanceof THREE.Fog) {
          scene.fog.color.copy(scene.background)
          scene.fog.near = THREE.MathUtils.lerp(32, 54, topViewFactor)
          scene.fog.far = THREE.MathUtils.lerp(78, 130, topViewFactor)
        }
      }

      train.locomotive.updateMatrixWorld(true)
      _chimneyWorld.copy(train.chimneyMouthLocal).applyMatrix4(train.locomotive.matrixWorld)
      smoke.update(dt, _chimneyWorld, _locoFwd, activelyMoving, eruptionFactor, reducedMotion)

      if (reportProj) {
        _projVec.copy(_chimneyWorld).project(camera)
        const sx = (_projVec.x + 1) * 0.5
        const sy = (1 - _projVec.y) * 0.5
        if (Math.abs(sx - lastProjX) > 0.002 || Math.abs(sy - lastProjY) > 0.002) {
          lastProjX = sx
          lastProjY = sy
          reportProj(sx, sy)
        }
      }

      if (reportWagons) {
        const pts = train.wagons.map((w) => {
          w.updateMatrixWorld(true)
          _wagonWorld.set(0, 0.88, 0).applyMatrix4(w.matrixWorld)
          _projVec.copy(_wagonWorld).project(camera)
          return { x: (_projVec.x + 1) * 0.5, y: (1 - _projVec.y) * 0.5, behind: _projVec.z > 1 }
        })
        reportWagons(pts)
      }

      renderer.render(scene, camera)

      if (isSoftwareGl) {
        afterDraw(tick)
      } else {
        frameId = requestAnimationFrame(tick)
      }
    }

    tick()

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      clearTimeout(frameId)
      window.removeEventListener('resize', onResize)
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost)
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored)
      train.dispose()
      track.dispose()
      smoke.dispose()
      textures.dispose()
      envTexture.dispose()
      renderer.dispose()
    }
  }, [])

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-ink px-6 text-center text-white/70">
        <p className="font-display text-xl font-semibold text-white">3D viewport unavailable</p>
        <p className="mt-2 max-w-md text-sm">Scroll on — the rest of the page still works fine.</p>
      </div>
    )
  }

  return <div ref={mountRef} className="h-full w-full" aria-label="Interactive 3D toy train" />
})
