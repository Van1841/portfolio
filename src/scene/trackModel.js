import * as THREE from 'three'

/**
 * Straight horizontal scenic railway running left -> right (+X direction).
 * Includes crushed ballast bed, weathered timber sleepers, twin brushed steel I-rails,
 * subtle distant mountain silhouettes, and trackside telegraph/signal posts for speed feel.
 */
const _dummy = new THREE.Object3D()

export function createScenicTrack(textures) {
  const geometries = []
  const materials = []
  const trackGeo = (g) => {
    geometries.push(g)
    return g
  }
  const trackMat = (m) => {
    materials.push(m)
    return m
  }

  const root = new THREE.Group()

  // Wide ground plane extending smoothly into horizon fog
  const groundMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x161322, roughness: 0.96, metalness: 0.04 }))
  const groundGeo = trackGeo(new THREE.PlaneGeometry(260, 140))
  groundGeo.rotateX(-Math.PI / 2)
  const ground = new THREE.Mesh(groundGeo, groundMat)
  ground.position.set(0, 0, 0)
  ground.receiveShadow = true
  root.add(ground)

  // Raised gravel embankment bed beneath the track
  const bankShape = new THREE.Shape()
  bankShape.moveTo(-1.85, 0)
  bankShape.lineTo(1.85, 0)
  bankShape.lineTo(1.18, 0.24)
  bankShape.lineTo(-1.18, 0.24)
  bankShape.closePath()
  const bankGeo = trackGeo(new THREE.ExtrudeGeometry(bankShape, { depth: 220, bevelEnabled: false }))
  bankGeo.rotateY(Math.PI / 2)
  bankGeo.translate(-110, 0, 0)
  const bankMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.ballastTex,
      color: 0x7a7284,
      roughness: 0.94,
      metalness: 0.04,
    }),
  )
  const bankMesh = new THREE.Mesh(bankGeo, bankMat)
  bankMesh.receiveShadow = true
  root.add(bankMesh)

  // Continuous brushed steel rails (top running head + web)
  const railMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc2c5cf, roughness: 0.28, metalness: 0.88 }))
  const railHeadGeo = trackGeo(new THREE.BoxGeometry(220, 0.08, 0.09))
  const railWebGeo = trackGeo(new THREE.BoxGeometry(220, 0.1, 0.04))
  ;[0.58, -0.58].forEach((z) => {
    const head = new THREE.Mesh(railHeadGeo, railMat)
    head.position.set(0, 0.36, z)
    head.castShadow = true
    head.receiveShadow = true
    root.add(head)

    const web = new THREE.Mesh(railWebGeo, railMat)
    web.position.set(0, 0.29, z)
    root.add(web)
  })

  // Instanced weathered timber sleepers
  const TIE_COUNT = 210
  const tieGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.09, 1.82))
  const tieMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.sleeperWood,
      color: 0x9e8b82,
      roughness: 0.84,
      metalness: 0.06,
    }),
  )
  const tieInst = new THREE.InstancedMesh(tieGeo, tieMat, TIE_COUNT)
  tieInst.castShadow = true
  tieInst.receiveShadow = true
  for (let i = 0; i < TIE_COUNT; i++) {
    const x = -105 + i * 1.0
    _dummy.position.set(x, 0.255, 0)
    _dummy.rotation.set(0, 0, 0)
    _dummy.scale.set(1, 1, 1)
    _dummy.updateMatrix()
    tieInst.setMatrixAt(i, _dummy.matrix)
  }
  tieInst.instanceMatrix.needsUpdate = true
  tieInst.computeBoundingSphere()
  root.add(tieInst)

  // Distant softly layered mountain/ridge silhouettes for horizon depth
  const ridgeNearMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x201a32, roughness: 0.95, metalness: 0.02 }))
  const ridgeFarMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2c2440, roughness: 0.96, metalness: 0.02 }))
  const buildRidge = (z, amp, freq, phase, heightBase, mat) => {
    const shape = new THREE.Shape()
    shape.moveTo(-130, 0)
    for (let x = -130; x <= 130; x += 6) {
      const h = heightBase + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 2.1 + phase * 1.7) * (amp * 0.42)
      shape.lineTo(x, Math.max(0.8, h))
    }
    shape.lineTo(130, 0)
    shape.closePath()
    const geo = trackGeo(new THREE.ShapeGeometry(shape))
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(0, -0.2, z)
    return mesh
  }
  root.add(buildRidge(-28, 3.2, 0.07, 0.4, 4.5, ridgeNearMat))
  root.add(buildRidge(-48, 5.2, 0.055, 2.2, 8.2, ridgeFarMat))

  // Repeating minimalist trackside catenary/lamp posts with warm subtle lanterns
  const POST_COUNT = 16
  const postMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b3548, roughness: 0.55, metalness: 0.65 }))
  const lampMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfff0d2, emissive: 0xffc684, emissiveIntensity: 1.0, roughness: 0.2 }))
  const postGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.08, 4.4, 8))
  const armGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.06, 1.05))
  const bulbGeo = trackGeo(new THREE.SphereGeometry(0.11, 10, 10))
  const posts = new THREE.InstancedMesh(postGeo, postMat, POST_COUNT)
  const arms = new THREE.InstancedMesh(armGeo, postMat, POST_COUNT)
  const bulbs = new THREE.InstancedMesh(bulbGeo, lampMat, POST_COUNT)
  for (let i = 0; i < POST_COUNT; i++) {
    const x = -80 + i * 11
    _dummy.position.set(x, 2.2, -3.2)
    _dummy.rotation.set(0, 0, 0)
    _dummy.scale.set(1, 1, 1)
    _dummy.updateMatrix()
    posts.setMatrixAt(i, _dummy.matrix)

    _dummy.position.set(x, 4.25, -2.72)
    _dummy.updateMatrix()
    arms.setMatrixAt(i, _dummy.matrix)

    _dummy.position.set(x, 4.14, -2.26)
    _dummy.updateMatrix()
    bulbs.setMatrixAt(i, _dummy.matrix)
  }
  posts.instanceMatrix.needsUpdate = true
  arms.instanceMatrix.needsUpdate = true
  bulbs.instanceMatrix.needsUpdate = true
  posts.computeBoundingSphere()
  arms.computeBoundingSphere()
  bulbs.computeBoundingSphere()
  root.add(posts, arms, bulbs)

  // Contact shadow strip gliding beneath the train
  const shadowMat = trackMat(new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, opacity: 0.65, depthWrite: false }))
  const shadowGeo = trackGeo(new THREE.PlaneGeometry(46, 5.2))
  shadowGeo.rotateX(-Math.PI / 2)
  const shadowStrip = new THREE.Mesh(shadowGeo, shadowMat)
  shadowStrip.position.set(0, 0.25, 0)
  root.add(shadowStrip)

  // ── Departure signal: stands just ahead of the engine, red until the train gets going, then green ──
  const haloCanvas = document.createElement('canvas')
  haloCanvas.width = haloCanvas.height = 64
  const hctx = haloCanvas.getContext('2d')
  const hgrad = hctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  hgrad.addColorStop(0, 'rgba(255,255,255,1)')
  hgrad.addColorStop(0.35, 'rgba(255,255,255,0.35)')
  hgrad.addColorStop(1, 'rgba(255,255,255,0)')
  hctx.fillStyle = hgrad
  hctx.fillRect(0, 0, 64, 64)
  const haloTex = new THREE.CanvasTexture(haloCanvas)

  const signal = new THREE.Group()
  signal.position.set(2.1, 0.24, -2.1)
  const metalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2a2634, roughness: 0.55, metalness: 0.7 }))
  const pole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.07, 3.1, 10)), metalMat)
  pole.position.y = 1.55
  pole.castShadow = true
  signal.add(pole)
  const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 1.08, 0.3)), metalMat)
  head.position.y = 3.3
  head.castShadow = true
  signal.add(head)
  const hood = trackGeo(new THREE.BoxGeometry(0.4, 0.04, 0.12))

  const makeLamp = (hex, y) => {
    const mat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1a1620, emissive: hex, emissiveIntensity: 0, roughness: 0.3 }))
    const lens = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.15, 18, 14)), mat)
    lens.position.set(0, y, 0.12)
    signal.add(lens)
    const visor = new THREE.Mesh(hood, metalMat)
    visor.position.set(0, y + 0.19, 0.17)
    signal.add(visor)
    const haloMat = trackMat(new THREE.SpriteMaterial({ map: haloTex, color: hex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }))
    const halo = new THREE.Sprite(haloMat)
    halo.position.set(0, y, 0.2)
    halo.scale.set(1.25, 1.25, 1)
    signal.add(halo)
    return { mat, haloMat }
  }
  const redLamp = makeLamp(0xff3b3b, 3.58)
  const greenLamp = makeLamp(0x35e08a, 3.02)
  root.add(signal)

  /** go: 0 = red (train waiting), 1 = green (train under way) */
  const setSignal = (go) => {
    const g = Math.min(1, Math.max(0, go))
    const r = 1 - g
    redLamp.mat.emissiveIntensity = 0.12 + r * 2.4
    redLamp.haloMat.opacity = r * 0.9
    greenLamp.mat.emissiveIntensity = 0.12 + g * 2.4
    greenLamp.haloMat.opacity = g * 0.9
  }
  setSignal(0)

  const applyTheme = (isDark) => {
    if (isDark) {
      groundMat.color.setHex(0x130e22)
      bankMat.color.setHex(0x5d5170)
      tieMat.color.setHex(0x7c6760)
      railMat.color.setHex(0xd0d4e2)
      ridgeNearMat.color.setHex(0x1e1634)
      ridgeFarMat.color.setHex(0x2d2048)
      lampMat.emissiveIntensity = 1.45
    } else {
      groundMat.color.setHex(0xf1e1da)
      bankMat.color.setHex(0xcab6b4)
      tieMat.color.setHex(0x9b7e72)
      railMat.color.setHex(0x7f798c)
      ridgeNearMat.color.setHex(0xe1ccd6)
      ridgeFarMat.color.setHex(0xf0dde2)
      lampMat.emissiveIntensity = 0.25
    }
  }

  return {
    root,
    shadowStrip,
    applyTheme,
    setSignal,
    dispose: () => {
      haloTex.dispose()
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
    },
  }
}
