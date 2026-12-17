import * as THREE from 'three'

// Ported from the "Timberline Express" reference project — same instanced-segment track
// technique, recolored to a dark stage floor with bright peach/mint rails.
const _dummy = new THREE.Object3D()
const _segPos = new THREE.Vector3()
const _segFwd = new THREE.Vector3()
const _segRight = new THREE.Vector3()

function evalSeg(locoPos, locoFwd, locoNorm, kappa, ds, outPos, outFwd) {
  const ang = ds * kappa
  let along
  let inward
  if (Math.abs(kappa) > 1e-4) {
    along = Math.sin(ang) / kappa
    inward = (1 - Math.cos(ang)) / kappa
  } else {
    along = ds
    inward = 0.5 * ds * ds * kappa
  }

  outPos.copy(locoPos).addScaledVector(locoFwd, along).addScaledVector(locoNorm, inward)

  const cosA = Math.cos(ang)
  const sinA = Math.sin(ang)
  outFwd.set(locoFwd.x * cosA + locoNorm.x * sinA, 0, locoFwd.z * cosA + locoNorm.z * sinA).normalize()
}

function wrapSigned(val, span) {
  const half = span * 0.5
  return (((val + half) % span) + span) % span - half
}

export function createToyTrack(textures) {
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

  const groundMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x120a28, roughness: 0.92, metalness: 0.05 }))
  const groundGeo = trackGeo(new THREE.PlaneGeometry(180, 180))
  groundGeo.rotateX(-Math.PI / 2)
  const ground = new THREE.Mesh(groundGeo, groundMat)
  ground.position.y = 0
  ground.receiveShadow = true
  root.add(ground)

  const contactShadowMat = trackMat(new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, opacity: 0.42, depthWrite: false }))
  const contactGeo = trackGeo(new THREE.PlaneGeometry(20, 20))
  contactGeo.rotateX(-Math.PI / 2)
  const contactShadow = new THREE.Mesh(contactGeo, contactShadowMat)
  contactShadow.position.set(0, 0.012, 0)
  root.add(contactShadow)

  const SEG_COUNT = 84

  const ballastMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x241a40, roughness: 0.88, metalness: 0.08 }))
  const ballastGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.045, 2.15))
  const ballastInst = new THREE.InstancedMesh(ballastGeo, ballastMat, SEG_COUNT)
  ballastInst.receiveShadow = true
  ballastInst.frustumCulled = false
  root.add(ballastInst)

  const tieMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x352a52, roughness: 0.62, metalness: 0.12 }))
  const tieGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.09, 1.72))
  const tieInst = new THREE.InstancedMesh(tieGeo, tieMat, SEG_COUNT)
  tieInst.castShadow = true
  tieInst.receiveShadow = true
  tieInst.frustumCulled = false
  root.add(tieInst)

  // bright peach / mint rails instead of plain steel — the "pop of colour" the portfolio wanted
  const leftRailMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffb88c, roughness: 0.3, metalness: 0.5, emissive: 0xffb88c, emissiveIntensity: 0.18 }))
  const rightRailMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2fe6b0, roughness: 0.3, metalness: 0.5, emissive: 0x2fe6b0, emissiveIntensity: 0.18 }))
  const railGeo = trackGeo(new THREE.BoxGeometry(0.58, 0.11, 0.095))
  const leftRailInst = new THREE.InstancedMesh(railGeo, leftRailMat, SEG_COUNT)
  const rightRailInst = new THREE.InstancedMesh(railGeo, rightRailMat, SEG_COUNT)
  leftRailInst.castShadow = true
  leftRailInst.receiveShadow = true
  rightRailInst.castShadow = true
  rightRailInst.receiveShadow = true
  leftRailInst.frustumCulled = false
  rightRailInst.frustumCulled = false
  root.add(leftRailInst, rightRailInst)

  const updateTrackAlongCurve = (locoPos, locoForward, locoNormal, kappa, distanceTraveled, circleRadius, topViewFactor) => {
    const circumference = 2 * Math.PI * circleRadius
    const spacing = circumference / SEG_COUNT

    for (let i = 0; i < SEG_COUNT; i++) {
      const ds = wrapSigned(i * spacing - distanceTraveled, circumference)
      evalSeg(locoPos, locoForward, locoNormal, kappa, ds, _segPos, _segFwd)
      const yaw = Math.atan2(_segFwd.z, -_segFwd.x)

      _segRight.set(-_segFwd.z, 0, _segFwd.x)

      _dummy.position.set(_segPos.x, 0.022, _segPos.z)
      _dummy.rotation.set(0, yaw, 0)
      _dummy.scale.set(1, 1, 1)
      _dummy.updateMatrix()
      ballastInst.setMatrixAt(i, _dummy.matrix)

      _dummy.position.set(_segPos.x, 0.095, _segPos.z)
      _dummy.updateMatrix()
      tieInst.setMatrixAt(i, _dummy.matrix)

      _dummy.position.set(_segPos.x + _segRight.x * 0.59, 0.185, _segPos.z + _segRight.z * 0.59)
      _dummy.updateMatrix()
      leftRailInst.setMatrixAt(i, _dummy.matrix)

      _dummy.position.set(_segPos.x - _segRight.x * 0.59, 0.185, _segPos.z - _segRight.z * 0.59)
      _dummy.updateMatrix()
      rightRailInst.setMatrixAt(i, _dummy.matrix)
    }

    ballastInst.instanceMatrix.needsUpdate = true
    tieInst.instanceMatrix.needsUpdate = true
    leftRailInst.instanceMatrix.needsUpdate = true
    rightRailInst.instanceMatrix.needsUpdate = true

    // ground stays dark & moody in diagonal view, lifts very slightly toward top view
    const groundL = THREE.MathUtils.lerp(0.07, 0.11, topViewFactor)
    groundMat.color.setRGB(groundL * 0.9, groundL * 0.7, groundL * 1.3)
    contactShadowMat.opacity = THREE.MathUtils.lerp(0.42, 0.12, topViewFactor)
  }

  return {
    root,
    updateTrackAlongCurve,
    dispose: () => {
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
    },
  }
}
